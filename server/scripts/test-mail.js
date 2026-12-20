import { deliver } from "../src/services/enquiryMail.js";
import assert from "node:assert/strict";
import { createServer } from "node:net";
import nodemailer from "nodemailer";
const box = [];
const server = createServer((socket) => {
  let buf = "",
    data = false,
    lines = [];
  const reply = (s) => socket.write(s + "\r\n");
  reply("220 localhost");
  socket.on("data", (chunk) => {
    buf += chunk.toString();
    while (buf.includes("\r\n")) {
      const i = buf.indexOf("\r\n"),
        line = buf.slice(0, i);
      buf = buf.slice(i + 2);
      if (data) {
        if (line === ".") {
          box.push(lines.join("\n"));
          data = false;
          lines = [];
          reply("250 queued");
        } else lines.push(line);
        continue;
      }
      if (/^DATA/.test(line)) {
        data = true;
        reply("354 go");
      } else if (/^QUIT/.test(line)) socket.end("221 bye\r\n");
      else reply("250 OK");
    }
  });
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
try {
  const test = nodemailer.createTransport({
    host: "127.0.0.1",
    port: server.address().port,
    secure: false,
    ignoreTLS: true,
  });
  const env = {
    SPI_MAIL_ENABLED: "true",
    SPI_BUSINESS_EMAIL: "office@example.invalid",
  };
  const input = {
    email: "buyer@example.invalid",
    customerName: "Test",
    phone: "9876543210",
  };
  const result = {
    enquiryNumber: "SPI-12345",
    productCount: 1,
    totalQuantity: 2,
    enquiryType: "single-product",
  };
  await deliver(input, result, env, test);
  assert.equal(box.length, 2);
  const customer = box.find((x) => x.includes("\nTo: buyer@example.invalid"));
  assert(
    customer.includes("SPI-12345") &&
      !customer.includes("9876543210") &&
      !customer.includes("/dashboard"),
  );
  await deliver(input, { ...result, duplicate: true }, env, test);
  assert.equal(box.length, 2);
  await deliver({ ...input, email: null }, result, env, test);
  assert.equal(box.length, 3);
  console.log("Local SMTP passed: business, receipt, no duplicate, no email");
} finally {
  server.close();
}
