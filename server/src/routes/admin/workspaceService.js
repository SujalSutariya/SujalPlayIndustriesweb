import schema from "./resources.js";
import { Prisma } from "@prisma/client";
import { createHash } from "node:crypto";
const slots = {
  AboutSection:{HERO:"About banner",INTRODUCTION:"Main introduction photo",FACILITIES:"Factory inset photo",INFRASTRUCTURE:"Infrastructure banner",LEADERSHIP:"Founder portrait",PHILOSOPHY:"Play. Learn. Grow. banner"},
  HomepageSection:{HERO:"First slide",ABOUT:"Our story photo"},
  AboutSectionItem:{FACILITIES:"Facility photo",INFRASTRUCTURE:"Unit photo"},
  HomepageSectionItem:{HERO:"Slideshow photo",MANUFACTURING:"Process step photo"}
};
function slot(k,r){
 if(!r || r.sectionKey?.startsWith("certification-"))return "";
 return slots[k]?.[r.type] || "";
}
const tagKey = "spi_product_badges_v3";
const allowedTags = [
  "Best seller",
  "New arrival",
  "Popular",
  "Recommended",
  "Customisable",
  "Made in India",
];
const table = (tx, k) => tx[k[0].toLowerCase() + k.slice(1)];
const where = (k) =>
  schema[k]?.soft || k === "Media" ? { deletedAt: null } : {};
const check = (ok, msg, status = 400) => {
  if (!ok) throw Object.assign(Error(msg), { safeStatus: status });
};
const galleryHash = (rows) =>
  hash(
    rows
      .map((x) => [x.mediaId, x.caption, x.displayOrder])
      .sort((a, b) => a[0].localeCompare(b[0])),
  );
const hash = (r) =>
  createHash("sha256").update(JSON.stringify(r)).digest("hex");
const label = (r) =>
  [
    r.enquiryNumber,
    r.code,
    r.name ||
      r.title ||
      r.heading ||
      r.customerName ||
      r.originalName ||
      r.label ||
      r.sectionKey ||
      r.pageKey ||
      r.companyName ||
      r.itemKey ||
      r.caption ||
      r.action ||
      r.content?.slice?.(0, 55),
    r.language,
    r.city,
  ]
    .filter(Boolean)
    .join(" · ") || r.id;
const uuid = (s) =>
  typeof s === "string" && /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(s);
const key = (s) =>
  s
    .replace(/_([A-Z])/g, " $1")
    .split(" ")
    .map((w) => w[0] + w.slice(1).toLowerCase())
    .join("");
function parse(n, f, v) {
  if (v == null || v === "") {
    if (f.optional) return f.type === "Json" ? Prisma.DbNull : null;
    check(false, n + " is required.");
  }
  if (f.options) {
    check(f.options.includes(v), "Invalid " + n);
    return v;
  }
  if (f.type === "Boolean") {
    check(typeof v === "boolean", "Invalid " + n);
    return v;
  }
  check(typeof v === "string" || typeof v === "number", "Invalid " + n);
  const s = String(v).trim();
  check(s && s.length <= (f.max || 50000), "Check length of " + n);
  if (f.type === "Int" || f.type === "Decimal") {
    const a = Number(s);
    const [min, max] = {
      rating: [1, 5],
      quantity: [1, 2147483647],
      latitude: [-90, 90],
      longitude: [-180, 180],
      mapX: [0, 100],
      mapY: [0, 100],
    }[n] || [0, 2147483647];
    check(
      Number.isFinite(a) &&
        a >= min &&
        a <= max &&
        (f.type !== "Int" || Number.isInteger(a)),
      "Invalid " + n,
    );
    return a;
  }
  if (f.type === "DateTime") {
    check(Number.isFinite(Date.parse(s)), "Invalid date");
    return new Date(s);
  }
  if (f.type === "Json") {
    try {
      const x = JSON.parse(s);
      if (x && typeof x === "object") return x;
    } catch {}
    check(false, "Enter a JSON object or array for " + n);
  }
  if (n === "slug")
    check(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s), "Use a lower-case URL slug.");
  if (/(url|link|pagePath)$/i.test(n))
    check(
      /^(https?:\/\/[^\s\\]+|\/(?!\/)[^\s\\]*)$/i.test(s),
      "Use an HTTP(S) URL or site path for " + n,
    );
  if (/email$/i.test(n))
    check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s), "Invalid email");
  if (f.ref || n === "authUserId") check(uuid(s), "Invalid " + n);
  return s;
}
export function makeWorkspace(router, db, can) {
  const access = (role, k, write = false) => {
    if (!Object.hasOwn(schema, k)) return false;
    const s = schema[k];
    return write
      ? !s.read && can(role, s.group + ".manage")
      : can(role, s.group + ".view") || can(role, s.group + ".manage");
  };
  const handle = (fn) => async (req, res, next) => {
    try {
      res
        .set("Cache-Control", "no-store")
        .json({ success: true, data: await fn(req) });
    } catch (e) {
      const msg = {
        P2004:
          "Database rule blocked this save. Check required fields, consent and database policies.",
        P2000: "One field exceeds its database length.",
        P2021: "This table is missing. Check the database deployment.",
        P2022: "A database column is missing. Check schema compatibility.",
        P2002: "This code, slug or combination already exists.",
        P2003: "Check the linked records.",
        P2034: "Concurrent change. Reload and retry.",
        P2025: "Record unavailable.",
        P2023: "Invalid identifier.",
        P1010: "Database access denied.",
      }[e.code];
      if (e.safeStatus || msg)
        return res
          .status(e.safeStatus || 409)
          .json({ success: false, message: msg || e.message });
      if (req.params.model === "Testimonial") {
        console.error(
          "Testimonial save/read",
          req.requestId,
          e.code,
          e.meta?.driverAdapterError?.cause?.originalCode,
        );
        return res.status(500).json({
          success: false,
          message:
            "Testimonial request failed. Reference " +
            (req.requestId || "unavailable") +
            " • " +
            (e.code || "database error"),
        });
      }
      next(e);
    }
  };
  router.get(
    "/:model",
    handle(async ({ params: { model: k }, admin, query }) => {
      check(access(admin.role, k), "Access denied", 403);
      const s = schema[k],
        model = table(db, k),
        filter = where(k);
      if (k === "ProductSpecification") filter.key = { not: tagKey };
      const q = String(query.q || "")
        .trim()
        .slice(0, 120);
      const names = Object.entries(s.fields)
        .filter(([n, f]) => f.type === "String" && !n.endsWith("Id"))
        .map(([n]) => n);
      if (k === "Enquiry")
        names.push(
          "customerName",
          "phone",
          "organization",
          "enquiryNumber",
          "email",
        );
      if (q) {
        filter.OR = names.map((n) => ({
          [n]: { contains: q, mode: "insensitive" },
        }));
        if (uuid(q)) filter.OR.push({ id: q });
        if (!filter.OR.length) return { rows: [], total: 0, s };
      }
      if (k === "AboutSection" && query.cert === "1")
        filter.sectionKey = { startsWith: "certification-" };
      if (query.status && s.fields.status?.options.includes(query.status))
        filter.status = query.status;
      const page = Math.min(100000, Math.max(1, parseInt(query.page) || 1));
      const [rows, total] = await Promise.all([
        model.findMany({
          where: filter,
          orderBy: [
            ...("displayOrder" in s.fields ? [{ displayOrder: "asc" }] : []),
            { createdAt: "desc" },
            { id: "asc" },
          ],
          take: 20,
          skip: (page - 1) * 20,
        }),
        model.count({ where: filter }),
      ]);
      const ids = rows.map((x) => x.id);
      const linked =
        k === "Enquiry"
          ? await db.enquiry.findMany({
              where: { id: { in: ids } },
              select: {
                id: true,
                items: true,
                notes: { where: { deletedAt: null } },
                followUps: true,
                statusHistory: true,
              },
            })
          : [];
      const specs =
        k === "Product"
          ? await db.productSpecification.findMany({
              where: { productId: { in: ids } },
              orderBy: { displayOrder: "asc" },
            })
          : [];
      const parentKey = k === "Product" ? "productId" : "projectId";
      const photos = ["Product", "Project"].includes(k)
        ? await (k === "Product" ? db.productMedia : db.projectMedia).findMany({
            where: { [parentKey]: { in: ids } },
            orderBy: { displayOrder: "asc" },
            select: {
              [parentKey]: true,
              caption: true,
              displayOrder: true,
              mediaId: true,
              media: { select: { isPublic: true } },
            },
          })
        : [];
      return {
        s: {...s,slots:slots[k]},
        total,
        write: access(admin.role, k, true),
        rows: rows.map((r) => ({
          ...r,
          _title: label(r),
          _hash: hash(r),
          _details: linked.find((x) => x.id === r.id),
          _tags:
            specs
              .find((x) => x.productId === r.id && x.key === tagKey)
              ?.value.split("|")
              .filter(Boolean) || [],
          _specs: specs.filter((x) => x.productId === r.id && x.key !== tagKey),
          _galleryHash: galleryHash(
            photos.filter((x) => x[parentKey] === r.id),
          ),
          _photos: photos.filter((x) => x[parentKey] === r.id),
        })),
      };
    }),
  );
  router.get(
    "/:model/options/:field",
    handle(async ({ params: { model: k, field }, admin, query }) => {
      check(access(admin.role, k, true), "Access denied", 403);
      const ref = schema[k].fields[field]?.ref;
      check(ref, "Unknown relation");
      const filter = where(ref);
      if (ref === "Media") {
        filter.isPublic = true;
        if (field !== "mediaId" || slots[k]) filter.type = "IMAGE";
        if (k === "Document") filter.type = "DOCUMENT";
      }
      if (ref === "AdminUser") filter.status = "ACTIVE";
      if (ref === "Subcategory" && uuid(query.parent))
        filter.categoryId = query.parent;
      if(field==="sectionId" && ref==="AboutSection"){
        filter.type={in:["FACILITIES","INFRASTRUCTURE","STATISTICS","JOURNEY","VISION_MISSION_GOAL"]};
        filter.NOT={sectionKey:{startsWith:"certification-"}};
      }
      if(field==="sectionId" && ref==="HomepageSection") filter.type={in:["HERO","MANUFACTURING"]};
      const names = {
        Media: ["originalName"],
        AdminUser: ["name"],
        Enquiry: ["customerName", "enquiryNumber"],
        HomepageSection: ["sectionKey", "heading"],
        AboutSection: ["sectionKey", "heading"],
        ProductSpecification: ["label"],
        Product: ["name", "code"],
      }[ref] || ["name"];
      const q = String(query.q || "").slice(0, 100);
      if (q)
        filter.OR = names.map((n) => ({
          [n]: { contains: q, mode: "insensitive" },
        }));
      const model = table(db, ref),
        select = Object.fromEntries(["id", ...names].map((n) => [n, true]));
      if(slots[k] && field==="sectionId") select.type=true;
      const list = await model.findMany({
        where: filter,
        select,
        take: 60,
        orderBy: { createdAt: "desc" },
      });
      if (uuid(query.id) && !list.some((r) => r.id === query.id)) {
        const r = await model.findFirst({
          where: { ...filter, OR: undefined, id: query.id },
          select,
        });
        if (r) list.unshift(r);
      }
      return list.map((r) => ({ id: r.id, text: label(r), ...(field==="sectionId"?{slot:slot(k,r),sectionType:r.type}:{}) }));
    }),
  );
  router.post(
    "/:model",
    handle(async ({ params: { model: k }, admin, body, requestId }) => {
      check(access(admin.role, k, true), "Access denied", 403);
      const { id, values, token, unlink } = body || {},
        s = schema[k];
      check(
        values &&
          typeof values === "object" &&
          !Array.isArray(values) &&
          (!id || uuid(id) || id === "main"),
        "Invalid request",
      );
      check(
        id || k !== "Enquiry",
        "Use the existing enquiry submission process.",
      );
      return db.$transaction(
        async (tx) => {
          const model = table(tx, k);
          const old = id
            ? await model.findFirst({ where: { id, ...where(k) } })
            : null;
          if (id)
            check(
              old && hash(old) === token,
              "Record changed. Reload before saving.",
              409,
            );
          let action = id ? "UPDATE" : "CREATE";
          if (unlink) {
            check(
              id &&
                [
                  "ProductMedia",
                  "ProjectMedia",
                  "ProjectProduct",
                  "ProjectLocation",
                ].includes(k),
              "Cannot unlink.",
            );
            await model.delete({ where: { id } });
            action = "DELETE";
          } else {
            const data = {};
            for (const [n, f] of Object.entries(s.fields)) {
              if (!Object.hasOwn(values, n)) {
                check(old || f.optional || f.default !== null, "Missing " + n);
                continue;
              }
              data[n] = parse(n, f, values[n]);
            }
            const row = { ...old, ...data };
            if(slots[k]){
              const item=k.endsWith("Item"), field=item?"mediaId":"coverMediaId";
              if(row[field] && (row[field]!==old?.[field] || row.sectionId!==old?.sectionId || row.type!==old?.type)){
                const parent=item?await table(tx,k.slice(0,-4)).findUnique({where:{id:row.sectionId}}):row;
                check(slot(k,parent),"This section does not display an image. Remove the photo before changing its type.");
              }
            }
            if (k === "ProductSpecification")
              check(
                row.key !== tagKey && old?.key !== tagKey,
                "Manage badges on the product.",
              );
            if (k === "Testimonial") {
              if (row.status === "PUBLISHED")
                check(
                  row.consentAt && row.consentAt <= new Date(),
                  "Record customer consent before publishing.",
                );
              if (data.reviewDate)
                data.reviewDate = new Date(
                  data.reviewDate.toISOString().slice(0, 10) + "T00:00:00Z",
                );
            }
            if (
              k === "AboutSection" &&
              old?.sectionKey.startsWith("certification-")
            )
              check(
                old.sectionKey === row.sectionKey,
                "Certificate keys cannot change.",
              );
            if (
              k === "AboutSection" &&
              row.sectionKey.startsWith("certification-")
            ) {
              check(
                !row.coverMediaId &&
                  (!row.settings || row.settings === Prisma.DbNull) &&
                  row.heading?.trim() &&
                  row.kicker?.trim(),
                "Certificates accept a public summary only. Keep originals offline.",
              );
            }
            if (k === "AboutSectionItem") {
              const parent = await tx.aboutSection.findUnique({
                where: { id: row.sectionId },
              });
              check(
                !parent?.sectionKey.startsWith("certification-"),
                "Certificate attachments are disabled.",
              );
            }
            if (k === "AdminUser") {
              check(
                id !== admin.id,
                "Another super admin must edit this account.",
              );
              if (old)
                check(
                  row.authUserId === old.authUserId && row.email === old.email,
                  "Identity fields cannot be changed.",
                );
            }
            if (k === "ContentTranslation") {
              const target = key(row.targetType);
              check(
                access(admin.role, target, true),
                "Insufficient translation permissions.",
                403,
              );
              check(
                (uuid(row.targetId) || row.targetId === "main") &&
                  (await table(tx, target).findFirst({
                    where: { id: row.targetId, ...where(target) },
                  })),
                "Invalid translation target.",
              );
            }
            for (const [n, f] of Object.entries(s.fields)) {
              if (!f.ref || !row[n]) continue;
              const ref = f.ref,
                filter = { id: row[n], ...where(ref) };
              if (ref === "Media") {
                if (row.status !== "DRAFT" || !can(admin.role, "media.manage"))
                  filter.isPublic = true;
                if (n !== "mediaId" || slots[k]) filter.type = "IMAGE";
                if (k === "Document") filter.type = "DOCUMENT";
              }
              if (ref === "AdminUser") filter.status = "ACTIVE";
              if (ref === "Subcategory") filter.categoryId = row.categoryId;
              const linked = await table(tx, ref).findFirst({ where: filter });
              check(linked, "Check linked field " + n);
              if (
                ["Category", "Subcategory"].includes(ref) &&
                row.status !== "ARCHIVED"
              ) {
                check(
                  linked.status !== "ARCHIVED",
                  "Restore the parent first.",
                );
                if (
                  row.status === "PUBLISHED" &&
                  ["Product", "Subcategory"].includes(k)
                )
                  check(
                    linked.status === "PUBLISHED",
                    "Publish the parent first.",
                  );
              }
            }
            if (
              ["Category", "Subcategory"].includes(k) &&
              old &&
              row.status !== old.status &&
              row.status !== "PUBLISHED" &&
              old.status !== "ARCHIVED"
            ) {
              const refs = await model.findUnique({
                where: { id },
                select: {
                  _count: {
                    select: {
                      products: true,
                      ...(k === "Category" ? { homepageItems: true } : {}),
                    },
                  },
                },
              });
              check(
                !refs._count.products && !refs._count.homepageItems,
                "Remove product or homepage references first.",
                409,
              );
              if (k === "Category")
                check(
                  !(await tx.subcategory.count({
                    where: {
                      categoryId: id,
                      deletedAt: null,
                      status:
                        row.status === "ARCHIVED"
                          ? { not: "ARCHIVED" }
                          : "PUBLISHED",
                    },
                  })),
                  "Update the child categories first.",
                  409,
                );
            }
            if (k === "Subcategory" && old)
              check(
                row.categoryId === old.categoryId,
                "Parent cannot be changed.",
              );
            if (k === "EnquiryNote") {
              if (!old) data.authorId = admin.id;
              else
                check(
                  old.authorId === admin.id && row.enquiryId === old.enquiryId,
                  "Only the original author can edit this note.",
                  403,
                );
            }
            if (k === "EnquiryFollowUp") {
              if (!old) data.createdById = admin.id;
              if (row.status !== old?.status) {
                data.completedAt =
                  row.status === "COMPLETED" ? new Date() : null;
                data.cancelledAt =
                  row.status === "CANCELLED" ? new Date() : null;
              }
            }
            if (k === "Enquiry" && old.status !== row.status) {
              const date = {
                CONTACTED: "firstContactedAt",
                QUOTATION_SENT: "quotationSentAt",
                CONVERTED: "convertedAt",
                CLOSED: "closedAt",
              }[row.status];
              if (date && !old[date]) data[date] = new Date();
              await tx.enquiryStatusHistory.create({
                data: {
                  enquiryId: id,
                  changedById: admin.id,
                  previousStatus: old.status,
                  newStatus: row.status,
                },
              });
            }
            if (s.pub && old?.status !== row.status)
              data.publishedAt = row.status === "PUBLISHED" ? new Date() : null;
            if (old && s.version) data.version = { increment: 1 };
            if (old && row.status !== old.status)
              action =
                row.status === "PUBLISHED"
                  ? "PUBLISH"
                  : row.status === "ARCHIVED"
                    ? "ARCHIVE"
                    : old.status === "ARCHIVED"
                      ? "RESTORE"
                      : old.status === "PUBLISHED"
                        ? "UNPUBLISH"
                        : "STATUS_CHANGE";
            const saved = old
              ? await model.update({ where: { id }, data })
              : await model.create({ data });
            if (k === "Product" || k === "Project") {
              const { specs = [], photos = [] } = body;
              if (k === "Product" && body.tags !== undefined) {
                check(
                  Array.isArray(body.tags) &&
                    body.tags.length <= 3 &&
                    body.tags.every((x) => allowedTags.includes(x)),
                  "Choose up to three valid badges.",
                );
                const value = [...new Set(body.tags)].join("|");
                const ref = { productId: saved.id, key: tagKey };
                if (
                  value ||
                  (await tx.productSpecification.findFirst({ where: ref }))
                )
                  await tx.productSpecification.upsert({
                    where: { productId_key: ref },
                    create: {
                      ...ref,
                      value,
                      label: "Product badges",
                      isVisible: false,
                    },
                    update: { value, isVisible: false },
                  });
              }

              const collection =
                k === "Project" ? tx.projectMedia : tx.productMedia;
              const parentKey = k === "Project" ? "projectId" : "productId";
              const limit = k === "Project" ? 30 : 15;
              check(
                k === "Product" || specs.length === 0,
                "Invalid project fields.",
              );
              if (body.album !== undefined) {
                const album = body.album;
                check(
                  Array.isArray(album) &&
                    album.length <= limit &&
                    body.gallery === undefined &&
                    photos.length === 0,
                  "Invalid photo list.",
                );
                check(
                  (album[0]?.mediaId ?? null) === (saved.coverMediaId ?? null),
                  "Cover must be the first photo.",
                );
                check(
                  album.every(
                    (x) =>
                      x &&
                      uuid(x.mediaId) &&
                      (x.caption == null ||
                        (typeof x.caption === "string" &&
                          x.caption.length <= 300)),
                  ),
                  "Invalid photo or caption.",
                );
                const ids = album.map((x) => x.mediaId);
                check(
                  new Set(ids).size === ids.length,
                  "Choose different photos.",
                );
                const where = { [parentKey]: saved.id };
                const prev = await collection.findMany({ where });
                if (old)
                  check(
                    galleryHash(prev) === body.galleryHash,
                    "Gallery changed. Refresh and retry.",
                    409,
                  );
                const allowed = await tx.media.count({
                  where: {
                    id: { in: ids },
                    type: "IMAGE",
                    deletedAt: null,
                    ...(saved.status === "DRAFT" &&
                    can(admin.role, "media.manage")
                      ? {}
                      : { isPublic: true }),
                  },
                });
                check(
                  allowed === ids.length,
                  "Check that all photos are available and published when required.",
                );
                const links = album.filter((x, i) => i > 0 || x.caption);
                const removed = prev
                  .filter((p) => !links.some((x) => x.mediaId === p.mediaId))
                  .map((p) => p.id);
                if (removed.length)
                  await collection.deleteMany({
                    where: { ...where, id: { in: removed } },
                  });
                const add = [];
                for (const x of links) {
                  const oldLink = prev.find((p) => p.mediaId === x.mediaId);
                  const fields = {
                    displayOrder: ids.indexOf(x.mediaId),
                    caption: x.caption || null,
                  };
                  if (!oldLink)
                    add.push({ ...where, ...fields, mediaId: x.mediaId });
                  else if (
                    oldLink.displayOrder !== fields.displayOrder ||
                    oldLink.caption !== fields.caption
                  )
                    await collection.update({
                      where: { id: oldLink.id },
                      data: fields,
                    });
                }
                if (add.length) await collection.createMany({ data: add });
              }
              if (body.gallery !== undefined && old) {
                const previous = await collection.findMany({
                  where: { [parentKey]: saved.id },
                });
                check(
                  galleryHash(previous) === body.galleryHash,
                  "Gallery changed. Refresh before editing.",
                  409,
                );
                const ids = new Set(previous.map((x) => x.mediaId));
                check(
                  Array.isArray(body.gallery) &&
                    new Set(body.gallery.map((x) => x.mediaId)).size ===
                      body.gallery.length,
                  "Invalid gallery.",
                );
                for (const [index, x] of body.gallery.entries()) {
                  check(
                    ids.has(x.mediaId) &&
                      (!x.caption ||
                        (typeof x.caption === "string" &&
                          x.caption.length <= 300)),
                    "Invalid image or caption.",
                  );
                  ids.delete(x.mediaId);
                  const prev = previous.find((p) => p.mediaId === x.mediaId);
                  if (
                    prev.caption !== (x.caption || null) ||
                    prev.displayOrder !== index
                  )
                    await collection.update({
                      where: { id: prev.id },
                      data: { displayOrder: index, caption: x.caption || null },
                    });
                }
                if (ids.size)
                  await collection.deleteMany({
                    where: { [parentKey]: saved.id, mediaId: { in: [...ids] } },
                  });
              }
              if (photos.length) {
                const existing = await collection.count({
                  where: { [parentKey]: saved.id },
                });
                check(
                  existing + photos.length + (saved.coverMediaId ? 1 : 0) <=
                    limit,
                  "Total photo limit is " +
                    limit +
                    ". Remove older gallery links first.",
                );
              }

              check(
                Array.isArray(specs) &&
                  specs.length <= 50 &&
                  Array.isArray(photos) &&
                  photos.length <= limit,
                "Too many specifications or images.",
              );
              for (const [index, item] of specs.entries()) {
                check(
                  typeof item?.label === "string" &&
                    item.label.trim() &&
                    item.label.length <= 150 &&
                    typeof item.value === "string" &&
                    item.value.trim() &&
                    item.value.length <= 4000 &&
                    typeof item.unit === "string" &&
                    item.unit.length <= 30,
                  "Complete each specification or remove the blank row.",
                );
                const fields = {
                  label: item.label.trim(),
                  value: item.value.trim(),
                  unit: item.unit || null,
                  displayOrder: index,
                  isVisible: item.isVisible !== false,
                };
                if (item.id) {
                  const changed = await tx.productSpecification.updateMany({
                    where: {
                      id: item.id,
                      key: { not: tagKey },
                      productId: saved.id,
                      updatedAt: new Date(item.updatedAt),
                    },
                    data: fields,
                  });
                  check(
                    changed.count === 1,
                    "Specification changed. Refresh and retry.",
                    409,
                  );
                } else
                  await tx.productSpecification.create({
                    data: {
                      ...fields,
                      productId: saved.id,
                      key: crypto.randomUUID(),
                    },
                  });
              }
              for (const [i, mediaId] of photos.entries()) {
                check(
                  uuid(mediaId) &&
                    (await tx.media.findFirst({
                      where: {
                        id: mediaId,
                        deletedAt: null,
                        type: "IMAGE",
                        ...(saved.status === "PUBLISHED"
                          ? { isPublic: true }
                          : {}),
                      },
                    })),
                  "Choose valid photos.",
                );
                await collection.create({
                  data: {
                    mediaId,
                    [parentKey]: saved.id,
                    displayOrder: i + 100,
                  },
                });
              }
            }
            if (k === "Subcategory") {
              const hasSubcategories = !!(await model.count({
                where: {
                  categoryId: saved.categoryId,
                  status: { not: "ARCHIVED" },
                  deletedAt: null,
                },
              }));
              await tx.category.update({
                where: { id: saved.categoryId },
                data: { hasSubcategories },
              });
            }
            await log(saved);
            return { id: saved.id };
          }
          await log(old);
          return { id };
          async function log(saved) {
            await tx.auditLog.create({
              data: {
                actorId: admin.id,
                actorName: admin.name,
                actorRole: admin.role,
                action,
                entityType: k,
                entityId: saved.id,
                entityLabel: String(label(saved)).slice(0, 240),
                requestId,
                description: action + " • " + k,
              },
            });
          }
        },
        { isolationLevel: "Serializable", timeout: 20000 },
      );
    }),
  );
  return router;
}
