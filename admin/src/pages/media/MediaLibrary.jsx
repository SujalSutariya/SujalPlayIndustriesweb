import { useEffect, useRef, useState } from "react";
import {
  Upload,
  Search,
  FileText,
  ImageOff,
  X,
  ChevronLeft,
  ChevronRight,
  Archive,
  Repeat2,
  CloudUpload,
  ExternalLink,
} from "lucide-react";
import api from "../../api/apiClient";
import { useAuth } from "../../context/AuthContext";
import "./MediaLibrary.css";

const folders = [
  "general",
  "products",
  "categories",
  "projects",
  "gallery",
  "clientele",
  "homepage",
  "about",
  "factory",
  "office",
  "testimonials",
  "branding",
  "documents",
  "catalogues",
];
const blank = { search: "", type: "", visibility: "", page: 1 };
const label = (m) => m.title || m.originalName;
const size = (m) =>
  Number(m.sizeBytes) >= 1000000
    ? (Number(m.sizeBytes) / 1000000).toFixed(2) + " MB"
    : Math.ceil(Number(m.sizeBytes) / 1000) + " KB";
const message = (e) =>
  e.response?.data?.message ||
  "Request could not be confirmed. Refresh before retrying.";
const path = (m) => "/media/" + m.id;
const usage = (m) => api.get(path(m) + "/usage").then((r) => r.data.data);

// Limit preview requests so the dashboard does not launch all of them at once.
const queue = [];
let running = 0;
function pump() {
  while (running < 3 && queue.length) {
    const job = queue.shift();
    if (job.signal.aborted) continue;
    running++;
    job.run().finally(() => {
      running--;
      pump();
    });
  }
}
function Preview({ file, large = false }) {
  const [url, setUrl] = useState(""),
    [bad, setBad] = useState(false),
    [retry, setRetry] = useState(0);
  const pdf = file.type === "DOCUMENT";
  useEffect(() => {
    if (pdf && !large) return;
    const c = new AbortController();
    setBad(false);
    setUrl("");
    queue.push({
      signal: c.signal,
      run: async () => {
        try {
          const r = await api.get(path(file) + "/preview", {
            signal: c.signal,
          });
          const src = new URL(r.data.data.url);
          if (
            src.protocol !== "https:" &&
            !["localhost", "127.0.0.1"].includes(src.hostname)
          )
            throw new Error();
          if (!c.signal.aborted) setUrl(src.href);
        } catch {
          if (!c.signal.aborted) setBad(true);
        }
      },
    });
    pump();
    return () => c.abort();
  }, [file.id, file.updatedAt, large, pdf, retry]);
  return (
    <div className="ml-art">
      {bad ? (
        <>
          <ImageOff />
          {large && (
            <button onClick={() => setRetry((n) => n + 1)}>
              Retry preview
            </button>
          )}
        </>
      ) : pdf ? (
        <>
          <FileText size={40} />
          PDF
          {large && url && (
            <a href={url} target="_blank" rel="noreferrer">
              Open document <ExternalLink size={14} />
            </a>
          )}
          {large && url && (
            <button onClick={() => setRetry((n) => n + 1)}>Renew link</button>
          )}
        </>
      ) : url ? (
        <img
          src={url}
          alt={large ? file.altText || label(file) : ""}
          onError={() => setBad(true)}
        />
      ) : (
        <span>Loading…</span>
      )}
    </div>
  );
}
function Modal({ title, children, close, busy }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className="ml-modal"
      ref={ref}
      aria-labelledby="ml-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="ml-line">
        <h2 id="ml-title">{title}</h2>
        <button disabled={busy} aria-label="Close dialog" onClick={close}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export default function MediaLibrary({ revision, onChanged }) {
  const { can } = useAuth(),
    manage = can("media.manage");
  const [query, setQuery] = useState(blank),
    [search, setSearch] = useState(""),
    [result, setResult] = useState(null),
    [loadError, setLoadError] = useState(""),
    [reload, setReload] = useState(0);
  const [mode, setMode] = useState(""),
    [file, setFile] = useState(null),
    [target, setTarget] = useState(null),
    [refs, setRefs] = useState(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [note, setNote] = useState(""),
    [folder, setFolder] = useState("general"),
    [chosen, setChosen] = useState(null);
  const lock = useRef(false);
  const change = (patch) => setQuery((q) => ({ ...q, page: 1, ...patch }));
  const reset = () => {
    setSearch("");
    setQuery(blank);
    setTarget(null);
  };
  const close = () => {
    setMode("");
    setError("");
    setFile(null);
    setChosen(null);
    setRefs(null);
  };
  const startUpload = () => {
    setFolder("general");
    setMode("upload");
    setNote("");
  };
  useEffect(() => {
    const timer = setTimeout(() => {
      if (search.trim() !== query.search) change({ search: search.trim() });
    }, 300);
    return () => clearTimeout(timer);
  }, [search, query.search]);
  useEffect(() => {
    const ctrl = new AbortController();
    setResult(null);
    setLoadError("");
    const params = { limit: 12, page: query.page };
    for (const k of ["search", "type", "visibility"])
      if (query[k]) params[k] = query[k];
    api
      .get("/media", { params, signal: ctrl.signal })
      .then((r) => {
        if (ctrl.signal.aborted) return;
        const d = r.data.data;
        if (query.page > Math.max(1, d.pagination.totalPages)) {
          change({ page: Math.max(1, d.pagination.totalPages) });
          return;
        }
        setResult(d);
      })
      .catch((e) => {
        if (!ctrl.signal.aborted) setLoadError(message(e));
      });
    return () => ctrl.abort();
  }, [query, revision, reload]);
  useEffect(() => {
    if (!file) return;
    let current = true;
    setRefs(null);
    Promise.all([usage(file), target ? usage(target) : null])
      .then(([source, original]) => {
        if (current) setRefs({ source, original });
      })
      .catch(() => {
        if (current) setRefs({ failed: true });
      });
    return () => {
      current = false;
    };
  }, [file, target]);
  function select(m) {
    setNote("");
    setError("");
    setFile(m);
    setMode(target ? "replace" : "details");
  }
  function chooseReplacement() {
    setTarget(file);
    setSearch("");
    setQuery({ ...blank, type: file.type, visibility: "private" });
    close();
  }
  async function run(action, job) {
    if (!manage || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await job();
      if (!response?.data?.success) throw new Error();
      const pending = response.data.data?.media?.cleanupPending;
      setNote(action + (pending ? " Storage cleanup still needs review." : ""));
      if (mode === "upload" || mode === "replace") reset();
      close();
      onChanged();
    } catch (e) {
      setError(message(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function upload(e) {
    e.preventDefault();
    if (!chosen) return;
    const pdf = chosen.type === "application/pdf";
    if (chosen.size < 1 || chosen.size > (pdf ? 20000000 : 5000000))
      return setError(
        "Choose a non-empty image up to 5 MB or PDF up to 20 MB.",
      );
    if (pdf && !["documents", "general", "catalogues"].includes(folder))
      return setError("Choose General, Documents or Catalogues for a PDF.");
    if (!pdf && ["documents", "catalogues"].includes(folder))
      return setError("Choose an image folder for this file.");
    const body = new FormData();
    body.append("folder", folder);
    body.append("file", chosen);
    run("Private draft uploaded.", () =>
      api.post("/media/upload", body, { timeout: 90000 }),
    );
  }
  function save(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    run("Details saved.", () =>
      api.patch(path(file), {
        title: data.get("title").trim() || null,
        altText: data.get("altText").trim() || null,
      }),
    );
  }
  const actions = {
    publish: [
      "Publish file",
      "This file will be accessible to anyone with its public link.",
      "Published.",
      () => api.post(path(file) + "/publish", {}, { timeout: 90000 }),
    ],
    archive: [
      "Archive file",
      "This removes it from the active library. Existing public links may still work.",
      "File archived.",
      () => api.post(path(file) + "/archive", {}),
    ],
    replace: [
      "Replace everywhere",
      "All linked sections will use this draft. The original title and alternative text stay in place. The old file may be permanently removed.",
      "Replacement complete.",
      () =>
        api.post(
          path(target) + "/replace",
          { replacementId: file.id },
          { timeout: 90000 },
        ),
    ],
  };
  const action = actions[mode],
    paging = result?.pagination;
  return (
    <div className="ml">
      <div className="ml-line">
        <h2>
          {target ? "Select a replacement draft" : "All files"}{" "}
          {paging && <small>{paging.total}</small>}
        </h2>
        {manage && !target && (
          <button className="ml-primary" onClick={startUpload}>
            <Upload size={17} />
            Upload file
          </button>
        )}
      </div>
      {target && (
        <div className="ml-hint">
          Replacing <strong>{label(target)}</strong>. Select an unused private
          draft of the same type.{" "}
          <button onClick={reset}>Cancel replacement</button>
        </div>
      )}
      <div className="ml-tools">
        <label>
          <Search size={18} />
          <input
            type="search"
            maxLength={100}
            value={search}
            aria-label="Search files"
            placeholder="Search name, title or alt text"
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <select
          aria-label="File type"
          disabled={!!target}
          value={query.type}
          onChange={(e) => change({ type: e.target.value })}
        >
          <option value="">All types</option>
          <option value="IMAGE">Images</option>
          <option value="DOCUMENT">PDFs</option>
        </select>
        <select
          aria-label="Visibility"
          disabled={!!target}
          value={query.visibility}
          onChange={(e) => change({ visibility: e.target.value })}
        >
          <option value="">All visibility</option>
          <option value="private">Private drafts</option>
          <option value="public">Published</option>
        </select>
      </div>
      {note && (
        <p role="status" className="ml-hint">
          {note}
        </p>
      )}
      {loadError ? (
        <div role="alert">
          {loadError}
          <button onClick={() => setReload((n) => n + 1)}>Retry</button>
        </div>
      ) : !result ? (
        <p role="status">Loading files…</p>
      ) : !result.records.length ? (
        <div className="ml-empty">
          <FileText size={32} />
          <h2>No files found</h2>
          <p>
            {target
              ? "Upload a replacement draft first, then choose Replace on the published file."
              : "Upload a file or change your search and filters."}
          </p>
          <button onClick={reset}>Reset library</button>
        </div>
      ) : (
        <>
          <div className="ml-grid">
            {result.records.map((m) => (
              <button
                className="ml-tile"
                key={m.id + m.updatedAt}
                onClick={() => select(m)}
                title={label(m)}
              >
                <Preview file={m} />
                <span className={"ml-badge " + (m.isPublic ? "live" : "")}>
                  {m.isPublic ? "Published" : "Draft"}
                </span>
                <strong>{label(m)}</strong>
                <small>
                  {m.type === "IMAGE" ? m.width + " × " + m.height : "PDF"} ·{" "}
                  {size(m)}
                </small>
              </button>
            ))}
          </div>
          <div className="ml-page">
            <button
              aria-label="Previous page"
              disabled={query.page === 1}
              onClick={() => change({ page: query.page - 1 })}
            >
              <ChevronLeft />
            </button>
            Page {query.page} of {paging.totalPages}
            <button
              aria-label="Next page"
              disabled={!paging.hasNextPage}
              onClick={() => change({ page: query.page + 1 })}
            >
              <ChevronRight />
            </button>
          </div>
        </>
      )}
      {mode && (
        <Modal
          title={
            mode === "upload"
              ? "Upload a private draft"
              : action?.[0] || "File details"
          }
          close={close}
          busy={busy}
        >
          {mode === "upload" ? (
            <form onSubmit={upload}>
              <label>
                Folder
                <select
                  value={folder}
                  onChange={(e) => setFolder(e.target.value)}
                >
                  {folders.map((f) => (
                    <option key={f} value={f}>
                      {f[0].toUpperCase() + f.slice(1)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="ml-file">
                <CloudUpload size={30} />
                Choose one image or PDF
                <input
                  required
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={(e) => {
                    setChosen(e.target.files[0]);
                    setError("");
                  }}
                />
              </label>
              <small>JPG, PNG or WebP up to 5 MB. PDF up to 20 MB.</small>
              <button className="ml-primary" disabled={busy || !chosen}>
                {busy ? "Uploading…" : "Save draft"}
              </button>
            </form>
          ) : (
            <>
              {target && (
                <p>
                  Replacing <strong>{label(target)}</strong> with
                </p>
              )}
              <Preview large file={file} />
              <strong>{file.originalName}</strong>
              <small>
                {size(file)} · {file.isPublic ? "Published" : "Private draft"} ·{" "}
                {file.storagePath.split("/")[0]}
              </small>
              {refs?.failed ? (
                <p role="alert">
                  Usage unavailable. Close and reopen to retry.
                </p>
              ) : refs ? (
                <div className="ml-hint">
                  {target ? "Original file" : "This file"} ·{" "}
                  {(refs.original || refs.source).totalReferences} references
                  {Object.entries(
                    (refs.original || refs.source).references,
                  ).map(([k, v]) => (
                    <small key={k}>
                      {k.replace(/([A-Z])/g, " $1")} · {v}
                    </small>
                  ))}
                </div>
              ) : (
                <small>Checking references…</small>
              )}
              {mode === "details" ? (
                <>
                  <form onSubmit={save}>
                    <label>
                      Title
                      <input
                        name="title"
                        maxLength={200}
                        defaultValue={file.title || ""}
                        disabled={!manage || busy}
                      />
                    </label>
                    <label>
                      Alternative text
                      <textarea
                        name="altText"
                        maxLength={300}
                        defaultValue={file.altText || ""}
                        disabled={!manage || busy}
                      />
                    </label>
                    {manage && (
                      <button className="ml-primary" disabled={busy}>
                        Save details
                      </button>
                    )}
                  </form>
                  {manage && (
                    <div className="ml-line">
                      {file.isPublic ? (
                        <button
                          disabled={busy || !refs?.source}
                          onClick={chooseReplacement}
                        >
                          <Repeat2 size={17} />
                          Replace
                        </button>
                      ) : (
                        <button
                          disabled={busy}
                          onClick={() => {
                            setMode("publish");
                            setError("");
                          }}
                        >
                          <CloudUpload size={17} />
                          Publish
                        </button>
                      )}
                      <button
                        disabled={busy || !refs?.source?.canArchive}
                        onClick={() => {
                          setMode("archive");
                          setError("");
                        }}
                      >
                        <Archive size={17} />
                        Archive
                      </button>
                    </div>
                  )}
                  {refs?.source?.isInUse && (
                    <small>Remove the references before archiving.</small>
                  )}
                </>
              ) : (
                <>
                  <p>{action[1]}</p>
                  {mode === "replace" && refs?.source?.isInUse && (
                    <p role="alert">
                      This draft is already in use. Choose another.
                    </p>
                  )}
                  {file.type === "DOCUMENT" && mode !== "archive" && (
                    <p>Only publish a reviewed, malware-scanned PDF.</p>
                  )}
                  <div className="ml-line">
                    <button disabled={busy} onClick={close}>
                      Cancel
                    </button>
                    <button
                      className="ml-primary"
                      disabled={
                        busy ||
                        !manage ||
                        (mode === "replace" && !refs?.source?.canArchive) ||
                        (mode === "archive" && !refs?.source?.canArchive)
                      }
                      onClick={() => run(action[2], action[3])}
                    >
                      {busy ? "Working…" : action[0]}
                    </button>
                  </div>
                </>
              )}
            </>
          )}
          {error && (
            <p className="ml-error" role="alert">
              {error}
            </p>
          )}
        </Modal>
      )}
    </div>
  );
}
