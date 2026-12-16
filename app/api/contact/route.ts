import { NextResponse } from "next/server";
import { buildContactEmailHtml, buildContactEmailText, EMAIL_LOGO_CID } from "@/lib/contact-email-template";
import { contactFormSchema, PHOTO_LIMITS } from "@/lib/contact-schema";
import { sendGmailMessage } from "@/lib/gmail";
import { contactInfo } from "@/lib/site-data";

async function fetchLogoInlineImage(origin: string) {
  try {
    const response = await fetch(`${origin}/brand/email-logo.png`);
    if (!response.ok) return undefined;
    return {
      cid: EMAIL_LOGO_CID,
      filename: "elegance-paysage-logo.png",
      content: Buffer.from(await response.arrayBuffer()),
      contentType: "image/png",
    };
  } catch (error) {
    console.error("Contact form: failed to fetch email logo", error);
    return undefined;
  }
}

const { SMTP_USER, GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN, CONTACT_TO } = process.env;

export async function POST(request: Request) {
  if (!SMTP_USER || !GMAIL_CLIENT_ID || !GMAIL_CLIENT_SECRET || !GMAIL_REFRESH_TOKEN) {
    console.error("Contact form: Gmail OAuth2 env vars are not configured.");
    return NextResponse.json({ error: "Service d'envoi indisponible." }, { status: 500 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  if ((formData.get("website") as string | null)?.trim()) {
    return NextResponse.json({ ok: true });
  }

  const parsed = contactFormSchema.safeParse({
    nom: formData.get("nom"),
    email: formData.get("email"),
    telCountry: formData.get("telCountry"),
    tel: formData.get("tel") ?? "",
    service: formData.get("service"),
    msg: formData.get("msg") ?? "",
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Formulaire invalide." }, { status: 422 });
  }

  const { nom, email, telCountry, tel, service, msg } = parsed.data;

  const photos = formData.getAll("photos").filter((p): p is File => p instanceof File);
  if (photos.length > PHOTO_LIMITS.maxCount) {
    return NextResponse.json({ error: "Trop de photos jointes." }, { status: 422 });
  }
  const attachments = [];
  for (const photo of photos) {
    if (photo.size === 0) continue;
    if (!PHOTO_LIMITS.acceptedTypes.includes(photo.type as (typeof PHOTO_LIMITS.acceptedTypes)[number])) {
      return NextResponse.json({ error: "Format de photo non accepté." }, { status: 422 });
    }
    if (photo.size > PHOTO_LIMITS.maxSize) {
      return NextResponse.json({ error: "Une photo dépasse 5 Mo." }, { status: 422 });
    }
    attachments.push({
      filename: photo.name || "photo",
      content: Buffer.from(await photo.arrayBuffer()),
      contentType: photo.type,
    });
  }

  const phone = tel ? `${telCountry} ${tel}` : "Non renseigné";
  const phoneHref = tel ? `tel:${telCountry}${tel}` : undefined;
  const message = msg?.trim() ? msg.trim() : "Aucun message.";
  const logo = await fetchLogoInlineImage(new URL(request.url).origin);

  try {
    await sendGmailMessage(
      {
        user: SMTP_USER,
        clientId: GMAIL_CLIENT_ID,
        clientSecret: GMAIL_CLIENT_SECRET,
        refreshToken: GMAIL_REFRESH_TOKEN,
      },
      {
        from: `Site Élégance Paysage <${SMTP_USER}>`,
        to: CONTACT_TO || contactInfo.email,
        replyTo: `${nom} <${email}>`,
        subject: `Nouvelle demande — ${service} — ${nom}`,
        text: buildContactEmailText({ nom, email, phone, service, message, attachmentsCount: attachments.length }),
        html: buildContactEmailHtml({ nom, email, phone, phoneHref, service, message, attachmentsCount: attachments.length }),
        attachments,
        inlineImages: logo ? [logo] : undefined,
      },
    );
  } catch (error) {
    console.error("Contact form: sendMail failed", error);
    return NextResponse.json({ error: "L'envoi a échoué. Réessayez plus tard." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
