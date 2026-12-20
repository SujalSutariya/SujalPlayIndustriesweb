import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import "./photos.css";
export default function PhotoGallery({ item, project = false }) {
  const images = [
    ...new Set(
      [item.image || item.cover, ...(item.images || [])].filter(Boolean),
    ),
  ];
  const [index, set] = useState(0),
    [failed, fail] = useState(""),
    [zoom, enlarge] = useState(false);
  const dialog = useRef(),
    strip = useRef(),
    start = useRef(),
    swiped = useRef(false);
  const active = index < images.length ? index : 0;
  const image = images[active],
    name = item.name || item.title,
    caption = item.photoLabels?.[image];
  const step = (n) => {
    enlarge(false);
    set((active + n + images.length) % images.length);
  };
  useEffect(() => {
    const rail = strip.current,
      t = rail?.children[active];
    if (t)
      rail.scrollLeft = t.offsetLeft - (rail.clientWidth - t.clientWidth) / 2;
  }, [active, index]);
  function key(e) {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      step(e.key === "ArrowLeft" ? -1 : 1);
    }
  }
  const gesture = {
    onTouchStart(e) {
      swiped.current = false;
      start.current = e.touches.length === 1 && !zoom ? e.touches[0] : null;
    },
    onTouchMove(e) {
      if (e.touches.length !== 1) start.current = null;
    },
    onTouchEnd(e) {
      const a = start.current,
        b = e.changedTouches[0];
      if (!a) return;
      const dx = b.clientX - a.clientX;
      if (
        Math.abs(dx) > 45 &&
        Math.abs(dx) > 1.3 * Math.abs(b.clientY - a.clientY)
      ) {
        swiped.current = true;
        step(dx < 0 ? 1 : -1);
        setTimeout(() => (swiped.current = false), 350);
      }
      start.current = null;
    },
  };
  const controls = images.length > 1 && (
    <>
      <button
        type="button"
        className="photo-prev"
        aria-label="Previous photo"
        onClick={() => step(-1)}
      >
        <ChevronLeft />
      </button>
      <button
        type="button"
        aria-label="Next photo"
        className="photo-next"
        onClick={() => step(1)}
      >
        <ChevronRight />
      </button>
    </>
  );
  const count = (
    <span className="photo-count" aria-live="polite">
      {active + 1} / {images.length}
    </span>
  );
  const pic =
    image && failed !== image ? (
      <img
        draggable={false}
        key={image}
        src={image}
        alt={caption || name + " — photo " + (active + 1)}
        onError={() => fail(image)}
      />
    ) : (
      <span>Photo unavailable</span>
    );
  if (!image) return <p>Photo unavailable</p>;
  return (
    <section
      className={"spi-photos " + (project ? "project-photos" : "")}
      aria-label={name + " photos"}
      onKeyDown={key}
    >
      <div className="photo-stage" {...gesture}>
        <button
          type="button"
          className="photo-open"
          aria-label="Enlarge photo"
          onClick={() => {
            if (!swiped.current) dialog.current.showModal();
          }}
        >
          {pic}
          <Expand />
        </button>
        {controls}
        {count}
      </div>
      {images.length > 1 && (
        <div className="photo-strip" ref={strip} data-lenis-prevent>
          {images.map((url, i) => (
            <button
              key={url}
              type="button"
              aria-label={"Show photo " + (i + 1)}
              aria-pressed={i === active}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") set(i);
              }}
              onClick={() => set(i)}
            >
              <img src={url} draggable={false} alt="" />
            </button>
          ))}
        </div>
      )}
      {caption && <p>{caption}</p>}
      {item.photoError && (
        <button
          className="photo-retry"
          type="button"
          onClick={item.retryPhotos}
        >
          Full gallery unavailable · Retry
        </button>
      )}
      {item.loadingPhotos && <small>Loading photos…</small>}
      <dialog
        ref={dialog}
        onClose={() => enlarge(false)}
        data-lenis-prevent
        aria-label="Full screen photos"
      >
        <button
          type="button"
          className="photo-close"
          aria-label="Close photos"
          onClick={() => dialog.current.close()}
        >
          <X />
        </button>
        <button
          type="button"
          className={"photo-full " + (zoom ? "photo-zoom" : "")}
          {...gesture}
          aria-label={zoom ? "Zoom out" : "Zoom in"}
          onClick={() => {
            if (!swiped.current) enlarge(!zoom);
          }}
        >
          {pic}
        </button>
        {controls}
        {count}
        <p>{caption || name}</p>
      </dialog>
    </section>
  );
}
