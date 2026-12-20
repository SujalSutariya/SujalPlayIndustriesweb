import { useEffect, useState } from "react";
import { Picture } from "./Tools";
import "./Album.css";

export function existing(row) {
  const all = row._photos || [];
  const cover = all.find((x) => x.mediaId === row.coverMediaId);
  return [
    ...(row.coverMediaId ? [cover || { mediaId: row.coverMediaId }] : []),
    ...all.filter((x) => x.mediaId !== row.coverMediaId),
  ].map((x) => ({ ...x, key: x.mediaId }));
}
function Thumb({ entry }) {
  const [url, set] = useState("");
  useEffect(() => {
    if (entry.file) {
      const u = URL.createObjectURL(entry.file);
      set(u);
      return () => URL.revokeObjectURL(u);
    }
  }, [entry.file]);
  return entry.file ? (
    url && <img src={url} alt={entry.file.name} />
  ) : (
    <Picture id={entry.mediaId} />
  );
}
export default function Album({ kind, list, change, Lookup, mark, watermark }) {
  const [error, warn] = useState(""),
    [drag, start] = useState(null);
  const limit = kind === "Product" ? 15 : 30;
  function append(files, id) {
    warn("");
    const next = list.slice();
    for (const file of files) {
      if (
        !/^image\/(jpeg|png|webp)$/.test(file.type) ||
        file.size > 20 * 1024 * 1024
      ) {
        warn("Choose JPG, PNG or WebP images up to 20 MB each.");
        continue;
      }
      if (
        next.some(
          (e) =>
            e.file &&
            e.file.name === file.name &&
            e.file.size === file.size &&
            e.file.lastModified === file.lastModified,
        )
      ) {
        warn("Skipped a repeated selection.");
        continue;
      }
      next.push({ key: crypto.randomUUID(), file });
    }
    if (id) {
      if (next.some((x) => x.mediaId === id))
        return warn("This image is already included.");
      next.push({ key: id, mediaId: id });
    }
    if (next.length > limit)
      return warn("This selection exceeds the " + limit + " photo limit.");
    change(next);
  }
  function move(from, to) {
    if (from === null || from === to) return;
    const a = list.slice();
    a.splice(to, 0, ...a.splice(from, 1));
    change(a);
  }
  return (
    <section className="wide spi-album">
      <h3>
        {kind} photos · {list.length} / {limit}
      </h3>
      <p>
        Add photos together or one at a time. The first photo is the cover. Drag
        to reorder or use the arrow buttons.
      </p>
      <label
        className="add-photo"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          append(e.dataTransfer.files);
        }}
      >
        + Add photos from device
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            append(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      <details>
        <summary>Add from published media</summary>
        <Lookup
          k={kind}
          n="coverMediaId"
          value=""
          change={(id) => id && append([], id)}
        />
      </details>
      {error && <p role="alert">{error}</p>}
      <div className="album-grid">
        {list.map((x, i) => (
          <article
            key={x.key}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData("text/plain", x.key);
              start(i);
            }}
            onDragEnd={() => start(null)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              move(drag, i);
              start(null);
            }}
          >
            <div className="album-thumb">
              <Thumb entry={x} />
              <b>{i ? i + 1 : "1 · Cover"}</b>
            </div>
            <small>{x.file?.name || "Saved image"}</small>
            <input
              aria-label={"Photo " + (i + 1) + " caption"}
              maxLength={300}
              placeholder="Optional caption"
              value={x.caption || ""}
              onChange={(e) =>
                change(
                  list.map((v, j) =>
                    i === j ? { ...v, caption: e.target.value } : v,
                  ),
                )
              }
            />
            <div>
              <button type="button" disabled={!i} onClick={() => move(i, 0)}>
                {i ? "Make cover" : "Cover"}
              </button>
              <button
                type="button"
                aria-label="Move earlier"
                disabled={!i}
                onClick={() => move(i, i - 1)}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Move later"
                disabled={i === list.length - 1}
                onClick={() => move(i, i + 1)}
              >
                →
              </button>
              <button
                type="button"
                onClick={() => change(list.filter((_, j) => j !== i))}
              >
                Remove
              </button>
            </div>
          </article>
        ))}
      </div>
      {list.some((x) => x.file) && (
        <label className="vcheck">
          <input
            type="checkbox"
            checked={mark}
            onChange={(e) => watermark(e.target.checked)}
          />
          Watermark newly selected uploads
        </label>
      )}
    </section>
  );
}
