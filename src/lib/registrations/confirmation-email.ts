import "server-only";

import nodemailer, { type Transporter } from "nodemailer";
import { darENijaat } from "@/content/dar-e-nijaat";
import { eventWhen } from "@/content/events";
import { env } from "@/env";
import { familyMembers } from "@/lib/registrations/registration";
import { noteEmailed, type Registration } from "@/lib/registrations/store";
import { absoluteUrl } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

// The confirmation email for an event registration (29 Dec 2026, project head): sent to the family
// when they gave an email, with their ticket's details, so they have them even without the
// downloaded ticket. It goes out the same way as the contact forms' emails (src/lib/send-enquiry.ts):
// the server's own sendmail program, or a mailbox over SMTP when SMTP_HOST, SMTP_USER, and
// SMTP_PASSWORD are set. A failed email never affects the registration: it is logged, and the
// lead's page in the dashboard says "Not sent".

const { event, path, share } = darENijaat;

let transporter: Transporter | undefined;
function mailer() {
  const { SMTP_HOST: host, SMTP_PORT: port, SMTP_USER: user, SMTP_PASSWORD: pass } = env;
  const smtp = Boolean(host && user && pass);
  transporter ??= smtp
    ? nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } })
    : nodemailer.createTransport({ sendmail: true, newline: "unix", path: env.SENDMAIL_PATH });
  return { transport: transporter, from: smtp && user ? user : siteConfig.email };
}

const escape = (text: string) => text.replace(/[&<>"']/g, (sign) => `&#${sign.charCodeAt(0)};`);

/** The name or city as given, or "" when it looks like a link: anyone can type anyone's address
 *  in the form, so the email must not carry a stranger's advert. */
const noLinks = (text: string) => (/[:/\\@]|www\.|\.[a-z]{2,}(\s|$)/i.test(text) ? "" : text);

/** The email's subject, plain text, and HTML (tables and inline styles, as email apps need). */
export function confirmationEmail({ ref, name: given, phone, people, city: from }: Pick<Registration, "ref" | "name" | "phone" | "people" | "city">) {
  const when = eventWhen(event);
  const name = noLinks(given);
  const city = noLinks(from);
  const venue = `${event.venue.name}, ${event.venue.address}`;
  const contact = event.phones[0];
  const rows: [string, string][] = [
    ...(name ? [["Name", name] as [string, string]] : []),
    ["Phone", phone],
    ...(city ? [["City", city] as [string, string]] : []),
    ["Date", when.date],
    ["Time", when.time],
    ["Venue", venue],
  ];

  const text = [
    name ? `Hi ${name},` : "Hi,",
    "",
    "Your family is registered for the Dar-e-Nijaat Grand Finale. Entry is free.",
    "",
    `Registration number: ${ref}`,
    `Admits: ${familyMembers(people)}`,
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    "Show your ticket or this email at the entrance.",
    `Directions: ${event.venue.mapUrl}`,
    `Event page: ${absoluteUrl(path)}`,
    `Questions? WhatsApp or call ${contact}.`,
    "",
    `Presented by ${event.organizer}. ${event.partner}.`,
  ].join("\n");

  const font = "font-family:Arial,Helvetica,sans-serif;";
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Your family ticket</title></head>
<body style="margin:0;padding:0;background:#f6efeb;">
<div style="display:none;max-height:0;overflow:hidden;">Registration number ${ref}. ${escape(when.date)}, ${when.time}, ${escape(venue)}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6efeb;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:18px;overflow:hidden;">
<tr><td><a href="${absoluteUrl(path)}"><img src="${absoluteUrl(share.src.src)}" width="600" alt="Dar-e-Nijaat: The Grand Finale at Abdullah Mall" style="display:block;width:100%;height:auto;border:0;"></a></td></tr>
<tr><td style="padding:28px 28px 8px;${font}color:#151936;">
<h1 style="margin:0;font-size:24px;line-height:1.3;">Your family ticket is confirmed</h1>
<p style="margin:12px 0 0;font-size:16px;line-height:1.6;">${name ? `Hi ${escape(name)}, your` : "Your"} family is registered for the Dar-e-Nijaat Grand Finale. Entry is free. Show your ticket or this email at the entrance.</p>
</td></tr>
<tr><td style="padding:20px 28px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#3a0508;border-radius:14px;">
<tr><td style="padding:22px 24px;background:#f3cb78;border-radius:14px 14px 0 0;${font}color:#3a0508;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td style="${font}color:#3a0508;font-size:13px;">Registration number<br><strong style="font-size:26px;line-height:1.4;white-space:nowrap;">${ref}</strong></td>
<td align="right" style="${font}color:#3a0508;font-size:13px;">Family members<br><strong style="font-size:26px;line-height:1.4;">${people}</strong></td>
</tr></table></td></tr>
<tr><td style="padding:12px 24px 18px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${rows.map(([label, value]) => `<tr><td width="70" valign="top" style="padding:8px 0;${font}font-size:14px;color:#f3cb78;">${label}</td><td style="padding:8px 0;${font}font-size:16px;font-weight:bold;color:#ffffff;">${escape(value)}</td></tr>`).join("\n")}
</table></td></tr></table>
</td></tr>
<tr><td align="center" style="padding:4px 28px 8px;"><a href="${escape(event.venue.mapUrl)}" style="display:inline-block;padding:14px 30px;border-radius:99px;background:#c91d4c;${font}font-size:16px;font-weight:bold;color:#ffffff;text-decoration:none;">Get directions</a></td></tr>
<tr><td style="padding:16px 28px 28px;${font}font-size:15px;line-height:1.6;color:#151936;">Questions? WhatsApp or call <a href="https://wa.me/${event.whatsapp}" style="color:#c91d4c;font-weight:bold;">${contact}</a>.</td></tr>
<tr><td style="padding:18px 28px;background:#151936;${font}font-size:13px;line-height:1.6;color:#d9d6de;">Presented by ${event.organizer}. ${event.partner}.<br>You got this email because this address was given on the event's registration form.</td></tr>
</table></td></tr></table></body></html>`;

  return { subject: `Your family ticket ${ref}: Dar-e-Nijaat Grand Finale`, text, html };
}

/** Emails the family their confirmation, and notes that it was sent. Never throws. */
export async function sendConfirmation(registration: Registration) {
  if (!registration.email) return;
  try {
    const { transport, from } = mailer();
    await transport.sendMail({
      from: { name: siteConfig.name, address: from },
      replyTo: siteConfig.email,
      to: registration.email,
      ...confirmationEmail(registration),
    });
    await noteEmailed(registration.ref);
  } catch (error) {
    console.error(`Event registration ${registration.ref}: confirmation email not sent.`, error);
  }
}
