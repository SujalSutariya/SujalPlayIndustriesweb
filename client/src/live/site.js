import { productCategories } from "../data/productCategories";
import { catalogue, subcategoryImages } from "../data/catalogue";
import { projects, projectCategories } from "../data/projectsData";
import { galleryMedia, galleryCategories } from "../data/galleryData";
import {
  clients,
  testimonials,
  projects as featured,
  industryImages,
} from "../data/homeData";
import { indiaPresence } from "../data/indiaPresence";
import { aboutData } from "../data/aboutData";
import { company } from "../config/company";
import fallback from "../assets/products/multy.png";
export const base = (
  import.meta.env.VITE_PUBLIC_API_URL ||
  (import.meta.env.DEV
    ? "http://localhost:4000/api/v1/public"
    : "/api/v1/public")
).replace(/\/$/, "");
export const sections = new Map(),
  industries = [];
const replace = (target, list) => target.splice(0, target.length, ...list);
const photo = (x) => typeof x==="string"?x:x?.url||x?.media?.url||"";
async function read(path) {
  for(let attempt=0;attempt<2;attempt++){
    try{
      const r=await fetch(base+'/'+path,{credentials:"omit",signal:AbortSignal.timeout(18000)})
      if(!r.ok)throw Object.assign(new Error("HTTP "+r.status),{status:r.status})
      const j=await r.json()
      if(!j?.success||j.data==null)throw Error("Invalid API response")
      return j
    } catch(e) {
      if(attempt || (e.status&&e.status<500&&e.status!==408)) {
        console.warn("Public request failed",path,e.message)
        throw e
      }
      await new Promise(resolve=>setTimeout(resolve,550))
    }
  }
}
async function load(path) {
  const { data, meta } = await read(path);
  if (Array.isArray(data) && meta?.totalPages > 1) {
    for (let p = 2; p <= meta.totalPages; p++)
      data.push(...(await read(path + "?page=" + p)).data);
  }
  return data;
}
export function productRow(p) {
  const images = (p.images || []).map(photo).filter(Boolean);
  const image = photo(p.image) || images[0] || fallback;
  return {
    ...p,
    photoLabels:Object.fromEntries((p.images||[]).map(x=>[photo(x),x?.caption])),
    category: p.category.slug,
    subcategory: p.subcategory?.slug || "",
    image,
    images: images.length ? images : [image],
    description: p.description || p.shortDescription || "",
    published: true,
    specifications: Object.fromEntries(
      (p.specifications || []).map((x) => [
        x.label,
        [x.value, x.unit].filter(Boolean).join(" "),
      ]),
    ),
  };
}
export function projectRow(p) {
  const images = (p.images || []).map(photo).filter(Boolean);
  return {
    ...p,
    photoLabels:Object.fromEntries((p.images||[]).map(x=>[photo(x),x?.caption])),
    title: p.title || p.name,
    category: p.sectorLabel || p.sector || "Other",
    cover: photo(p.cover) || images[0] || fallback,
    images,
    description: p.shortDescription || p.description || "",
    details: p.description || p.shortDescription || "",
    equipment: (p.equipment || [])
      .map((x) => x.name || x.title)
      .filter(Boolean),
    published: true,
  };
}
export async function detail(path) {
  const { data } = await read(path);
  return path.startsWith("products/") ? productRow(data) : projectRow(data);
}
import { brand } from "../config/brand";
export const seo = new Map();
const handlers = {
  seo(list) {
    for (const x of list) seo.set(x.pagePath, x);
  },
  documents(list) {
    for (const d of list) {
      if (d.type === "product-catalogue" && d.downloadUrl)
        brand.catalogue = d.downloadUrl;
      if (d.type === "company-profile" && d.downloadUrl)
        brand.companyProfile = d.downloadUrl;
    }
  },

  categories(list) {
    const templates = productCategories.slice();
    replace(
      productCategories,
      list.map((c, i) => {
        const t =
          templates.find((x) => x.slug === c.slug) ||
          templates[i % templates.length];
        const subSlugs = {};
        for (const sub of c.subcategories || []) {
          subSlugs[sub.name] = sub.slug;
          if (photo(sub.image)) subcategoryImages[sub.slug] = photo(sub.image);
        }
        return {
          ...c,
          number: String(i + 1).padStart(2, "0"),
          theme: t.theme,
          image: photo(c.image) || t.image,
          description: c.description || "",
          subcategories: (c.subcategories || []).map((s) => s.name),
          subSlugs,
        };
      }),
    );
  },
  products(list) {
    replace(catalogue, list.map(productRow));
  },
  projects(list) {
    replace(projects, list.map(projectRow));
    replace(projectCategories, [
      "All Projects",
      ...new Set(projects.map((p) => p.category)),
    ]);
    replace(
      featured,
      projects.filter((p) => p.featured).map((p) => ({ ...p, image: p.cover })),
    );
  },
  gallery(list) {
    replace(
      galleryMedia,
      list.map((x) => ({
        ...x,
        category: x.categoryLabel || x.category || "Other",
        published: true,
      })),
    );
    replace(galleryCategories, [
      "All Media",
      ...new Set([
        ...galleryMedia.map((g) => g.category),
        "Project Installations",
        "Videos",
      ]),
    ]);
  },
  clients(list) {
    replace(
      clients,
      list
        .filter((x) => x.showOnHomepage !== false)
        .map((x) => ({ ...x, logo: photo(x.logo), published: true })),
    );
  },
  testimonials(list) {
    replace(
      testimonials,
      list
        .filter((x) => x.showOnHomepage !== false)
        .map((x) => ({
          ...x,
          name: x.clientName,
          quote: x.content,
          published: true,
        })),
    );
  },
  industries(list) {
    for (const x of list) {
      industries.push(x);
      industryImages[x.slug] = photo(x.image);
    }
  },
  "india-presence/locations"(list) {
    indiaPresence.locations = list.map((x) => ({
      ...x,
      published: x.hasMapPosition,
    }));
  },
  homepage(page) {
    for (const x of page.sections) sections.set(x.type?.toLowerCase().replaceAll("_","-") || x.sectionKey, x);
  },
  about(page) {
    aboutData.certificates = page.sections
      .filter((x) => x.sectionKey.startsWith("certification-") && x.heading)
      .map((x) => ({
        id: x.id,
        name: x.heading,
        issuer: x.kicker,
        scope: x.description,
      }));
    for (const raw of page.sections) {
      if(raw.sectionKey.startsWith("certification-"))continue;
      const x={...raw,sectionKey:raw.type?.toLowerCase().replaceAll("_","-") || raw.sectionKey};
      if(x.sectionKey==="leadership"){
        if(x.heading)aboutData.leadership.name=x.heading;
        if(x.highlight)aboutData.leadership.designation=x.highlight;
        if(x.description)aboutData.leadership.description=x.description;
      }
      if(["philosophy","infrastructure"].includes(x.sectionKey)&&x.description?.trim())
        aboutData[x.sectionKey].paragraphs=x.description.split(/\r?\n/).filter(p=>p.trim());
      if(x.sectionKey==="philosophy"){
        if(x.highlight)aboutData.philosophy.slogan=x.highlight;
        if(x.kicker)aboutData.philosophy.kicker=x.kicker;
      }
      const cover = photo(x.image);
      if (
        cover &&
        ["leadership", "infrastructure", "philosophy"].includes(x.sectionKey)
      )
        aboutData[x.sectionKey].image = cover;
      if(cover && x.sectionKey==="introduction")aboutData.introPhoto=cover;
      if(cover && x.sectionKey==="facilities")aboutData.factoryPhoto=cover;
      if (x.items?.length) {
        const rows = x.items.map((a, i) => ({
          ...a,
          number: String(i + 1).padStart(2, "0"),
          image:
            photo(a.image) ||
            cover ||
            aboutData.facilities[i]?.image ||
            fallback,
          year: a.yearLabel,
          label: a.title,
        }));
        if (x.sectionKey === "infrastructure")
          aboutData.infrastructure.units = rows;
        if (x.sectionKey === "facilities") aboutData.facilities = rows;
        if (["journey", "statistics"].includes(x.sectionKey))
          aboutData[x.sectionKey] = rows;
        if (x.sectionKey === "vision-mission-goal")
          aboutData.purpose = rows.map((r, i) => ({
            ...r,
            type: aboutData.purpose[i]?.type || "goal",
          }));
      }
      if (x.sectionKey === "hero")
        for (const [k, v] of Object.entries({
          title: x.heading,
          highlight: x.highlight,
          kicker: x.kicker,
          description: x.description,
          image: photo(x.image),
        }))
          if (v) aboutData.hero[k] = v;
      if (x.sectionKey === "introduction" && x.description)
        aboutData.introduction = x.description.split("\n").filter(Boolean);
    }
  },
  company(c) {
    const icon=photo(c.branding?.favicon);
    if(icon)document.querySelectorAll('link[rel="icon"],link[rel="apple-touch-icon"]').forEach(el=>{el.removeAttribute("type");el.href=icon});
    for (const [n, v] of Object.entries({
      name: c.companyName,
      logo: photo(c.branding?.logo),
      footerLogo: photo(c.branding?.footerLogo),
      tagline: c.branding?.tagline,
      phone: c.contact?.phone,
      established: c.establishedYear,
    }))
      if (v) brand[n] = v;
    if (c.proprietorName) aboutData.proprietor = c.proprietorName;
    if (c.establishedYear) aboutData.established = c.establishedYear;
    for (const [k, v] of Object.entries({
      name: c.companyName,
      established: c.establishedYear,
      phone: c.contact?.phone,
      alternatePhone: c.contact?.alternatePhone,
      whatsapp: c.contact?.whatsapp,
      email: c.contact?.email,
      address: c.contact?.address?.fullAddress,
    }))
      if (v) company[k] = v;
    for (const [k, v] of Object.entries(c.social || {}))
      if (v) company.social[k] = v;
  },
};
let catalogueRequest;
export function loadCatalogue() {
  return (catalogueRequest ??= load("products")
    .then(handlers.products)
    .catch((e) => {
      catalogueRequest = null;
      throw e;
    }));
}
export async function boot() {
  const failed = [];
  replace(catalogue, []);

  const priority=["categories","company","homepage"]
  const paths=[...priority,...Object.keys(handlers).filter(k=>k!=="products"&&!priority.includes(k))]
  async function worker(){
    while(paths.length){
      const path=paths.shift()
      try{handlers[path](await load(path))}
      catch(e){
        console.warn("Website data unavailable",path,e.message)
        failed.push(path)
        if(["categories","projects","gallery","clients","testimonials"].includes(path))handlers[path]([])
      }
    }
  }
  await Promise.all([worker(),worker(),worker()])
  return failed
}
