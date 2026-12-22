import Album, { existing } from "./Album";
import { Board } from "./Studio";
import {
  human,
  slug,
  unpack,
  upload,
  publish,
  Picture,
  Drop,
  Specs,
  Pin,
  Details,
  Lead,
  csv,
} from "./Tools";
import Bulk from "./Bulk";
import { useAuth } from "../../context/AuthContext";
import { useEffect, useState } from "react";
import api from "../../api/apiClient";
import "./Workspace.css";
export const sections = {
  Certifications: ["content.manage", "Layers", "AboutSection"],
  Products: [
    "products.view",
    "Package",
    "Product",
    "ProductSpecification",
    "ProductMedia",
  ],
  Categories: ["categories.view", "Layers", "Category", "Subcategory"],
  Enquiries: [
    "enquiries.view",
    "Inbox",
    "Enquiry",
    "EnquiryItem",
    "EnquiryNote",
    "EnquiryStatusHistory",
  ],
  "Follow-ups": ["followups.manage", "CalendarDays", "EnquiryFollowUp"],
  Homepage: [
    "content.manage",
    "House",
    "HomepageSection",
    "HomepageSectionItem",
  ],
  "About us": [
    "content.manage",
    "BookOpen",
    "AboutSection",
    "AboutSectionItem",
  ],
  Projects: [
    "projects.manage",
    "Building2",
    "Project",
    "ProjectMedia",
    "ProjectProduct",
    "ProjectLocation",
  ],
  Gallery: ["gallery.manage", "Images", "GalleryItem"],
  "India presence": ["presence.manage", "MapPin", "InstallationLocation"],
  Clientele: ["clientele.manage", "Handshake", "Client"],
  Industries: ["industries.manage", "Factory", "Industry"],
  Testimonials: ["testimonials.manage", "MessageSquare", "Testimonial"],
  Documents: ["documents.manage", "Files", "Document"],
  SEO: ["seo.manage", "Search", "SeoPage"],
  Translations: [
    "content.manage",
    "Languages",
    "ProductTranslation",
    "CategoryTranslation",
    "SubcategoryTranslation",
    "SpecificationTranslation",
    "ProjectTranslation",
    "ContentTranslation",
  ],
  "Company settings": ["settings.view", "Settings", "CompanySettings"],
  "Admin users": ["admins.view", "Users", "AdminUser"],
  "Activity log": ["audit.view", "Activity", "AuditLog"],
};
const title = (n) =>
  n
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replaceAll("_", " ")
    .replace(/^./, (c) => c.toUpperCase());
const link = (k) => "/workspace/" + k;
const unlinkable = [
  "ProjectLocation",
  "ProductMedia",
  "ProjectMedia",
  "ProjectProduct",
];
const errorText = (e) =>
  e.response?.data?.message ||
  (!e.isAxiosError && e.message) ||
  "Could not reach the server. Check your connection and retry.";
import Guide,{layout,choices,field} from "./Guide";
function Lookup({ onSlot, k, n, value, parent, change, required, disabled }) {
  const [q, search] = useState(""),
    [rows, set] = useState([]),
    [bad, fail] = useState(false);
  useEffect(() => {
    const c = new AbortController();
    const timer = setTimeout(
      () =>
        api
          .get(link(k) + "/options/" + n, {
            params: { q, parent, id: value },
            signal: c.signal,
          })
          .then((r) => {
            set(r.data.data);
            fail(false);
          })
          .catch(() => {
            if (!c.signal.aborted) fail(true);
          }),
      200,
    );
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [k, n, q, parent, value]);
  useEffect(()=>{
    if(onSlot)onSlot({id:value,type:rows.find(r=>r.id===value)?.sectionType,label:rows.find(r=>r.id===value)?.slot || ""})
  },[value,rows,onSlot])
  return (
    <div>
      <input
        type="search"
        aria-label={"Find " + title(n)}
        placeholder="Type to filter choices"
        value={q}
        onChange={(e) => search(e.target.value)}
      />
      <select
        disabled={disabled}
        aria-label={title(n)}
        required={required}
        value={value || ""}
        onChange={(e) => change(e.target.value)}
      >
        <option value="">Select…</option>
        {value && !rows.some((x) => x.id === value) && (
          <option value={value}>Selected record</option>
        )}
        {rows.map((r) => (
          <option key={r.id} value={r.id}>
            {r.text}
          </option>
        ))}
      </select>
      {bad && <small role="alert">Options unavailable</small>}
    </div>
  );
}
function initial(row, s) {
  return Object.fromEntries(
    Object.entries(s.fields).map(([n, f]) => {
      let v = row[n] ?? f.default ?? "";
      if (f.type === "Boolean") v = v === true || v === "true";
      if (f.type === "Json" && v !== "") v = JSON.stringify(v, null, 2);
      if (n !== "reviewDate" && f.type === "DateTime" && v) {
        const d = new Date(v);
        v = new Date(+d - d.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 19);
      }
      return [n, v];
    }),
  );
}
function Editor({ k, row, s, write, close, done }) {
  const [values, set] = useState(() => initial(row, s)),
    [busy, lock] = useState(false),
    [message, fail] = useState(""),
    [manual, touch] = useState(!!row.id);
  const [parentSlot,setParentSlot]=useState({});
  const imageLabel = k.endsWith("SectionItem") ? (parentSlot.id===values.sectionId && parentSlot.label) : s.slots?.[values.type];
  const supported = n => {
    if (k==="AboutSection" && values.sectionKey?.startsWith("certification-")) return false;
    if(s.slots) return !!imageLabel;
    if(k==="CompanySettings")return n!=="indiaMapMediaId";
    return !["Testimonial","SeoPage"].includes(k);
  };
  const hasAlbum = ["Product", "Project"].includes(k);
  const [gallery, arrange] = useState(() => existing(row));
  const [albumDirty, dirty] = useState(false);
  function editAlbum(next) {
    if (!row.id && k === "Product" && !gallery.length && next[0]?.file) {
      const info = unpack(next[0].file);
      set((o) => ({
        ...o,
        code: o.code || info.code,
        name: o.name || info.name,
        slug: o.slug || slug(info.name),
      }));
    }
    arrange(next);
    dirty(true);
  }

  const [tags, badge] = useState(row._tags || []);
  const [child, childName] = useState("");
  async function addChild() {
    if (!child.trim() || busy) return;
    if (
      !confirm(
        "Create and publish this subcategory under the selected published category?",
      )
    )
      return;
    lock(true);
    try {
      const result = await api.post(link("Subcategory"), {
        values: {
          categoryId: values.categoryId,
          name: child,
          slug: slug(child),
          status: "PUBLISHED",
        },
      });
      change("subcategoryId", result.data.data.id);
      childName("");
      fail("");
    } catch (e) {
      fail(errorText(e));
    } finally {
      lock(false);
    }
  }
  const [pending, queue] = useState({}),
    [specs, update] = useState(row._specs || []),
    [mark, watermark] = useState(
      [
        "Product",
        "ProductMedia",
        "GalleryItem",
        "Project",
        "ProjectMedia",
      ].includes(k),
    ),
    [preview, show] = useState(false);
  const cert =
    k === "AboutSection" && values.sectionKey?.startsWith("certification-");
  const sectionType=k.endsWith("SectionItem")?(parentSlot.id===values.sectionId?parentSlot.type:""):values.type;
  const guided=!cert&&layout(k,sectionType);
  const order = guided || (
    k === "Product"
      ? [
          "coverMediaId",
          "categoryId",
          "subcategoryId",
          "name",
          "code",
          "slug",
          "shortDescription",
          "description",
          "displayOrder",
          "isFeatured",
          "status",
        ]
      : Object.keys(s.fields));
  const draftKey = "spi-v2-" + useAuth().admin.id + "-" + k;
  const [restore, recover] = useState(() =>
    k === "Product" && !row.id && !row._duplicate
      ? sessionStorage.getItem(draftKey)
      : null,
  );
  useEffect(() => {
    if (k !== "Product" || row.id || restore || !values.name) return;
    const timer = setTimeout(
      () => sessionStorage.setItem(draftKey, JSON.stringify({ values, specs })),
      350,
    );
    return () => clearTimeout(timer);
  }, [values, specs, restore]);
  useEffect(() => {
    const warn = (e) => {
      if (
        busy ||
        albumDirty ||
        Object.keys(pending).length ||
        JSON.stringify(values) !== JSON.stringify(initial(row, s))
      ) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [pending, busy, values, albumDirty]);
  function choose(n, files) {
    if (files.length > (k === "Product" ? 15 : k === "Project" ? 30 : 1))
      return fail("Too many files selected.");
    if(files.some(file=>k==="Document"?file.type!=="application/pdf":!["image/jpeg","image/webp","image/png"].includes(file.type)))return fail(k==="Document"?"Choose a public PDF.":"Choose a JPG, PNG or WebP image.");
    fail("");
    queue((o) => ({ ...o, [n]: files }));
    if (k === "Product" && files.length && !row.id) {
      const info = unpack(files[0]);
      set((o) => ({
        ...o,
        code: o.code || info.code,
        name: o.name || info.name,
        slug: o.slug || slug(info.name),
      }));
    }
  }
  function change(n, v) {
    const patch = { [n]: v };
    if(s.slots && (n==="type" || n==="sectionId") && v!==values[n]){
      const field=k.endsWith("Item")?"mediaId":"coverMediaId";
      if((values[field]||pending[field]?.length)&&!confirm("Changing section will detach this photo on save. Keep the file in the library and continue?"))return;
      patch[field]="";
      queue({});
      if(n==="type"&&!row.id&&!cert)patch.sectionKey=v.toLowerCase().replaceAll("_","-");
    }
    if (k === "InstallationLocation" && !row.id && !manual && n === "name")
      patch.slug =
        slug(v) +
        "-" +
        (values.slug.split("-").pop() || crypto.randomUUID().slice(0, 6));

    if (n === "slug") touch(true);
    if (
      n === "name" &&
      !manual &&
      s.fields.slug &&
      k !== "InstallationLocation"
    )
      patch.slug = v
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    if (n === "categoryId" && k === "Product") {
      patch.subcategoryId = "";
      childName("");
    }
    set((prev) => ({ ...prev, ...patch }));
  }
  async function save(unlink = false) {
    if (busy) return;
    if (
      unlink &&
      !confirm("Remove this link? The linked files and products will remain.")
    )
      return;
    if (
      !unlink &&
      (values.status === "PUBLISHED" ||
        row.status === "PUBLISHED" ||
        values.status === "ARCHIVED" ||
        k === "AdminUser" ||
        k === "CompanySettings") &&
      !confirm("Apply these changes now?")
    )
      return;
    lock(true);
    fail("");
    const body = { ...values };
    if(guided){
      if(!body.itemKey && k.endsWith("SectionItem"))body.itemKey="item-"+crypto.randomUUID();
      if(!body.sectionKey && k.endsWith("Section") && body.type)body.sectionKey=body.type.toLowerCase().replaceAll("_","-");
      if(!sectionType){lock(false);fail("Select a section first.");return}
      if(k.endsWith("SectionItem")&&(!body.title?.trim()||(sectionType==="STATISTICS"&&!body.value?.trim())||(sectionType==="JOURNEY"&&!body.yearLabel?.trim()))){
        lock(false);fail("Enter the title and any required year or statistic.");return
      }
    }
    if (k === "Testimonial" && body.status === "PUBLISHED" && !body.consentAt) {
      lock(false);
      fail("Confirm the customer's permission before publishing.");
      return;
    }
    if (
      k === "InstallationLocation" &&
      body.status === "PUBLISHED" &&
      [body.mapX, body.mapY].includes("")
    ) {
      lock(false);
      fail("Place a pin to publish this location.");
      return;
    }
    if (specs.some((x) => !x.label.trim() || !x.value.trim())) {
      lock(false);
      fail("Fill in or remove incomplete specifications.");
      return;
    }
    for (const [n, f] of Object.entries(s.fields))
      if (f.type === "DateTime" && body[n] && n !== "reviewDate")
        body[n] = new Date(body[n]).toISOString();
    try {
      const photos = [];
      if (!unlink) {
        if (cert && (!body.heading?.trim() || !body.kicker?.trim()))
          throw Error("Enter a certificate name and issuer.");
        if (
          body.status === "PUBLISHED" &&
          k === "Product" &&
          (!body.name?.trim() || !body.code?.trim() || !body.categoryId)
        )
          throw Error("Check the product name, code and category.");
        if (
          ["Product", "Project"].includes(k) &&
          body.status === "PUBLISHED" &&
          !confirm(
            "All attached photos, including private drafts on this record, will become public. Continue?",
          )
        ) {
          lock(false);
          return;
        }
        const visible = !s.fields.status || body.status === "PUBLISHED";
        if (hasAlbum) {
          for (const [i, x] of gallery.entries()) {
            fail("Preparing photo " + (i + 1) + " of " + gallery.length);
            if (!x.mediaId) x.mediaId = await upload(x.file, k, mark);
            if (visible && !x.media?.isPublic) await publish(x.mediaId);
          }
          body.coverMediaId = gallery[0]?.mediaId || null;
          fail("Saving " + gallery.length + " photos…");
        }
        const media = Object.keys(s.fields).filter(
          (n) => !hasAlbum && supported(n) && s.fields[n].ref === "Media",
        );
        if (
          visible &&
          media.some((n) => pending[n]?.length) &&
          !confirm(
            "Upload and publish selected copies now? They can be viewed publicly even if saving the record later fails.",
          )
        ) {
          lock(false);
          return;
        }
        for (const n of media) {
          const list = pending[n] || [];
          for (const [i, file] of list.entries()) {
            fail(
              "Preparing " +
                file.name +
                " (" +
                (i + 1) +
                " of " +
                list.length +
                ")",
            );
            const id = await upload(file, k, mark);
            if (!i) body[n] = id;
            else photos.push(id);
          }
          if (body[n] && visible) await publish(body[n]);
        }
      }
      if(guided){
        for(const n of Object.keys(body)){
          if(guided.includes(n)||["itemKey","sectionKey"].includes(n))continue;
          if(row.id && s.fields[n].ref==="Media" && row[n] && body[n]==="")continue;
          delete body[n];
        }
      }
      await api.post(link(k), {
        galleryHash: row._galleryHash,
        album: hasAlbum
          ? gallery.map((x) => ({
              mediaId: x.mediaId,
              caption: x.caption || null,
            }))
          : undefined,
        tags: k === "Product" ? tags : undefined,
        specs: specs.map((x) => ({ ...x, unit: x.unit || "" })),
        photos,
        id: row.id,
        token: row._hash,
        values: body,
        unlink,
      });
      if (k === "Product" && !row.id) sessionStorage.removeItem(draftKey);
      done(unlink ? "Link removed." : "Changes saved.");
    } catch (e) {
      fail(errorText(e));
      lock(false);
    }
  }
  return (
    <form
      data-dirty={
        busy ||
        albumDirty ||
        Object.keys(pending).length > 0 ||
        JSON.stringify(values) !== JSON.stringify(initial(row, s))
      }
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="wsbar">
        <h2>
          {cert
            ? "Certification"
            : row.id
              ? row._title
              : k === "Product"
                ? "Upload product"
                : "New " + title(k)}
        </h2>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (busy) return;
            if (confirm("Leave this form? Unsaved changes may be lost."))
              close();
          }}
        >
          Back to list
        </button>
      </div>
      {write&&<Guide k={k} t={sectionType} v={values} file={Object.values(pending).flat()[0]} slot={imageLabel} cert={cert}/>}
      {row.id && !guided && !cert && (
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(row.id)}
        >
          Copy record ID
        </button>
      )}
      {restore && (
        <div className="wsbar">
          Recover unsaved product details? Images must be selected again.
          <button
            type="button"
            onClick={() => {
              const d = JSON.parse(restore);
              set(d.values);
              update(d.specs);
              recover(null);
            }}
          >
            Recover
          </button>
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem(draftKey);
              recover(null);
            }}
          >
            Discard
          </button>
        </div>
      )}
      {cert && (
        <p>
          Public summary only. Keep scans, private numbers and signatures
          offline.
        </p>
      )}
      {k === "Product" && (
        <p className="vguide">
          01 Images　 /　02 Category　 /　03 Details　 /　04 Specifications
        </p>
      )}
      {k === "AdminUser" && (
        <p>
          Link an existing Supabase Auth user. Use their verified email and Auth
          user UUID.
        </p>
      )}
      {k === "ContentTranslation" && (
        <p>
          Copy the target record ID from its editor. Enter translated fields as
          a JSON object.
        </p>
      )}
      {k === "Enquiry" && <Lead row={row} />}
      {!write ? (
        <Details row={row} />
      ) : (
        <>
          <fieldset disabled={busy}>
            {k === "InstallationLocation" && <Pin v={values} set={set} />}
            {order.map((n) => {
              const f = s.fields[n];
              if(f.ref==="Media"&&!supported(n))return null;
              if (hasAlbum && n === "coverMediaId")
                return (
                  <Album
                    key={n}
                    kind={k}
                    list={gallery}
                    change={editAlbum}
                    Lookup={Lookup}
                    mark={mark}
                    watermark={watermark}
                  />
                );
              if (
                cert &&
                ![
                  "heading",
                  "kicker",
                  "description",
                  "status",
                  "isVisible",
                  "displayOrder",
                ].includes(n)
              )
                return null;
              if (
                k === "InstallationLocation" &&
                ["mapX", "mapY", "latitude", "longitude"].includes(n)
              )
                return null;
              if (
                k === "Product" &&
                n === "subcategoryId" &&
                !values.categoryId
              )
                return null;

              if (k === "Testimonial" && n === "consentAt")
                return (
                  <label key={n} className="vcheck">
                    <input
                      type="checkbox"
                      checked={!!values.consentAt}
                      onChange={(e) =>
                        change(
                          n,
                          e.target.checked ? new Date().toISOString() : "",
                        )
                      }
                    />
                    Customer has authorised publication
                  </label>
                );
              if (k === "Testimonial" && n === "rating")
                return (
                  <div key={n}>
                    Rating
                    <div className="vstars">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <button
                          key={i}
                          aria-label={i + " stars"}
                          type="button"
                          onClick={() => change(n, i)}
                        >
                          {values.rating >= i ? "★" : "☆"}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              if (n === "reviewDate")
                return (
                  <label key={n}>
                    Review date
                    <input
                      type="date"
                      value={(values[n] || "").slice(0, 10)}
                      onChange={(e) => change(n, e.target.value)}
                    />
                  </label>
                );

              const required = !f.optional,
                v = values[n],
                text =
                  (guided && field(sectionType,n)) || (f.ref==="Media" && (imageLabel || (k==="Document"?"Public PDF":""))) || (cert
                    ? {
                        heading: "Certification name",
                        kicker: "Issued by",
                        description: "Public summary",
                      }[n]
                    : null) || title(n).replace(/ Id$/, ""),
                props = {
                  "aria-label": text,
                  required,
                  value: v,
                  maxLength: f.max || undefined,
                  onChange: (e) => change(n, e.target.value),
                  disabled:
                    !!row.id &&
                    ((k === "AdminUser" &&
                      ["email", "authUserId"].includes(n)) ||
                      (k === "Subcategory" && n === "categoryId") ||
                      (k === "EnquiryNote" && n === "enquiryId")),
                };
              const long =
                f.type === "Json" ||
                /description|requirements|quote|content|scopeOfWork/i.test(n);
              return (
                <div
                  key={n}
                  className={long || f.ref === "Media" ? "wide" : ""}
                >
                  {text}
                  {required ? " *" : ""}
                  {f.ref === "Media" && (
                    <>
                      <Drop
                        files={pending[n] || empty}
                        k={k}
                        onFiles={(x) => choose(n, x)}
                        mark={mark}
                        watermark={watermark}
                      />
                      {v && k !== "Document" && <Picture id={v} />}
                      <small>Or choose from the media library</small>
                    </>
                  )}
                  {k === "Product" && n === "subcategoryId" && (
                    <details>
                      <summary>+ Add subcategory</summary>
                      <input
                        placeholder="Subcategory name"
                        value={child}
                        onChange={(e) => childName(e.target.value)}
                      />
                      <button type="button" onClick={addChild}>
                        Create and publish
                      </button>
                    </details>
                  )}
                  {f.ref ? (
                    <Lookup
                      onSlot={n==="sectionId"?setParentSlot:undefined}
                      disabled={props.disabled}
                      key={n}
                      k={k}
                      n={n}
                      required={required && !pending[n]?.length}
                      value={v}
                      parent={
                        n === "subcategoryId" ? values.categoryId : undefined
                      }
                      change={(x) => change(n, x)}
                    />
                  ) : f.options ? (
                    <select {...props}>
                      <option value="">Choose…</option>
                      {(n==="type"?choices(k,f.options,row.type):f.options).map((o) => (
                        <option key={o} value={o}>
                          {title(o)}
                        </option>
                      ))}
                    </select>
                  ) : f.type === "Boolean" ? (
                    <select
                      aria-label={text}
                      value={String(v)}
                      onChange={(e) => change(n, e.target.value === "true")}
                    >
                      <option value="true">Yes</option>
                      <option value="false">No</option>
                    </select>
                  ) : long ? (
                    <textarea
                      {...props}
                      rows={4}
                      placeholder={
                        f.type === "Json" ? "JSON object or array" : ""
                      }
                    />
                  ) : (
                    <input
                      {...props}
                      type={
                        f.type === "DateTime"
                          ? "datetime-local"
                          : ["Decimal", "Int"].includes(f.type)
                            ? "number"
                            : "text"
                      }
                      step={f.type === "Decimal" ? "any" : 1}
                    />
                  )}
                </div>
              );
            })}
            {k === "Product" && (
              <div className="wide">
                <h3>Product tags</h3>
                <small>
                  Choose up to three accurate labels. They appear on the product
                  card and detail page.
                </small>
                <div className="wsbar">
                  {[
                    "Best seller",
                    "New arrival",
                    "Popular",
                    "Recommended",
                    "Customisable",
                    "Made in India",
                  ].map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={tags.includes(t)}
                      disabled={tags.length >= 3 && !tags.includes(t)}
                      onClick={() =>
                        badge(
                          tags.includes(t)
                            ? tags.filter((x) => x !== t)
                            : [...tags, t],
                        )
                      }
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {k === "Product" && <Specs specs={specs} update={update} />}
          </fieldset>
          {k === "Product" && (
            <>
              <button type="button" onClick={() => show(!preview)}>
                Preview details
              </button>
              {preview && (
                <Details
                  row={{
                    name: values.name,
                    code: values.code,
                    description: values.description,
                    features: specs
                      .map(
                        (x) => x.label + " " + x.value + " " + (x.unit || ""),
                      )
                      .join(" · "),
                  }}
                />
              )}
            </>
          )}
          {message && <p role="alert">{message}</p>}
          <div className="wsbar">
            <button className="primary" disabled={busy}>
              {busy ? "Saving…" : "Save changes"}
            </button>
            {row.id && unlinkable.includes(k) && (
              <button type="button" disabled={busy} onClick={() => save(true)}>
                Remove link
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (busy) return;
                if (confirm("Leave this form? Unsaved changes may be lost."))
                  close();
              }}
            >
              Cancel
            </button>
          </div>
        </>
      )}
    </form>
  );
}
const empty = [];
export default function Workspace({
  view,
  revision,
  changed,
  initialQuery = "",
}) {
  const models = sections[view].slice(2);
  const [board, showBoard] = useState(false);
  const [bulk, toggle] = useState(false),
    [grid, layout] = useState(false);
  const [k, pick] = useState(models[0]),
    [row, edit] = useState(null),
    [d, set] = useState(null),
    [q, search] = useState(initialQuery),
    [status, filter] = useState(""),
    [page, turn] = useState(1),
    [error, fail] = useState(""),
    [note, notify] = useState("");
  useEffect(() => {
    const c = new AbortController();
    fail("");
    const timer = setTimeout(
      () =>
        api
          .get(link(k), {
            params: {
              q,
              page,
              status,
              cert: view === "Certifications" ? 1 : 0,
            },
            signal: c.signal,
          })
          .then((r) => {
            if (!c.signal.aborted) set(r.data.data);
          })
          .catch((e) => {
            if (!c.signal.aborted) fail(errorText(e));
          }),
      200,
    );
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [k, q, status, page, revision]);
  if (row && d)
    return (
      <section className="ws">
        <Editor
          k={k}
          s={d.s}
          row={row}
          write={d.write}
          close={() => edit(null)}
          done={(msg) => {
            notify(msg);
            edit(null);
            search("");
            filter("");
            turn(1);
            set(null);
            changed();
          }}
        />
      </section>
    );
  return (
    <section className="ws">
      {view === "Products" && d?.write && (
        <div className="wsbar">
          <button onClick={() => toggle(!bulk)}>
            {bulk ? "Close import" : "Import Excel"}
          </button>
          <button onClick={() => layout(!grid)}>
            {grid ? "List view" : "Grid view"}
          </button>
        </div>
      )}
      {bulk && (
        <Bulk
          done={() => {
            toggle(false);
            changed();
          }}
        />
      )}
      {view === "Products" && (
        <p className="vguide">
          Inventory · Products, specifications and photos
        </p>
      )}
      {models.length > 1 && (
        <div className="wsbar">
          {models.map((m) => (
            <button
              key={m}
              aria-pressed={m === k}
              onClick={() => {
                pick(m);
                if (k !== m) set(null);
                search("");
                filter("");
                turn(1);
                notify("");
              }}
            >
              {title(m)}
            </button>
          ))}
        </div>
      )}
      <div className="wsbar">
        <h2>
          {view === "Certifications" ? "Certificates" : title(k)}{" "}
          {d && <small>· {d.total}</small>}
        </h2>
        {d?.write &&
          k !== "Enquiry" &&
          !(k === "CompanySettings" && (d.total || q)) && (
            <button
              className="primary"
              onClick={() =>
                edit(
                  view === "Certifications"
                    ? {
                        sectionKey: "certification-" + crypto.randomUUID(),
                        type: "INTRODUCTION",
                        isVisible: true,
                        status: "DRAFT",
                      }
                    : {},
                )
              }
            >
              {view === "Certifications"
                ? "+ Certification"
                : k === "Product"
                  ? "+ New Product"
                  : "+ New " + title(k)}
            </button>
          )}
      </div>
      <div className="wsbar">
        <input
          type="search"
          aria-label="Search records"
          placeholder="Search by text or record ID"
          value={q}
          onChange={(e) => {
            search(e.target.value);
            turn(1);
          }}
        />
        {d?.s.fields.status?.options && (
          <select
            aria-label="Filter status"
            value={status}
            onChange={(e) => {
              filter(e.target.value);
              turn(1);
            }}
          >
            <option value="">All statuses</option>
            {d.s.fields.status.options.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        )}
      </div>
      {note && <p role="status">{note}</p>}
      {error ? (
        <p role="alert">
          {error} <button onClick={changed}>Retry</button>
        </p>
      ) : !d ? (
        <p>Loading…</p>
      ) : (
        <>
          {!d.rows.length && <p>No matching records.</p>}
          {["Enquiry", "Product"].includes(k) && d.rows.length > 0 && (
            <button onClick={() => csv(d.rows)}>Export this page · CSV</button>
          )}
          {k === "Enquiry" && d.write && (
            <button onClick={() => showBoard(!board)}>
              {board ? "List view" : "Board view"}
            </button>
          )}
          {board && k === "Enquiry" && d.write ? (
            <Board rows={d.rows} open={edit} refresh={changed} />
          ) : (
            <div className={grid && k === "Product" ? "vgrid" : "vlist"}>
              {d.rows.map((r) => (
                <div key={r.id} className="vrecord">
                  <button
                    className={
                      r.scheduledAt &&
                      r.status === "PENDING" &&
                      Date.parse(r.scheduledAt) <= Date.now()
                        ? "wsrecord late"
                        : "wsrecord"
                    }
                    key={r.id}
                    onClick={() => edit(r)}
                  >
                    {(r.coverMediaId || r.imageMediaId) && (
                      <Picture id={r.coverMediaId || r.imageMediaId} />
                    )}{" "}
                    <span>
                      {r._title}
                      <small>
                        {[
                          r.slug ||
                            r.phone ||
                            r.actorName ||
                            r.entityType ||
                            r.email ||
                            r.productId ||
                            r.id.slice(0, 8),
                          new Date(
                            r.scheduledAt || r.updatedAt || r.createdAt,
                          ).toLocaleDateString("en-IN"),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </small>
                    </span>
                    <b>
                      {r.scheduledAt &&
                      r.status === "PENDING" &&
                      Date.parse(r.scheduledAt) <= Date.now()
                        ? "Overdue"
                        : human(r.status || r.outcome || r.newStatus || "")}
                    </b>
                    <span>{d.write ? "Edit" : "View"} →</span>
                  </button>
                  {k === "Product" && d.write && (
                    <button
                      onClick={() =>
                        edit({
                          ...r,
                          id: undefined,
                          _duplicate: true,
                          _photos: [],
                          _tags: [],
                          _specs: (r._specs || []).map((x) => ({
                            ...x,
                            id: undefined,
                          })),
                          name: r.name + " copy",
                          code: "",
                          slug: "",
                          status: "DRAFT",
                        })
                      }
                    >
                      Duplicate
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="wsbar">
            <button disabled={page <= 1} onClick={() => turn(page - 1)}>
              Previous
            </button>{" "}
            {page} / {Math.max(1, Math.ceil(d.total / 20))}{" "}
            <button
              disabled={page * 20 >= d.total}
              onClick={() => turn(page + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </section>
  );
}
