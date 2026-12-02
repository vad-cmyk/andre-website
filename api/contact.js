// Vercel Serverless Function (zero-config: any file in /api becomes an
// endpoint, no framework/build step required). Handles POST /api/contact
// from the site's contact form (inline on location pages + the popup).
//
// REQUIRED SETUP BEFORE THIS GOES LIVE:
//   1. Add RESEND_API_KEY as an environment variable in the Vercel project
//      (Project -> Settings -> Environment Variables). Get a key at
//      https://resend.com/api-keys — never commit it to the repo.
//   2. Verify a sending domain in Resend (https://resend.com/domains) and
//      update SEND_FROM below to use it, e.g.
//      "Vision Decorators <office@vision-decorators.com>". Until a domain
//      is verified, Resend's shared onboarding@resend.dev sender is used
//      as a placeholder — it works for testing but has deliverability/
//      sending limits and isn't meant for real production traffic.

const { Resend } = require("resend");

const SEND_FROM = "Vision Decorators <onboarding@resend.dev>"; // TODO(client): replace once your domain is verified in Resend
const SEND_TO = "office@vision-decorators.com";

const REGION_LABELS = { uk: "UK", portugal: "Portugal", usa: "USA" };
const SERVICE_LABELS = {
  door: "Door Painting",
  limewash: "Lime Wash Painting",
  general: "General Painting",
  notsure: "Not sure yet",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const { name, email, phone, region, service, message } = body;

  if (!name || !String(name).trim()) return res.status(400).json({ error: "Name is required." });
  if (!email || !EMAIL_RE.test(String(email).trim())) return res.status(400).json({ error: "A valid email is required." });
  if (!message || !String(message).trim()) return res.status(400).json({ error: "A message is required." });

  const regionLabel = REGION_LABELS[region] || "Unspecified";
  const serviceLabel = SERVICE_LABELS[service] || "Not specified";

  if (!process.env.RESEND_API_KEY) {
    console.error("RESEND_API_KEY is not set — see setup notes at the top of api/contact.js");
    return res.status(500).json({ error: "Email sending isn't configured yet. Please try again later." });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  const textBody = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone ? phone : "(not provided)"}`,
    `Region: ${regionLabel}`,
    `Service: ${serviceLabel}`,
    "",
    "Message:",
    message,
  ].join("\n");

  const htmlBody = `
    <p><strong>Name:</strong> ${escapeHtml(name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(email)}</p>
    <p><strong>Phone:</strong> ${phone ? escapeHtml(phone) : "(not provided)"}</p>
    <p><strong>Region:</strong> ${escapeHtml(regionLabel)}</p>
    <p><strong>Service:</strong> ${escapeHtml(serviceLabel)}</p>
    <p><strong>Message:</strong></p>
    <p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>
  `;

  try {
    const result = await resend.emails.send({
      from: SEND_FROM,
      to: SEND_TO,
      replyTo: email,
      subject: `New enquiry — ${regionLabel}`,
      text: textBody,
      html: htmlBody,
    });

    if (result.error) {
      console.error("Resend error:", result.error);
      return res.status(502).json({ error: "Could not send your message. Please try again." });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Contact form send failed:", err);
    return res.status(502).json({ error: "Could not send your message. Please try again." });
  }
};
