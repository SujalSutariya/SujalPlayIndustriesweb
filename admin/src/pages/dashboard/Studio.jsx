import { useState, useEffect, useRef } from "react";
import {
  Bell,
  ArrowUpRight,
  Sun,
  Moon,
  Check,
  Plus,
  ExternalLink,
} from "lucide-react";
import api from "../../api/apiClient";
import "./Studio.css";
const fmt = (time) =>
  new Date(time).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
export function useInbox(enabled, refresh) {
  const [data, set] = useState(null),
    last = useRef();
  useEffect(() => {
    if (!enabled) return;
    let live = true,
      busy = false;
    const c = new AbortController();
    async function load() {
      if (busy || document.hidden) return;
      busy = true;
      try {
        const d = (await api.get("/dashboard/inbox", { signal: c.signal })).data
          .data;
        if (!live) return;
        const latest = d.recent[0]?.id;
        if (last.current && latest && last.current !== latest)
          refresh((n) => n + 1);
        last.current = latest || "empty";
        set(d);
      } catch {
        if (live) set((o) => ({ ...o, offline: true }));
      } finally {
        busy = false;
      }
    }
    load();
    const id = setInterval(load, 30000);
    document.addEventListener("visibilitychange", load);
    return () => {
      live = false;
      c.abort();
      clearInterval(id);
      document.removeEventListener("visibilitychange", load);
    };
  }, [enabled, refresh]);
  return data;
}
export function Controls({ dark, theme, admin, feed, go }) {
  const key = "spi-read-" + admin.id;
  const [seen, read] = useState(
      () => new Set(JSON.parse(localStorage.getItem(key) || "[]")),
    ),
    [open, toggle] = useState(false);
  const items = [
    ...(feed?.recent || [])
      .filter((x) => x.status === "NEW")
      .map((x) => ({
        id: x.id,
        view: "Enquiries",
        label: x.customerName,
        detail: x.enquiryNumber + " · " + fmt(x.createdAt),
      })),
    ...(feed?.due || []).map((x) => ({
      id: x.id,
      view: "Follow-ups",
      label: x.title,
      detail: "Follow-up · " + fmt(x.scheduledAt),
    })),
  ];
  const unread = items.filter((x) => !seen.has(x.id));
  function mark(rows) {
    const next = [...new Set([...seen, ...rows.map((x) => x.id)])].slice(-300);
    read(new Set(next));
    localStorage.setItem(key, JSON.stringify(next));
  }
  return (
    <>
      <a
        className="studio-site"
        title="View website"
        target="_blank"
        rel="noreferrer"
        href={
          import.meta.env.VITE_WEBSITE_URL ||
          (import.meta.env.DEV ? "http://localhost:5173" : "/")
        }
      >
        <ExternalLink size={17} />
      </a>
      <button
        aria-label="Switch theme"
        onClick={() => {
          localStorage.setItem("spi-theme", dark ? "light" : "dark");
          theme(!dark);
        }}
      >
        {dark ? <Sun size={17} /> : <Moon size={17} />}
      </button>
      {feed && (
        <>
          <button
            className="studio-bell"
            aria-label="Notifications"
            aria-expanded={open}
            onClick={() => toggle(!open)}
          >
            <Bell size={18} />
            {unread.length > 0 && <b>{unread.length}</b>}
          </button>
          {open && (
            <>
              <button
                className="studio-dismiss"
                aria-label="Close notifications"
                onClick={() => toggle(false)}
              />
              <section className="studio-notices">
                <div className="sd-row">
                  <h2>Notifications</h2>
                  <button onClick={() => mark(items)}>
                    <Check size={16} />
                    Read all
                  </button>
                </div>
                {feed.offline && <p>Unable to refresh. Retrying…</p>}
                {!items.length && !feed.offline && <p>All caught up.</p>}
                {items.map((x) => (
                  <button
                    key={x.id}
                    onClick={() => {
                      mark([x]);
                      toggle(false);
                      go(x.view, x.id);
                    }}
                  >
                    <span>
                      {!seen.has(x.id) && "🔴 "}
                      {x.label}
                      <small>{x.detail}</small>
                    </span>
                    <ArrowUpRight size={16} />
                  </button>
                ))}
              </section>
            </>
          )}
        </>
      )}
    </>
  );
}
export function Studio({ feed, data, can, go, name, Trend }) {
  const counts = feed?.counts || {},
    total = Object.values(counts).reduce((a, b) => a + b, 0);
  const rate = total ? Math.round(((counts.CONVERTED || 0) * 100) / total) : 0;
  const fresh = feed?.recent?.find((r) => r.status === "NEW");
  const hour = new Date().getHours();
  return (
    <>
      <div className="studio-intro">
        <div>
          <small>
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </small>
          <h2>
            Good {hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"},{" "}
            {name.split(" ")[0]}
            <em>.</em>
          </h2>
        </div>
        <div>
          {can("products.view") && (
            <button onClick={() => go("Products")}>
              <Plus size={16} />
              Inventory
            </button>
          )}
          {can("enquiries.view") && (
            <button onClick={() => go("Enquiries")}>
              Inbox <ArrowUpRight size={17} />
            </button>
          )}
        </div>
      </div>
      {can("enquiries.view") && (
        <div className="studio-grid">
          {data.trend ? (
            <Trend days={data.trend} />
          ) : (
            <section className="sd-card">
              Enquiries · {data.enquiries ?? 0}
            </section>
          )}
          <section className="studio-rate">
            <h3>Conversion rate</h3>
            <div>
              <strong>{total ? rate + "%" : "—"}</strong>
              <div className="studio-dots" aria-hidden="true">
                {Array.from({ length: 50 }, (_, i) => (
                  <i
                    key={i}
                    className={i >= 50 - Math.round(rate / 2) ? "hot" : ""}
                  />
                ))}
              </div>
            </div>
            <small>
              {total
                ? (counts.CONVERTED || 0) + " converted out of " + total
                : "No conversion data yet"}
            </small>
          </section>
          <div className="studio-pills">
            <button onClick={() => go("Enquiries")}>
              <span>
                New enquiries
                <strong>{counts.NEW ?? data.newEnquiries ?? 0}</strong>
              </span>
              <ArrowUpRight />
            </button>
            <button onClick={() => go("Follow-ups")}>
              <span>
                Follow-ups due
                <strong>
                  {feed?.due?.length ?? "—"}
                  {feed?.due?.length === 20 ? "+" : ""}
                </strong>
              </span>
              <ArrowUpRight />
            </button>
          </div>
          <section className="studio-hot">
            <small>{fresh ? "NEW REQUEST" : "SALES DESK"}</small>
            <h3>{fresh?.customerName || "Your enquiry inbox"}</h3>
            <p>
              {fresh
                ? [fresh.organization, fresh.city, fresh.enquiryNumber]
                    .filter(Boolean)
                    .join(" · ")
                : "Track customer requests and plan your next call."}
            </p>
            <button onClick={() => go("Enquiries", fresh?.id || "")}>
              {fresh ? "Open request" : "View enquiries"}
              <ArrowUpRight size={16} />
            </button>
          </section>
          <section className="studio-latest">
            <div className="sd-row">
              <h3>Latest enquiries</h3>
              <button onClick={() => go("Enquiries")}>See all ↗</button>
            </div>
            {feed?.offline ? (
              <small>Live inbox unavailable. Check server connection.</small>
            ) : null}
            {(feed?.recent || []).slice(0, 4).map((x) => (
              <button key={x.id} onClick={() => go("Enquiries", x.id)}>
                <b>{x.customerName.slice(0, 1)}</b>
                <span>
                  {x.customerName}
                  <small>
                    {x.city} · {fmt(x.createdAt)}
                  </small>
                </span>
                <i>{x.status.toLowerCase().replaceAll("_", " ")}</i>
              </button>
            ))}
            {!feed?.recent?.length && <p>No requests to display.</p>}
          </section>
        </div>
      )}
    </>
  );
}

export function Analytics({ revision }) {
  const [days, period] = useState(30),
    [r, set] = useState(null);
  useEffect(() => {
    const c = new AbortController();
    set(null);
    api
      .get("/dashboard/analytics", { params: { days }, signal: c.signal })
      .then((x) => {
        if (!c.signal.aborted) set(x.data.data);
      })
      .catch(() => {
        if (!c.signal.aborted) set(false);
      });
    return () => c.abort();
  }, [days, revision]);
  return (
    <div className="studio-report">
      <div className="sd-row">
        <h2>Enquiry performance</h2>
        <select
          aria-label="Reporting period"
          value={days}
          onChange={(e) => period(e.target.value)}
        >
          {[7, 30, 90].map((n) => (
            <option key={n} value={n}>
              Last {n} days
            </option>
          ))}
        </select>
      </div>
      {!r ? (
        <p>
          {r === false
            ? "Unable to load analytics. Use refresh to retry."
            : "Calculating…"}
        </p>
      ) : (
        <>
          <div className="studio-totals">
            {[
              ["Enquiries", r.total],
              ["Converted", r.converted],
              [
                "Conversion rate",
                r.total
                  ? ((100 * r.converted) / r.total).toFixed(1) + "%"
                  : "—",
              ],
            ].map(([t, v]) => (
              <article key={t}>
                {t}
                <strong>{v}</strong>
              </article>
            ))}
          </div>
          <small>
            Enquiries received during this period, by current status. Dates use
            India time.
          </small>
          <div className="studio-ranks">
            {[
              ["Requested units by product", r.products],
              ["Customer cities", r.cities],
              ["Sales stages", r.stages],
              ["Enquiry sources", r.sources],
              ["Website events", r.traffic],
            ].map(([t, list]) => (
              <article key={t}>
                <h3>{t}</h3>
                {!list ? (
                  <small>
                    Optional traffic counters are off or unavailable.
                  </small>
                ) : !list.length ? (
                  <small>No data for this period.</small>
                ) : (
                  list.slice(0, 12).map(([label, v], i) => (
                    <div key={i}>
                      <span>{label.replaceAll("_", " ")}</span>
                      <b>{v}</b>
                      <progress
                        max={Math.max(...list.map((x) => x[1]))}
                        value={v}
                      />
                    </div>
                  ))
                )}
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function Board({ rows, open, refresh }) {
  const [drag, start] = useState(null),
    [message, set] = useState(""),
    [busy, lock] = useState(false);
  const lanes = [
    "NEW",
    "CONTACTED",
    "REQUIREMENTS_RECEIVED",
    "QUOTATION_SENT",
    "UNDER_DISCUSSION",
    "CONVERTED",
    "ON_HOLD",
    "LOST",
    "CLOSED",
    "SPAM",
  ];
  async function move(row, status) {
    if (!row || row.status === status || busy) return;
    lock(true);
    try {
      await api.post("/workspace/Enquiry", {
        id: row.id,
        token: row._hash,
        values: { status },
      });
      set("Status saved.");
      refresh();
    } catch (e) {
      set(e.response?.data?.message || "Could not update. Refresh the board.");
    } finally {
      lock(false);
      start(null);
    }
  }
  return (
    <>
      <small>
        Current page · Drag a card or select a stage. Scroll horizontally for
        more stages.
      </small>
      <p role="status">{message}</p>
      <div className="studio-board">
        {lanes.map((status) => {
          const list = rows.filter((x) => x.status === status);
          return (
            <section
              key={status}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                move(drag, status);
              }}
            >
              <h3>
                {status.replaceAll("_", " ")} · {list.length}
              </h3>
              {list.map((r) => (
                <article
                  key={r.id}
                  draggable={!busy}
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", r.id);
                    start(r);
                  }}
                  onDragEnd={() => start(null)}
                >
                  <small>{r.enquiryNumber}</small>
                  <button onClick={() => open(r)}>{r.customerName} ↗</button>
                  <p>{r.organization || r.city}</p>
                  <small>
                    {r.priority} · {fmt(r.createdAt)}
                  </small>
                  <select
                    aria-label={"Stage for " + r.customerName}
                    disabled={busy}
                    value={status}
                    onChange={(e) => move(r, e.target.value)}
                  >
                    {lanes.map((x) => (
                      <option key={x} value={x}>
                        {x.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
