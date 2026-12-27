import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { REALISATIONS_CACHE_TAG, saveBackupCopy } from "@/lib/panel/fetch";
import { isValidSignature, SIGNATURE_HEADER } from "@/lib/panel/signature";

const MAX_BODY_BYTES = 10_000;
/** What this site displays: a change to anything else costs no refresh. */
const DISPLAYED_CONTENTS = ["realisations", "media", "modules"];

type PanelMessage = { contenus?: unknown; site?: unknown };

function parseMessage(body: string): PanelMessage | null {
  try {
    return JSON.parse(body) as PanelMessage | null;
  } catch {
    return null;
  }
}

/** Stops at the limit: a huge message is neither kept in memory nor signed. */
async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return "";

  const chunks: Uint8Array[] = [];
  let size = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_BODY_BYTES) {
        void reader.cancel().catch(() => {});
        return null;
      }
      chunks.push(value);
    }
  } catch {
    return null;
  }
  return Buffer.concat(chunks).toString("utf8");
}

/** Called by the panel each time something visible changes. */
export async function POST(request: Request) {
  const site = process.env.PANEL_SITE;
  const secret = process.env.PANEL_WEBHOOK_SECRET?.trim();
  if (!site || !secret) console.error("PANEL_SITE and PANEL_WEBHOOK_SECRET must be set.");

  // One same answer for every refusal: it must not help to forge a message.
  const body = await readBody(request);
  if (!site || !secret || body === null || !isValidSignature(body, request.headers.get(SIGNATURE_HEADER), secret)) {
    return NextResponse.json({ message: "Invalid signature." }, { status: 401 });
  }

  const message = parseMessage(body);
  if (message?.site !== site || !Array.isArray(message.contenus)) {
    return NextResponse.json({ message: "Unexpected message." }, { status: 400 });
  }

  if (!message.contenus.some((content) => DISPLAYED_CONTENTS.includes(content))) {
    return NextResponse.json({ revalidated: false });
  }

  try {
    await saveBackupCopy();
  } catch (error) {
    console.error("The panel could not be read, the current pages are kept.", error);
    // The panel sends its message again later.
    return NextResponse.json({ message: "The panel is unreachable." }, { status: 503 });
  }

  revalidateTag(REALISATIONS_CACHE_TAG, { expire: 0 });
  return NextResponse.json({ revalidated: true });
}
