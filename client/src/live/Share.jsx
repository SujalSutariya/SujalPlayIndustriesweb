import { count } from "./track";
import { useRef, useState, useEffect } from "react";
import { Share2, Copy, QrCode, MessageCircle, Printer, X } from "lucide-react";
import "./share.css";
export function swipe(change) {
  let start;
  return {
    onTouchStart(e) {
      start = e.touches.length === 1 ? e.touches[0] : null;
    },
    onTouchMove(e) {
      if (e.touches.length > 1) start = null;
    },
    onTouchEnd(e) {
      if (!start) return;
      const point = e.changedTouches[0],
        dx = point.clientX - start.clientX;
      if (
        Math.abs(dx) > 60 &&
        Math.abs(dx) > Math.abs(point.clientY - start.clientY) * 1.5
      )
        change(dx < 0 ? 1 : -1);
      start = null;
    },
  };
}
export default function Share({ item }) {
  const [note, tell] = useState(""),
    [qr, set] = useState(""),
    ref = useRef();
  const title = item.name || item.title,
    text = [title, item.code, "Sujal Play Industries"]
      .filter(Boolean)
      .join(" · ");
  const url = new URL(location.pathname, location.origin).href;
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      count("share");
      tell("Link copied.");
    } catch {
      tell("Select the address below to copy it.");
      ref.current.showModal();
    }
  }
  async function native() {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title, text, url });
      count("share");
    } catch (e) {
      if (e.name !== "AbortError") copy();
    }
  }
  async function generate() {
    ref.current.showModal();
    try {
      const { default: QR } = await import("qrcode");
      set(
        await QR.toDataURL(url, {
          width: 700,
          margin: 3,
          errorCorrectionLevel: "M",
        }),
      );
    } catch {
      tell("QR unavailable. Use the link below.");
    }
  }
  useEffect(() => {
    document.title = title + " | Sujal Play Industries";
  }, [title]);
  return (
    <div className="spi-share">
      <button onClick={native}>
        <Share2 />
        Share
      </button>
      <a
        href={"https://wa.me/?text=" + encodeURIComponent(text + "\n" + url)}
        target="_blank"
        rel="noreferrer"
      >
        <MessageCircle />
        WhatsApp
      </a>
      <button onClick={copy}>
        <Copy />
        Copy link
      </button>
      <button onClick={generate}>
        <QrCode />
        QR code
      </button>
      <button onClick={() => window.print()}>
        <Printer />
        Print / PDF
      </button>
      <small role="status">{note}</small>
      <dialog ref={ref}>
        <button aria-label="Close QR" onClick={() => ref.current.close()}>
          <X />
        </button>
        <h3>{title}</h3>
        {qr && <img src={qr} alt="QR code for this page" />}
        <input
          aria-label="Share address"
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
        />
        {["localhost", "127.0.0.1"].includes(location.hostname) && (
          <p>Local preview only. Generate the print QR on your live domain.</p>
        )}
        {qr && (
          <a href={qr} download={"SPI-" + item.slug + ".png"}>
            Download QR
          </a>
        )}
      </dialog>
    </div>
  );
}
