import { createHmac, timingSafeEqual } from "node:crypto";

export const SIGNATURE_HEADER = "x-olko-signature";

const MAX_AGE_SECONDS = 5 * 60;
/** The two servers' clocks may differ a little. */
const MAX_ADVANCE_SECONDS = 60;
const SIGNATURE_PATTERN = /^t=(\d{1,12}),v1=([0-9a-f]{64})$/;

/** Checks that the message comes from the panel, unmodified, and is not an old one sent again. */
export function isValidSignature(body: string, header: string | null, secret: string, now = Date.now()) {
  const match = header?.match(SIGNATURE_PATTERN);
  if (!match) return false;

  const [, timestamp, signature] = match;
  const age = now / 1000 - Number(timestamp);
  if (age > MAX_AGE_SECONDS || age < -MAX_ADVANCE_SECONDS) return false;

  const expected = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}
