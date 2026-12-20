import assert from "node:assert/strict";
import express from "express";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { makeWorkspace } from "../src/routes/admin/workspaceService.js";
import schema from "../src/routes/admin/resources.js";
import { hasPermission } from "../src/config/adminPermissions.js";
const connectionString = process.env.TEST_DATABASE_URL;
assert(
  process.env.SPI_ISOLATED_TEST === "yes" &&
    connectionString &&
    ["127.0.0.1", "localhost"].includes(new URL(connectionString).hostname),
  "Use an isolated local test database",
);
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
assert.equal(await db.adminUser.count(), 0, "Requires empty test database");
const admin = await db.adminUser.create({
  data: {
    authUserId: crypto.randomUUID(),
    name: "Test",
    email: "admin@example.invalid",
    role: "SUPER_ADMIN",
  },
});
const app = express();
app.use(
  express.json(),
  (req, res, next) => {
    req.admin = admin;
    next();
  },
  makeWorkspace(express.Router(), db, hasPermission),
);
const server = app.listen(0, "127.0.0.1");
await new Promise((resolve) => server.once("listening", resolve));
async function call(path, body, expected = 200) {
  const r = await fetch(
    "http://127.0.0.1:" + server.address().port + "/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  const t = await r.text();
  assert.equal(r.status, expected, path + t.slice(0, 350));
  return JSON.parse(t).data;
}
try {
  for (const [k, s] of Object.entries(schema)) {
    await call(k);
    if (!s.read)
      for (const [n, f] of Object.entries(s.fields))
        if (f.ref) await call(k + "/options/" + n);
  }
  console.log(
    Object.keys(schema).length,
    "lists and all relation selectors passed",
  );
  const cat = { name: "Slides", slug: "slides", status: "PUBLISHED" };
  const { id } = await call("Category", { values: cat });
  await call("Category", { values: cat }, 409);
  const before = (await call("Category")).rows[0];
  const sub = await call("Subcategory", { values: { ...cat, categoryId: id } });
  await call("Category", { id, token: before._hash, values: cat }, 409);
  const prod = await call("Product", {
    values: { ...cat, code: "S01", categoryId: id, subcategoryId: sub.id },
  });
  await call("ProductSpecification", {
    values: { productId: prod.id, key: "height", label: "Height", value: "5" },
  });
  await call("ProductTranslation", {
    values: { productId: prod.id, language: "GU", name: "ટેસ્ટ" },
  });
  const after = (await call("Category")).rows[0];
  await call(
    "Category",
    { id, token: after._hash, values: { status: "ARCHIVED" } },
    409,
  );
  admin.role = "SALES_MANAGER";
  await call("Product", null, 403);
  await call("Category", { values: cat }, 403);
  await call("Enquiry");
  admin.role = "CONTENT_MANAGER";
  await call("AdminUser", null, 403);
  await call("AuditLog", null, 403);
  await call("Product");
  assert.equal(await db.auditLog.count(), 5);
  console.log(
    "Catalogue, duplicate, concurrency, archive, role and audit checks passed",
  );
  admin.role = "SUPER_ADMIN";
  const media = await db.media.create({
    data: {
      originalName: "photo.png",
      fileName: "photo.png",
      storagePath: "test",
      bucket: "test",
      type: "IMAGE",
      mimeType: "image/png",
      sizeBytes: 42n,
      isPublic: true,
    },
  });
  const enquiry = await db.enquiry.create({
    data: { enquiryNumber: "TEST", customerName: "Demo", phone: "0000000000" },
  });
  const ids = {
    Category: id,
    Subcategory: sub.id,
    Product: prod.id,
    Media: media.id,
    Enquiry: enquiry.id,
    AdminUser: admin.id,
    ProductSpecification: (await db.productSpecification.findFirst()).id,
  };
  for (const k of "Project InstallationLocation ProjectMedia ProjectProduct ProjectLocation ProjectTranslation ProductMedia SpecificationTranslation CategoryTranslation SubcategoryTranslation HomepageSection HomepageSectionItem AboutSection AboutSectionItem ContentTranslation GalleryItem Client Industry Testimonial Document SeoPage CompanySettings EnquiryNote EnquiryFollowUp AdminUser".split(
    " ",
  )) {
    const values = {};
    for (const [n, f] of Object.entries(schema[k].fields)) {
      let v = f.default ?? "";
      if (f.type === "Boolean") v = v === "true";
      if (!f.optional && v === "")
        v = f.ref
          ? ids[f.ref]
          : (f.options?.[0] ??
            {
              slug: "test",
              pagePath: "/demo",
              content: '{"heading":"Test"}',
              targetId: ids.HomepageSection,
              scheduledAt: new Date().toISOString(),
              authUserId: crypto.randomUUID(),
              email: "sample@example.invalid",
            }[n] ??
            "Demo");
      values[n] = v;
    }
    const result = await call(k, { values });
    if (k !== "AdminUser") ids[k] = result.id;
    const current = (await call(k)).rows.find((x) => x.id === result.id);
    await call(k, { id: result.id, token: current._hash, values });
  }
  await call("Enquiry", {
    id: enquiry.id,
    token: (await call("Enquiry")).rows[0]._hash,
    values: { status: "CONTACTED", assignedToId: admin.id },
  });
  assert.equal(await db.enquiryStatusHistory.count(), 1);
  const cert = {
    type: "INTRODUCTION",
    sectionKey: "certification-test",
    heading: "Test only",
    kicker: "Example",
    status: "PUBLISHED",
  };
  await call(
    "AboutSection",
    { values: { ...cert, coverMediaId: media.id } },
    400,
  );
  const record = await call("AboutSection", { values: cert });
  await call(
    "AboutSectionItem",
    { values: { sectionId: record.id, itemKey: "scan", mediaId: media.id } },
    400,
  );
  const review = {
    customerName: "Verified test",
    quote: "Testing",
    rating: 5,
    status: "PUBLISHED",
  };
  await call("Testimonial", { values: review }, 400);
  await call("Testimonial", {
    values: {
      ...review,
      consentAt: new Date().toISOString(),
      reviewDate: "2026-01-01",
    },
  });
  const item = await call("Product", {
    tags: ["Best seller", "New arrival"],
    photos: [media.id],
    values: {
      name: "Demo",
      slug: "inline-product",
      categoryId: id,
      code: "DEMO-02",
    },
    specs: [{ label: "Height", value: "2", unit: "m" }],
  });
  assert.equal(
    await db.productSpecification.count({ where: { productId: item.id } }),
    2,
  );
  const again = (await call("Product")).rows.find((x) => x.id === item.id);
  assert.deepEqual(again._tags, ["Best seller", "New arrival"]);
  assert.equal(again._specs.length, 1);
  assert.equal(again._photos.length, 1);
  await call("Product", {
    id: item.id,
    values: {},
    token: again._hash,
    galleryHash: again._galleryHash,
    gallery: [],
  });
  const target = await call("Project", {
    values: {
      name: "Park",
      city: "Surat",
      state: "Gujarat",
      slug: "park-project",
    },
    photos: [media.id],
  });
  assert.equal(
    (await call("Project")).rows.find((x) => x.id === target.id)._photos.length,
    1,
  );
  const { report } = await import("../src/routes/admin/inbox.js");
  assert.equal((await report(db, 30)).total, 1);
  console.log("Product tags, linked galleries, unlink and reporting passed");
  console.log(
    "Certificate restrictions, testimonial consent and inline specifications passed",
  );

  console.log(
    "Linked resources, translations, admin records and enquiry changes passed",
  );
} finally {
  server.close();
  await db.$disconnect();
}
