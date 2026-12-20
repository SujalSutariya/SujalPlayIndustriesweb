import { base } from "./site";
let pending = false,
  last,
  key;
export async function submitWebsite(form, products = []) {
  if (pending) throw Error("Your enquiry is being submitted.");
  const payload = {
    customerName: form.name.trim(),
    phone: form.phone,
    email: form.email?.trim() || "",
    organization: form.organization || "",
    city: form.location.split(",")[0].trim(),
    installationLocation: form.location,
    projectType: form.projectType || "",
    enquiryType: products.length
      ? products.length === 1
        ? "single-product"
        : "multi-product"
      : {
          "New Project": "new-project",
          "After-Sales Support": "after-sales-support",
          "Installation Support": "installation-support",
          "Customized Equipment": "customized-equipment",
          Other: "other",
        }[form.enquiryType] || "general",
    requirements: [
      form.enquiryType,
      form.product && [form.product, form.code, form.quantity].join(" · "),
      form.project,
      form.requirements,
    ]
      .filter(Boolean)
      .join("\n"),
    items: products.map((x) => ({
      productId: x.id,
      quantity: Number(x.quantity),
    })),
    consent: true,
  };
  if (payload.city.length < 2)
    throw Error("Enter your city first in the installation location.");
  if (products.some((x) => !/^([a-f\d]{8}-[a-f\d-]{27})$/i.test(x.id)))
    throw Error(
      "Remove the older sample products and select published products again.",
    );
  const raw = JSON.stringify(payload);
  if (raw !== last) {
    key = crypto.randomUUID();
    last = raw;
  }
  pending = true;
  try {
    const r = await fetch(base + "/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, submissionId: key }),
      signal: AbortSignal.timeout(20000),
    });
    const j = await r.json();
    if (!r.ok || !j.success || !j.data?.enquiryNumber)
      throw Error(j.message || "Submission could not be confirmed.");
    return "Thank you for contacting Sujal Play Industries. Our team will review your request and contact you shortly. Your reference is " + j.data.enquiryNumber;
  } finally {
    pending = false;
  }
}
