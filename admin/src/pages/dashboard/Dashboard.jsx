import { Studio, Controls, useInbox, Analytics } from "./Studio";
import { Finder } from "./Tools";
import Workspace, { sections } from "./Workspace";
import {
  Activity as IActivity,
  BookOpen as IBookOpen,
  Building2 as IBuilding2,
  CalendarDays as ICalendarDays,
  Factory as IFactory,
  Files as IFiles,
  Handshake as IHandshake,
  House as IHouse,
  Images as IImages,
  Inbox as IInbox,
  Languages as ILanguages,
  Layers as ILayers,
  MapPin as IMapPin,
  MessageSquare as IMessageSquare,
  Package as IPackage,
  Search as ISearch,
  Settings as ISettings,
  Users as IUsers,
} from "lucide-react";
const Icons = {
  Activity: IActivity,
  BookOpen: IBookOpen,
  Building2: IBuilding2,
  CalendarDays: ICalendarDays,
  Factory: IFactory,
  Files: IFiles,
  Handshake: IHandshake,
  House: IHouse,
  Images: IImages,
  Inbox: IInbox,
  Languages: ILanguages,
  Layers: ILayers,
  MapPin: IMapPin,
  MessageSquare: IMessageSquare,
  Package: IPackage,
  Search: ISearch,
  Settings: ISettings,
  Users: IUsers,
};
import MediaLibrary from "../media/MediaLibrary";
import { useEffect, useState, useRef } from "react";
import {
  LayoutDashboard,
  Images,
  Inbox,
  Activity,
  PanelLeft,
  Menu,
  X,
  ChevronDown,
  LogOut,
  RefreshCw,
  Box,
  Layers,
  MapPin,
  ArrowUpRight,
  CalendarDays,
  FileImage,
  FileText,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/apiClient";
import { branding } from "../../config/branding";
import "./Dashboard.css";
import "./Studio.css";

const nav = [
  ["Overview", LayoutDashboard, "dashboard.view"],
  ["Analytics", Activity, "enquiries.view"],
  ["Media library", Images, "media.view"],
  ...Object.entries(sections).map(([title, [permission, icon]]) => [
    title,
    Icons[icon] || Layers,
    permission,
  ]),
];
const metrics = [
  ["products", "Products", Box, "products.view"],
  ["categories", "Categories", Layers, "categories.view"],
  ["projects", "Projects", MapPin, "projects.manage"],
  ["media", "Media files", Images, "media.view"],
  ["drafts", "Private drafts", FileImage, "media.view"],
  ["enquiries", "Enquiries", Inbox, "enquiries.view"],
  ["newEnquiries", "New enquiries", Inbox, "enquiries.view"],
];
const human = (s) =>
  s
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/^./, (c) => c.toUpperCase());
const stamp = (value) =>
  new Date(value).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
function Picture({ src, backup, alt = "" }) {
  const [fail, setFail] = useState(0);
  if (fail > 1 || (fail && !backup)) return alt || null;
  return (
    <img
      src={fail ? backup : src}
      alt={alt}
      onError={() => setFail((n) => n + 1)}
    />
  );
}
function Trend({ days }) {
  const [range, setRange] = useState(7);
  const rows = days.slice(-range);
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <section className="sd-card">
      <div className="sd-row">
        <h2>Enquiry overview</h2>
        <select
          aria-label="Chart period"
          value={range}
          onChange={(e) => setRange(+e.target.value)}
        >
          <option value="7">Last 7 days</option>
          <option value="14">Last 14 days</option>
        </select>
      </div>
      <strong className="sd-total">
        {rows.reduce((n, r) => n + r.count, 0)} <small>received</small>
      </strong>
      <div className="sd-chart">
        {rows.map(({ date, count }, i) => (
          <div key={date} title={date + " · " + count + " enquiries"}>
            <b>{count}</b>
            <i style={{ height: Math.max(2, (count / max) * 115) }} />
            <small>
              {range === 7
                ? new Date(date + "T12:00:00Z").toLocaleDateString("en-IN", {
                    weekday: "short",
                    timeZone: "Asia/Kolkata",
                  })
                : date.slice(-2)}
            </small>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Dashboard() {
  const { admin, can, handleLogout, loggingOut } = useAuth();
  const [view, setView] = useState("Overview");
  const [mini, collapse] = useState(true),
    [mobile, open] = useState(false);
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [revision, refresh] = useState(0);
  const [busy, setBusy] = useState(true);
  const [preview, setPreview] = useState(null);
  const dialog = useRef(null),
    menu = useRef(null),
    profile = useRef(null);
  const [focus, focusOn] = useState("");
  const go = (v, id = "") => {
    if (
      document.querySelector(".ws form[data-dirty=true]") &&
      !confirm("Leave the editor and discard unsaved changes?")
    )
      return;
    focusOn(id);

    setView(v);
    open(false);

    window.scrollTo(0, 0);
  };
  const name = admin.name.trim();
  const items = nav.filter(([, , p]) => can(p));
  const home = view === "Overview";
  const [dark, theme] = useState(
    () => localStorage.getItem("spi-theme") === "dark",
  );
  const feed = useInbox(can("enquiries.view"), refresh);
  useEffect(() => {
    document.title = view + " | SPI Admin";
  }, [view]);
  const show = (v) => home || view === v;

  useEffect(() => {
    const ctrl = new AbortController();
    setBusy(true);
    setError("");
    api
      .get("/dashboard", { signal: ctrl.signal })
      .then((r) => {
        if (!r.data?.success || !r.data.data) throw new Error();
        if (!ctrl.signal.aborted) setData(r.data.data);
      })
      .catch(() => {
        if (!ctrl.signal.aborted) {
          setData(null);
          setError(
            "Could not load dashboard data. Check the server and retry.",
          );
        }
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setBusy(false);
      });
    return () => ctrl.abort();
  }, [revision, admin.id]);
  useEffect(() => {
    const hide = (e) => {
      if (profile.current && !profile.current.contains(e.target))
        profile.current.open = false;
    };
    const esc = (e) => {
      if (e.key === "Escape") {
        open(false);
        if (profile.current) profile.current.open = false;
      }
    };
    document.addEventListener("pointerdown", hide);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", hide);
      document.removeEventListener("keydown", esc);
    };
  }, []);
  useEffect(() => {
    if (mobile) menu.current.showModal();
    else menu.current.close();
  }, [mobile]);
  async function inspect(file) {
    setPreview({ name: file.originalName });
    dialog.current.showModal();
    try {
      const { data } = await api.get("/media/" + file.id + "/preview");
      if (dialog.current?.open)
        setPreview({
          name: file.originalName,
          url: data.data.url,
          type: file.type,
        });
    } catch {
      setPreview({ error: true });
    }
  }
  const sidebar = (
    <>
      <div className="sd-logo">
        <Picture
          key={mini && !mobile ? "icon" : "logo"}
          src={
            mini && !mobile
              ? branding.icon
              : dark
                ? branding.sidebar
                : "/images/spi-logo.png"
          }
          backup={branding.icon}
          alt="SPI"
        />
        <button
          className="sd-mobile"
          aria-label="Close navigation"
          onClick={() => open(false)}
        >
          <X />
        </button>
      </div>
      <nav>
        {Object.entries({
          Workspace: ["Overview", "Analytics"],
          Inventory: ["Products", "Categories", "Media library"],
          Sales: ["Enquiries", "Follow-ups"],
          Website: [
            "Homepage",
            "About us",
            "Certifications",
            "Projects",
            "Gallery",
            "India presence",
            "Clientele",
            "Industries",
            "Testimonials",
          ],
          Resources: ["Documents", "SEO", "Translations"],
          Administration: ["Company settings", "Admin users", "Activity log"],
        }).map(([group, labels]) => {
          const buttons = labels
            .map((l) => items.find(([v]) => l === v))
            .filter(Boolean)
            .map(([v, Icon]) => (
              <button
                key={v}
                title={v}
                aria-label={v}
                aria-current={view === v ? "page" : undefined}
                onClick={() => go(v)}
              >
                <Icon size={18} />
                <span>{v}</span>
              </button>
            ));
          return buttons.length ? (
            (mini && !mobile) || group === "Workspace" ? (
              <div key={group}>{buttons}</div>
            ) : (
              <details className="vgroup" key={group} open>
                <summary>{group}</summary>
                {buttons}
              </details>
            )
          ) : null;
        })}
      </nav>
      <button
        className="sd-out"
        aria-label="Sign out"
        disabled={loggingOut}
        onClick={handleLogout}
      >
        <LogOut size={19} />
        <span>Sign out</span>
      </button>
    </>
  );
  const records = (label, list, render) => (
    <section className="sd-card">
      <div className="sd-row">
        <h2>{home ? "Recent " + label.toLowerCase() : label}</h2>
        {home && (
          <button className="sd-link" onClick={() => go(label)}>
            View more <ArrowUpRight size={14} />
          </button>
        )}
      </div>
      {list.length ? (
        list.slice(0, home ? 4 : undefined).map(render)
      ) : (
        <p className="sd-empty">No records yet.</p>
      )}
    </section>
  );
  return (
    <div
      className={
        "sd studio " + (dark ? "night " : "") + (mini ? "sd-mini" : "")
      }
    >
      <aside>{sidebar}</aside>
      <dialog className="sd-drawer" ref={menu} onClose={() => open(false)}>
        {sidebar}
      </dialog>
      <div className="sd-work">
        <header>
          <button
            className="sd-desktop"
            aria-label="Toggle sidebar"
            onClick={() => collapse(!mini)}
          >
            <PanelLeft size={21} />
          </button>
          <button
            className="sd-mobile"
            aria-label="Open navigation"
            onClick={() => open(true)}
          >
            <Menu />
          </button>
          <h1>{home ? "Dashboard" : view}</h1>
          <Controls
            dark={dark}
            theme={theme}
            feed={feed}
            admin={admin}
            go={go}
          />
          <Finder can={can} jump={go} />
          <button
            aria-label="Refresh dashboard"
            disabled={busy}
            onClick={() => refresh((n) => n + 1)}
          >
            <RefreshCw className={busy ? "spi-setup-spin" : ""} size={18} />
          </button>
          <details ref={profile}>
            <summary>
              <b>
                {name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((s) => s[0])
                  .join("")
                  .toUpperCase()}
              </b>
              <span>
                {name}
                <small>{human(admin.role)}</small>
              </span>
              <ChevronDown size={16} />
            </summary>
            <div>
              <strong>{name}</strong>
              <small>{admin.email}</small>
              <button onClick={handleLogout} disabled={loggingOut}>
                <LogOut size={16} /> Sign out
              </button>
            </div>
          </details>
        </header>
        <main key={view}>
          {view === "Analytics" && can("enquiries.view") && (
            <Analytics revision={revision} />
          )}
          {home && data && (
            <Studio
              feed={feed}
              data={data}
              go={go}
              name={name}
              can={can}
              Trend={Trend}
            />
          )}
          {busy && <p role="status">Updating dashboard…</p>}
          {error && (
            <p className="sd-error" role="alert">
              {error}
              <button onClick={() => refresh((n) => n + 1)}>Retry</button>
            </p>
          )}
          {data && home && (
            <div className="sd-stats">
              {metrics
                .filter(
                  ([key, , , p]) =>
                    !["newEnquiries", "enquiries"].includes(key) &&
                    can(p) &&
                    data[key] != null &&
                    !(key === "drafts" && can("enquiries.view")),
                )
                .map(([key, label, Icon]) => (
                  <article key={key}>
                    <Icon size={20} />
                    <span>{label}</span>
                    <strong>{data[key].toLocaleString("en-IN")}</strong>
                  </article>
                ))}
            </div>
          )}
          {sections[view] && can(sections[view][0]) && (
            <Workspace
              key={view + focus}
              initialQuery={focus}
              view={view}
              revision={revision}
              changed={() => refresh((n) => n + 1)}
            />
          )}
          {view === "Media library" && can("media.view") && (
            <MediaLibrary
              revision={revision}
              onChanged={() => refresh((n) => n + 1)}
            />
          )}
          {data && home && (
            <div className="sd-panels">
              {show("Media library") &&
                can("media.view") &&
                data.files &&
                records("Media library", data.files, (r) => (
                  <button
                    className="sd-item"
                    key={r.id}
                    onClick={() => inspect(r)}
                  >
                    {r.type === "IMAGE" ? (
                      <FileImage size={19} />
                    ) : (
                      <FileText size={19} />
                    )}
                    <span>
                      {r.title || r.originalName}
                      <small>{stamp(r.createdAt)}</small>
                    </span>
                    <b>{r.isPublic ? "Published" : "Draft"}</b>
                    <ArrowUpRight size={15} />
                  </button>
                ))}
              {show("Activity log") &&
                can("audit.view") &&
                data.events &&
                records("Activity log", data.events, (r) => (
                  <div className="sd-item" key={r.id}>
                    <Activity size={18} />
                    <span>
                      {r.actorName || "Unknown user"} · {human(r.action)}
                      <small>{stamp(r.createdAt)}</small>
                    </span>
                    <b>{human(r.outcome)}</b>
                  </div>
                ))}
            </div>
          )}
          {!home && (
            <button className="sd-link" onClick={() => go("Overview")}>
              Back to overview
            </button>
          )}
        </main>
      </div>
      <dialog
        ref={dialog}
        className="sd-preview"
        onClose={() => setPreview(null)}
      >
        <div className="sd-row">
          <strong>{preview?.name || "Preview"}</strong>
          <button
            aria-label="Close preview"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
        </div>
        {preview?.url ? (
          preview.type === "IMAGE" ? (
            <img src={preview.url} alt={preview.name} />
          ) : (
            <a href={preview.url} target="_blank" rel="noreferrer">
              Open PDF in a new tab
            </a>
          )
        ) : (
          <p>{preview?.error ? "Preview unavailable." : "Loading preview…"}</p>
        )}
      </dialog>
    </div>
  );
}
