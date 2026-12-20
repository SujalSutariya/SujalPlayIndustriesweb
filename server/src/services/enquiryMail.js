import nodemailer from "nodemailer";
import { z } from "zod";
const mailbox = "sujalplayind@gmail.com";
const valid = (v) =>
  typeof v === "string" && z.string().email().safeParse(v).success;
export function letters(input, result, env = process.env) {
  if (result.duplicate || !result.enquiryNumber) return [];
  const ref = result.enquiryNumber;
  const support = env.SPI_BUSINESS_EMAIL || mailbox;
  if (!valid(support)) throw Error("Invalid business email");
  const dashboard = new URL(
    "/dashboard",
    env.ADMIN_URL || "http://localhost:5174",
  );
  const from = {
    name: "Sujal Play Industries",
    address: env.SPI_SMTP_FROM || support,
  };
  if (!valid(from.address)) throw Error("Check SPI_SMTP_FROM");
  const admin = {
    from,
    to: support,
    subject: "New website enquiry • " + ref,
    text: [
      "Sujal Play Industries",
      "New enquiry " + ref,
      "",
      input.customerName,
      input.organization,
      input.phone,
      input.email,
      input.installationLocation || input.city,
      "Type: " + result.enquiryType,
      "Product lines: " + result.productCount,
      "Total quantity: " + result.totalQuantity,
      "",
      "Open the secure dashboard to view the full enquiry.",
      dashboard.href,
      "",
      "Website submission. Verify the sender before replying.",
    ]
      .filter((x) => x != null)
      .join("\n"),
  };
  if (valid(input.email)) admin.replyTo = input.email;
  const messages = [admin];
  if (valid(input.email) && input.email.toLowerCase() !== support.toLowerCase())
    messages.push({
      from,
      to: input.email,
      replyTo: support,
      subject: "We received your enquiry • " + ref,
      text: [
        "Thank you for contacting Sujal Play Industries.",
        "",
        "We have received your enquiry. Your reference number is " + ref + ".",
        "Our team will review your request and contact you shortly.",
        "Please include this reference if you reply to us.",
        "",
        "If you did not submit an enquiry, you can ignore this message.",
        "",
        "Sujal Play Industries",
        "Bharuch, Gujarat",
        support,
      ].join("\n"),
    });
  return messages;
}
export async function deliver(input, result, env = process.env, transport) {
  if (result.duplicate || env.SPI_MAIL_ENABLED !== "true") return [];
  const messages = letters(input, result, env);
  if (!transport) {
    const port = Number(env.SPI_SMTP_PORT || 465);
    if (
      !env.SPI_SMTP_USER ||
      !env.SPI_SMTP_PASSWORD ||
      ![465, 587].includes(port)
    )
      throw Error("Missing SMTP settings");
    transport = nodemailer.createTransport({
      host: env.SPI_SMTP_HOST || "smtp.gmail.com",
      port,
      secure: port === 465,
      requireTLS: true,
      connectionTimeout: 10000,
      socketTimeout: 20000,
      auth: { user: env.SPI_SMTP_USER, pass: env.SPI_SMTP_PASSWORD },
      disableFileAccess: true,
      disableUrlAccess: true,
    });
  }
  const attempts = await Promise.allSettled(
    messages.map((m) => transport.sendMail(m)),
  );
  attempts.forEach((r, i) => {
    if (r.status === "rejected" || r.value.rejected?.length)
      console.error(
        "Enquiry mail failed",
        result.enquiryNumber,
        i ? "receipt" : "business",
        r.reason?.code || "delivery",
      );
  });
  return attempts;
}
