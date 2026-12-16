export const EMAIL_LOGO_CID = "elegance-paysage-logo";

type ContactEmailParams = {
  nom: string;
  email: string;
  phone: string;
  phoneHref?: string;
  service: string;
  message: string;
  attachmentsCount: number;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function row(label: string, value: string, isLast = false) {
  return `
    <tr>
      <td style="padding:10px 0;${isLast ? "" : "border-bottom:1px solid #e7e1d7;"}width:120px;font-size:13px;color:#6c5d4f;font-weight:600;vertical-align:top;">${label}</td>
      <td style="padding:10px 0;${isLast ? "" : "border-bottom:1px solid #e7e1d7;"}font-size:14px;color:#242019;vertical-align:top;">${value}</td>
    </tr>`;
}

export function buildContactEmailText({ nom, email, phone, service, message, attachmentsCount }: ContactEmailParams) {
  return [
    `Nom      : ${nom}`,
    `Email    : ${email}`,
    `Téléphone: ${phone}`,
    `Demande  : ${service}`,
    "",
    "Message :",
    message,
    "",
    attachmentsCount ? `${attachmentsCount} photo(s) jointe(s).` : "Aucune photo jointe.",
  ].join("\n");
}

export function buildContactEmailHtml({ nom, email, phone, phoneHref, service, message, attachmentsCount }: ContactEmailParams) {
  const attachmentsLabel = attachmentsCount
    ? `📎 ${attachmentsCount} photo${attachmentsCount > 1 ? "s" : ""} jointe${attachmentsCount > 1 ? "s" : ""}`
    : "Aucune photo jointe";
  const phoneValue = phoneHref
    ? `<a href="${escapeHtml(phoneHref)}" style="color:#242019;text-decoration:underline;">${escapeHtml(phone)}</a>`
    : escapeHtml(phone);

  return `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1ecdd;padding:32px 16px;">
  <tr>
    <td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#faf8f2;border-radius:16px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;">
        <tr>
          <td align="center" style="background:#17140f;padding:30px 32px;">
            <img src="cid:${EMAIL_LOGO_CID}" width="170" height="54" alt="Élégance Paysage — Robillard &amp; Prévost" style="display:block;border:0;width:170px;height:54px;">
          </td>
        </tr>
        <tr><td style="height:4px;background:#a0a794;line-height:0;font-size:0;">&nbsp;</td></tr>
        <tr>
          <td style="padding:24px 32px 4px;">
            <p style="margin:0 0 18px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#6c5d4f;font-weight:700;">Nouvelle demande de contact</p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              ${row("Nom", escapeHtml(nom))}
              ${row("Email", `<a href="mailto:${escapeHtml(email)}" style="color:#242019;text-decoration:underline;">${escapeHtml(email)}</a>`)}
              ${row("Téléphone", phoneValue)}
              ${row("Demande", escapeHtml(service), true)}
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 32px 0;">
            <p style="margin:0 0 8px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#6c5d4f;font-weight:600;">Message</p>
            <div style="background:#f1ecdd;border-left:3px solid #a0a794;border-radius:6px;padding:14px 16px;font-size:14px;line-height:1.55;color:#242019;white-space:pre-wrap;">${escapeHtml(message)}</div>
          </td>
        </tr>
        <tr>
          <td style="padding:18px 32px 28px;">
            <p style="margin:0;font-size:13px;color:#6c5d4f;">${attachmentsLabel}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:14px 32px;background:#f1ecdd;border-top:1px solid #e7e1d7;">
            <p style="margin:0;font-size:12px;color:#bab3a6;">Envoyé depuis le formulaire de contact — elegancepaysage62.com</p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>`;
}
