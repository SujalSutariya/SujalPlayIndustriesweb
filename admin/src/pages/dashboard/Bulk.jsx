import { useState } from "react";
import api from "../../api/apiClient";
import { csv, upload, slug } from "./Tools";
async function all(k) {
  const rows = [];
  for (let page = 1; ; page++) {
    const {
      data: { data },
    } = await api.get("/workspace/" + k, { params: { page } });
    rows.push(...data.rows);
    if (rows.length >= data.total || !data.rows.length) return rows;
  }
}
const norm = (v) =>
  String(v || "")
    .trim()
    .toLowerCase();
export default function Bulk({ done }) {
  const [file, choose] = useState(null),
    [photos, select] = useState([]),
    [rows, set] = useState([]),
    [msg, notify] = useState(""),
    [busy, lock] = useState(false);
  async function check() {
    lock(true);
    set([]);
    notify("Checking catalogue…");
    try {
      if (!file || file.size > 2e6)
        throw Error("Choose an .xlsx workbook below 2 MB.");
      const { readSheet } = await import("read-excel-file/browser");
      const [head, ...lines] = await readSheet(file);
      if (
        !head ||
        head.slice(0, 4).map(norm).join() !==
          "code,name,category,subcategory" ||
        lines.length > 50
      )
        throw Error("Use the template headings and up to 50 rows.");
      const [cats, subs, products] = await Promise.all(
        ["Category", "Subcategory", "Product"].map(all),
      );
      const used = new Set(products.map((x) => norm(x.code))),
        names = new Set(products.map((x) => x.categoryId + "/" + x.slug));
      const results = lines.map((l, i) => {
        const [code, name, cat, sub, image, description] = Array.from(
          { length: 6 },
          (_, j) => String(l[j] ?? "").trim(),
        );
        const parent = cats.find(
          (c) => c.status !== "ARCHIVED" && norm(c.name) === norm(cat),
        );
        const child =
          sub &&
          subs.find(
            (c) =>
              c.status !== "ARCHIVED" &&
              c.categoryId === parent?.id &&
              norm(c.name) === norm(sub),
          );
        const matches = photos.filter((f) =>
          image
            ? norm(f.name) === norm(image)
            : norm(f.name).replace(/\.[^.]+$/, "") === norm(code),
        );
        const key = parent?.id + "/" + slug(name);
        const issue =
          !name || !code || !slug(name)
            ? "Missing name or code"
            : !parent
              ? "Unknown category"
              : sub && !child
                ? "Invalid subcategory"
                : used.has(norm(code)) || names.has(key)
                  ? "Duplicate code or slug"
                  : matches.length !== 1
                    ? "Select one matching image"
                    : "Ready";
        used.add(norm(code));
        names.add(key);
        return {
          line: i + 2,
          code,
          name,
          issue,
          file: matches[0],
          values: {
            name,
            code,
            categoryId: parent?.id,
            subcategoryId: child?.id || null,
            description,
            slug: slug(name),
            status: "DRAFT",
          },
        };
      });
      set(results);
      notify("Review before importing. Rows with errors will be skipped.");
    } catch (e) {
      notify(e.message);
    } finally {
      lock(false);
    }
  }
  async function save() {
    if (
      !confirm(
        "Import ready rows as private drafts with a small SPI watermark?",
      )
    )
      return;
    lock(true);
    for (const x of rows.filter((r) => r.issue === "Ready")) {
      notify("Importing " + x.code);
      try {
        x.values.coverMediaId = await upload(x.file, "Product", true);
        await api.post("/workspace/Product", { values: x.values });
        x.issue = "Saved";
      } catch (e) {
        x.issue = e.response?.data?.message || e.message;
      }
      set([...rows]);
    }
    notify("Import finished. Review results before closing.");
    lock(false);
  }
  return (
    <fieldset className="vbulk" disabled={busy}>
      <div className="wide">
        <h3>Bulk product import</h3>
        <p>
          Choose the completed Excel template and matching photos. Up to 50
          drafts per batch, one cover per product.
        </p>
        <a href="/SPI-Products.xlsx" download>
          Download Excel template
        </a>
        <input
          type="file"
          accept=".xlsx"
          onChange={(e) => {
            choose(e.target.files[0]);
            set([]);
          }}
        />
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          onChange={(e) => {
            select([...e.target.files]);
            set([]);
          }}
        />
        <button onClick={check}>Validate files</button>
        <p role="status">{msg}</p>
        {rows.map((x) => (
          <p key={x.line}>
            {x.line} · {x.code} · {x.name} — {x.issue}
          </p>
        ))}
        <div className="wsbar">
          {rows.some((x) => x.issue === "Ready") && (
            <button className="primary" onClick={save}>
              Import {rows.filter((x) => x.issue === "Ready").length} drafts
            </button>
          )}
          {rows.length > 0 && (
            <button
              onClick={() =>
                csv(
                  rows.map(({ line, code, name, issue }) => ({
                    line,
                    code,
                    name,
                    issue,
                  })),
                )
              }
            >
              Download report
            </button>
          )}
          <button onClick={done}>Finish</button>
        </div>
      </div>
    </fieldset>
  );
}
