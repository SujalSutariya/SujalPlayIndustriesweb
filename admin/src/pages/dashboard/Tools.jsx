import { useEffect, useState } from "react";
import api from "../../api/apiClient";
import "./Tools.css";
export const human = (s) =>
  String(s ?? "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/^./, (x) => x.toUpperCase());
export const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const unpack = (file) => {
  const raw = file.name.replace(/\.[^.]+$/, "").trim();
  const match = raw.match(
    /^([a-z]{2,10})\s*[-_ ]?\s*(\d{1,7}[a-z]?)(?:[\s,._-]+|$)/i,
  );
  const code = match
    ? match[1].toUpperCase() + "-" + match[2].toUpperCase()
    : "";
  return {
    code,
    name: raw
      .slice(match?.[0].length || 0)
      .replace(/_/g, " ")
      .trim(),
  };
};
async function optimise(file, mark) {
  if (
    !/^image\/(jpeg|png|webp)$/.test(file.type) ||
    file.size > 20 * 1024 * 1024
  )
    throw Error("Choose a JPG, PNG or WebP up to 20 MB.");
  const img = await createImageBitmap(file);
  const ratio = Math.min(1, 1600 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * ratio);
  canvas.height = Math.round(img.height * ratio);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  if (mark) {
    const logo = new Image();
    logo.src = "/images/spi-logo.png";
    await logo.decode();
    const w = Math.min(canvas.width * 0.22, canvas.height * 0.4),
      h = (w * logo.height) / logo.width;
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = "white";
    ctx.fillRect(canvas.width - w - 16, canvas.height - h - 16, w + 12, h + 12);
    ctx.drawImage(logo, canvas.width - w - 10, canvas.height - h - 10, w, h);
  }
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.88),
  );
  if (!blob) throw Error("Unable to prepare this image.");
  return new File([blob], file.name.replace(/\.[^.]+$/, ".webp"), {
    type: "image/webp",
  });
}
export async function upload(file, k, mark) {
  const form = new FormData();
  form.append(
    "folder",
    {
      Product: "products",
      ProductMedia: "products",
      Project: "projects",
      Category: "categories",
      GalleryItem: "gallery",
      Client: "clientele",
      AboutSection: "about",
      AboutSectionItem: "about",
      HomepageSection: "homepage",
      Testimonial: "testimonials",
      Document: "documents",
    }[k] || "general",
  );
  form.append("file", k === "Document" ? file : await optimise(file, mark));
  const { data } = await api.post("/media/upload", form, { timeout: 90000 });
  return data.data.media.id;
}
export async function publish(id) {
  const r = await api.get("/media/" + id);
  if (!r.data.data.media.isPublic)
    await api.post("/media/" + id + "/publish", {}, { timeout: 90000 });
}
export function Picture({ id }) {
  const [url, set] = useState("");
  useEffect(() => {
    let active = true;
    set("");
    if (id)
      api
        .get("/media/" + id + "/preview")
        .then((r) => {
          if (active) set(r.data.data.url);
        })
        .catch(() => {});
    return () => {
      active = false;
    };
  }, [id]);
  return url ? <img className="vthumb" src={url} alt="Selected media" /> : null;
}
export function Drop({ k, onFiles, mark, watermark, files }) {
  const [urls, show] = useState([]),
    [drag, grab] = useState(null);
  useEffect(() => {
    const u = files.map((f) => URL.createObjectURL(f));
    show(u);
    return () => u.forEach((x) => URL.revokeObjectURL(x));
  }, [files]);
  return (
    <div className="wide">
      <label
        className="vdrop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          onFiles([...e.dataTransfer.files]);
        }}
      >
        <b>
          {k === "Document"
            ? "Choose public PDF"
            : k === "Product"
              ? "Choose product images"
              : "Choose image from device"}
        </b>
        <small>
          Drop here or browse ·{" "}
          {k === "Document"
            ? "Never upload private certificates"
            : "JPG, PNG or WebP"}
        </small>
        <input
          type="file"
          multiple={k === "Product" || k === "Project"}
          accept={
            k === "Document"
              ? "application/pdf"
              : "image/jpeg,image/png,image/webp"
          }
          onChange={(e) => {
            onFiles([...e.target.files]);
            e.target.value = "";
          }}
        />
      </label>
      {files.length > 0 && (
        <>
          <div className="vstrip">
            {files.map((f, i) => (
              <div
                key={urls[i] || i}
                draggable
                onDragStart={() => grab(i)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (drag === null) return;
                  const list = [...files];
                  list.splice(i, 0, list.splice(drag, 1)[0]);
                  onFiles(list);
                  grab(null);
                }}
              >
                {k !== "Document" && <img src={urls[i]} alt={f.name} />}
                <small>
                  {i === 0 ? "Main · " : ""}
                  {f.name} · {Math.ceil(f.size / 1024)} KB
                </small>
                {i > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onFiles([f, ...files.filter((x) => x !== f)])
                    }
                  >
                    Make main
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onFiles(files.filter((x) => x !== f))}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          {k !== "Document" && (
            <label className="vcheck">
              <input
                type="checkbox"
                checked={mark}
                onChange={(e) => watermark(e.target.checked)}
              />
              Add SPI logo at bottom right
            </label>
          )}
          <small>
            Device selection takes priority over the library. Draft images
            remain private until published.
          </small>
        </>
      )}
    </div>
  );
}
export function Specs({ specs, update }) {
  const templates = {
    Slides: ["Height", "Length", "Width", "Age group"],
    Swings: ["Seats", "Load capacity", "Dimensions", "Material"],
    Multiplay: ["Platform height", "Activities", "Capacity"],
    Fitness: ["Capacity", "Dimensions", "Exercise type"],
    Flooring: ["Thickness", "Material", "Colour"],
    Sports: ["Dimensions", "Material", "Application"],
  };
  return (
    <div className="wide">
      <h3>Specifications</h3>
      <div className="wsbar">
        {Object.entries(templates).map(([t, a]) => (
          <button
            type="button"
            key={t}
            onClick={() =>
              update([
                ...specs,
                ...a
                  .filter((label) => !specs.some((s) => s.label === label))
                  .map((label) => ({ label, value: "", unit: "" })),
              ])
            }
          >
            {t}
          </button>
        ))}
      </div>
      {specs.map((s, i) => (
        <div className="vline" key={i}>
          {["label", "value", "unit"].map((n) => (
            <input
              key={n}
              disabled={s.isVisible === false}
              placeholder={human(n)}
              aria-label={n}
              value={s[n] || ""}
              onChange={(e) =>
                update(
                  specs.map((x, j) =>
                    i === j ? { ...x, [n]: e.target.value } : x,
                  ),
                )
              }
            />
          ))}
          <button
            type="button"
            onClick={() =>
              update(
                s.id
                  ? specs.map((x, j) =>
                      j === i ? { ...x, isVisible: x.isVisible === false } : x,
                    )
                  : specs.filter((_, j) => i !== j),
              )
            }
          >
            {s.id ? (s.isVisible === false ? "Show" : "Hide") : "Remove"}
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => update([...specs, { label: "", value: "", unit: "" }])}
      >
        + Specification
      </button>
    </div>
  );
}
const cities = {
  Bharuch: ["Gujarat", 21.705, 72.995],
  Vadodara: ["Gujarat", 22.307, 73.181],
  Surat: ["Gujarat", 21.17, 72.83],
  Ahmedabad: ["Gujarat", 23.023, 72.571],
  Anand: ["Gujarat", 22.56, 72.95],
  Dahej: ["Gujarat", 21.71, 72.58],
  Rajkot: ["Gujarat", 22.3, 70.8],
  Mumbai: ["Maharashtra", 19.08, 72.88],
  Pune: ["Maharashtra", 18.52, 73.86],
  "New Delhi": ["Delhi", 28.61, 77.21],
  Jaipur: ["Rajasthan", 26.91, 75.79],
  Bengaluru: ["Karnataka", 12.97, 77.59],
  Chennai: ["Tamil Nadu", 13.08, 80.27],
  Hyderabad: ["Telangana", 17.39, 78.49],
  Kolkata: ["West Bengal", 22.57, 88.36],
  Indore: ["Madhya Pradesh", 22.72, 75.86],
};
const merc = (l) => Math.log(Math.tan(Math.PI / 4 + (l * Math.PI) / 360));
export function Pin({ v, set }) {
  function move(e) {
    const r = e.currentTarget.getBoundingClientRect();
    const pos = (x) => Math.min(100, Math.max(0, x * 100)).toFixed(3);
    set((o) => ({
      ...o,
      mapX: pos((e.clientX - r.left) / r.width),
      mapY: pos((e.clientY - r.top) / r.height),
      latitude: "",
      longitude: "",
    }));
  }
  return (
    <div className="wide">
      <h3>Place the installation pin</h3>
      <small>
        Choose a suggested city or enter any city below and tap the map. Drag to
        adjust. Positions are approximate.
      </small>
      <select
        aria-label="City presets"
        value=""
        onChange={(e) => {
          const city = e.target.value;
          if (!city) return;
          const [state, lat, lon] = cities[city];
          set((o) => ({
            ...o,
            city,
            state,
            name: o.name || city,
            slug: o.slug || slug(city) + "-" + crypto.randomUUID().slice(0, 6),
            latitude: lat,
            longitude: lon,
            mapX: (((lon - 68.18401) / 29.234136) * 100).toFixed(3),
            mapY: (
              ((merc(37.084109) - merc(lat)) /
                (merc(37.084109) - merc(6.753659))) *
              100
            ).toFixed(3),
          }));
        }}
      >
        <option value="">Select a city or place manually</option>
        {Object.keys(cities)
          .sort()
          .map((c) => (
            <option key={c}>{c}</option>
          ))}
      </select>
      <div
        className="vmap"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
        }}
      >
        <img draggable={false} src="/india-map.svg" alt="India" />
        {v.mapX !== "" && v.mapY !== "" && (
          <i style={{ left: v.mapX + "%", top: v.mapY + "%" }} />
        )}
      </div>
    </div>
  );
}
export function Details({ row }) {
  return (
    <div className="vdetail">
      {Object.entries(row)
        .filter(
          ([k, v]) =>
            !k.startsWith("_") &&
            !/Id$|^id$|version|submissionKey/.test(k) &&
            v != null &&
            v !== "" &&
            typeof v !== "object",
        )
        .map(([k, v]) => (
          <div key={k}>
            <small>{human(k)}</small>
            {/At$/.test(k)
              ? new Date(v).toLocaleString("en-IN")
              : /^[A-Z_]+$/.test(String(v))
                ? human(v)
                : String(v)}
          </div>
        ))}
    </div>
  );
}
export function Lead({ row }) {
  const [note, write] = useState(""),
    [date, pick] = useState(""),
    [message, tell] = useState(""),
    [busy, lock] = useState(false);
  const [d, record] = useState(row._details || {});
  async function add() {
    if (!note.trim() || busy) return;
    lock(true);
    const values = date
      ? {
          title: note,
          scheduledAt: new Date(date).toISOString(),
          assignedToId: row.assignedToId,
        }
      : { content: note };
    try {
      const result = await api.post(
        "/workspace/" + (date ? "EnquiryFollowUp" : "EnquiryNote"),
        { values: { ...values, enquiryId: row.id } },
      );
      const key = date ? "followUps" : "notes";
      record({
        ...d,
        [key]: [...(d[key] || []), { id: result.data.data.id, ...values }],
      });
      tell(date ? "Follow-up scheduled." : "Note added.");
      write("");
      pick("");
    } catch (e) {
      tell(e.response?.data?.message || "Could not save.");
    } finally {
      lock(false);
    }
  }
  const number = row.phone.replace(/\D/g, "");
  return (
    <div className="vlead">
      <div className="wsbar">
        <a href={"tel:" + number}>Call customer</a>
        <a
          href={"https://wa.me/" + (number.length === 10 ? "91" : "") + number}
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp
        </a>
        {row.email && <a href={"mailto:" + row.email}>Email</a>}
        <button type="button" onClick={() => window.print()}>
          Print / Save PDF
        </button>
      </div>
      <Details row={row} />
      <div className="vquick">
        <h3>Team notes &amp; follow-ups</h3>
        <input
          placeholder="Write a note or follow-up title"
          value={note}
          maxLength={date ? 150 : 2000}
          onChange={(e) => write(e.target.value)}
        />
        <label>
          Optional follow-up date
          <input
            type="datetime-local"
            value={date}
            onChange={(e) => pick(e.target.value)}
          />
        </label>
        <button type="button" disabled={busy || !note.trim()} onClick={add}>
          {date ? "Schedule follow-up" : "Add note"}
        </button>
        <small role="status">{message}</small>
      </div>
      {["items", "notes", "followUps", "statusHistory"].map((n) =>
        d[n]?.length ? (
          <section key={n}>
            <h3>{human(n)}</h3>
            {d[n].map((item) => (
              <Details key={item.id} row={item} />
            ))}
          </section>
        ) : null,
      )}
    </div>
  );
}
export function csv(rows) {
  const keys = Object.keys(rows[0] || {}).filter(
    (n) => !n.startsWith("_") && !/Id$|^id$|submissionKey/.test(n),
  );
  const escape = (v) =>
    '"' +
    String(v ?? "")
      .replace(/^([\s]*[=@+\-])/, "'$1")
      .replaceAll('"', '""') +
    '"';
  const url = URL.createObjectURL(
    new Blob(
      [
        "\ufeff" +
          [
            keys.join(","),
            ...rows.map((r) => keys.map((k) => escape(r[k])).join(",")),
          ].join("\r\n"),
      ],
      { type: "text/csv" },
    ),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "SPI-records.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
export function Finder({ can, jump }) {
  const [open, toggle] = useState(false),
    [q, type] = useState(""),
    [hits, set] = useState([]),
    [error, warn] = useState("");
  useEffect(() => {
    if (!open || q.trim().length < 2) {
      set([]);
      return;
    }
    let live = true;
    const timer = setTimeout(async () => {
      const groups = [
        ["Products", "Product", "products.view"],
        ["Categories", "Category", "categories.view"],
        ["Projects", "Project", "projects.manage"],
        ["Enquiries", "Enquiry", "enquiries.view"],
      ].filter((x) => can(x[2]));
      const lists = await Promise.allSettled(
        groups.map(async ([view, k]) =>
          (await api.get("/workspace/" + k, { params: { q } })).data.data.rows
            .slice(0, 4)
            .map((r) => ({ id: r.id, name: r._title, view })),
        ),
      );
      if (live) {
        warn(
          lists.some((x) => x.status === "rejected")
            ? "Some results are unavailable."
            : "",
        );
        set(lists.flatMap((x) => x.value || []));
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      live = false;
    };
  }, [open, q, can]);
  return (
    <>
      <button
        aria-label="Search workspace"
        title="Search workspace"
        onClick={() => toggle(true)}
        style={{ fontSize: 22 }}
      >
        ⌕
      </button>
      {open && (
        <div
          className="vfinder"
          onKeyDown={(e) => {
            if (e.key === "Escape") toggle(false);
          }}
        >
          <div className="ws">
            <button onClick={() => toggle(false)}>Close</button>
            <input
              autoFocus
              type="search"
              placeholder="Search products, projects, categories or enquiries"
              value={q}
              onChange={(e) => type(e.target.value)}
            />
            {error}
            {hits.map((h) => (
              <button
                className="wsrecord"
                key={h.id}
                onClick={() => {
                  jump(h.view, h.id);
                  type("");
                  toggle(false);
                }}
              >
                {h.view} · {h.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
