import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const from = process.env.EMAIL_FROM || "Authentication Starter <onboarding@resend.dev>";

export async function sendAuthEmail({ to, subject, url, heading }: { to: string; subject: string; url: string; heading: string }) {
  if (!resend) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[DEV EMAIL] ${subject} -> ${to}\n${url}`);
      return;
    }
    throw new Error("RESEND_API_KEY is required to send authentication emails in production.");
  }
  const { error } = await resend.emails.send({
    from, to, subject,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:40px auto;padding:32px;border:1px solid #e5e7eb;border-radius:16px"><h2>${heading}</h2><p>Use the secure link below to continue. If you did not request this, you can safely ignore this email.</p><p><a href="${url}" style="display:inline-block;background:#4f46e5;color:white;text-decoration:none;padding:13px 20px;border-radius:9px">Continue</a></p><p style="color:#6b7280;font-size:12px">This link is time-limited and can only be used for this request.</p></div>`
  });
  if (error) throw new Error(error.message);
}
