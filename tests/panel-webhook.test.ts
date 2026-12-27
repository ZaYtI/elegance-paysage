import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { beforeEach, mock, test } from "node:test";
import * as route from "@/app/api/panel/route";
import { isValidSignature } from "@/lib/panel/signature";
import { cacheCalls } from "@/tests/fake-cache";

const SECRET = "olko_the-key-of-this-site";
const OLD_SECRET = "olko_the-previous-key";
const OTHER_SECRET = "olko_the-key-of-another-client";
const MESSAGE = { contenus: ["realisations"], date: "2026-12-27T01:00:00.000Z", site: "elegance-paysage" };
const BODY = JSON.stringify(MESSAGE);

const seconds = (shift = 0) => Math.floor(Date.now() / 1000) + shift;
const hmac = (body: string, secret: string, time: number | string) =>
  createHmac("sha256", secret).update(`${time}.${body}`).digest("hex");
const sign = (body: string, secret = SECRET, time = seconds()) => `t=${time},v1=${hmac(body, secret, time)}`;

let panelIsDown = false;
const panel = mock.method(globalThis, "fetch", async () => {
  if (panelIsDown) throw new TypeError("fetch failed");
  return Response.json({ docs: [{ id: 1, titre: "Haie", photos: [{ id: 1 }] }], hasNextPage: false });
});
const logs = mock.method(console, "error", () => {});

const send = (body: BodyInit, signature?: string | null) =>
  route.POST(
    new Request("https://site.test/api/panel", {
      method: "POST",
      body,
      headers: signature ? { "x-olko-signature": signature } : {},
      duplex: "half",
    } as RequestInit),
  );

async function assertRefused(response: Response, name: string) {
  assert.equal(response.status, 401, name);
  // Always the same words: the sender never learns what is wrong.
  assert.deepEqual(await response.json(), { message: "Invalid signature." }, name);
  assert.equal(panel.mock.callCount(), 0, `${name}: the panel must not be called`);
  assert.deepEqual(cacheCalls, { refreshed: [], saved: [] }, name);
}

beforeEach(() => {
  process.env.PANEL_URL = "https://panel.test";
  process.env.PANEL_SITE = "elegance-paysage";
  process.env.PANEL_WEBHOOK_SECRET = SECRET;
  panelIsDown = false;
  panel.mock.resetCalls();
  logs.mock.resetCalls();
  cacheCalls.refreshed = [];
  cacheCalls.saved = [];
});

test("a correctly signed message refreshes the pages once", async () => {
  const response = await send(BODY, sign(BODY));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { revalidated: true });
  assert.deepEqual(cacheCalls.refreshed, ["panel-realisations"]);
  assert.equal(cacheCalls.saved.length, 1);
  assert.equal(panel.mock.callCount(), 1);
});

test("the panel and the site sign the same way", () => {
  // The same example is in the panel's tests: both must keep agreeing.
  const signature = "t=1800000000,v1=6f0ab52a3c9c711677631bb1da7a878030bc7b679604be5022d320ac9f601c0d";
  assert.equal(isValidSignature('{"site":"exemple"}', signature, "olko_exemple", 1_800_000_000_000), true);
});

test("forged, altered or malformed signatures are refused", async () => {
  const time = seconds();
  const valid = hmac(BODY, SECRET, time);
  const cases: Record<string, string | null> = {
    missing: null,
    "random text": "hello",
    "wrong value": `t=${time},v1=${"0".repeat(64)}`,
    "one character changed": `t=${time},v1=${valid.slice(0, -1)}${valid.endsWith("0") ? "1" : "0"}`,
    "too short": `t=${time},v1=${valid.slice(0, 62)}`,
    "too long": `t=${time},v1=${valid}00`,
    "not hexadecimal": `t=${time},v1=${"z".repeat(64)}`,
    "in capitals": `t=${time},v1=${valid.toUpperCase()}`,
    "without its date": `v1=${valid}`,
    "without its value": `t=${time},v1=`,
    "date changed": `t=${time + 1},v1=${valid}`,
    "date not a number": `t=NaN,v1=${valid}`,
    "negative date": `t=-${time},v1=${valid}`,
    "sent twice in the header": `t=${time},v1=${"0".repeat(64)}, t=${time},v1=${valid}`,
    "extra fields": `t=${time},v1=${valid},v0=x`,
    "key of another client": sign(BODY, OTHER_SECRET),
    "previous key": sign(BODY, OLD_SECRET),
    "empty key": sign(BODY, ""),
    "body signed without the date": `t=${time},v1=${createHmac("sha256", SECRET).update(BODY).digest("hex")}`,
  };
  for (const [name, signature] of Object.entries(cases)) await assertRefused(await send(BODY, signature), name);
});

test("a body changed after signing is refused", async () => {
  const signature = sign(BODY);
  for (const body of [`${BODY} `, BODY.replace("realisations", "media"), "", BODY.replace("paysage", "autre")]) {
    await assertRefused(await send(body, signature), body);
  }
});

test("too old or dated in the future is refused, even with the right key", async () => {
  for (const shift of [-301, -3600, 65, 299, 86_400]) {
    await assertRefused(await send(BODY, sign(BODY, SECRET, seconds(shift))), `${shift} s`);
  }
  for (const shift of [-290, 50]) {
    assert.equal((await send(BODY, sign(BODY, SECRET, seconds(shift)))).status, 200, `${shift} s`);
  }
});

test("without a key, everything is refused", async () => {
  for (const secret of [undefined, "", "  "]) {
    if (secret === undefined) delete process.env.PANEL_WEBHOOK_SECRET;
    else process.env.PANEL_WEBHOOK_SECRET = secret;
    for (const used of ["", "  ", "undefined", SECRET]) {
      await assertRefused(await send(BODY, sign(BODY, used)), `${secret} / ${used}`);
    }
  }
  process.env.PANEL_WEBHOOK_SECRET = SECRET;
  delete process.env.PANEL_SITE;
  await assertRefused(await send(BODY, sign(BODY)), "no site");
});

test("a space or line break pasted with the key is ignored", async () => {
  process.env.PANEL_WEBHOOK_SECRET = ` ${SECRET}\n`;
  assert.equal((await send(BODY, sign(BODY))).status, 200);
});

test("a huge body is refused without being read to the end", async () => {
  const big = JSON.stringify({ ...MESSAGE, filler: "x".repeat(20_000) });
  await assertRefused(await send(big, sign(big)), "20 KB");

  let chunks = 0;
  const endless = new ReadableStream({
    pull(controller) {
      chunks += 1;
      controller.enqueue(new Uint8Array(1000));
    },
  });
  await assertRefused(await send(endless, sign(BODY)), "endless");
  assert.ok(chunks < 20, `${chunks} KB read`);
});

test("signed but unusable messages change nothing", async () => {
  const bodies = [
    "",
    "not json",
    "null",
    "[]",
    "{}",
    JSON.stringify({ ...MESSAGE, site: "another-client" }),
    JSON.stringify({ ...MESSAGE, site: ["elegance-paysage"] }),
    JSON.stringify({ ...MESSAGE, contenus: "realisations" }),
  ];
  for (const body of bodies) {
    const response = await send(body, sign(body));
    assert.equal(response.status, 400, body);
    assert.deepEqual(await response.json(), { message: "Unexpected message." });
  }
  assert.equal(panel.mock.callCount(), 0);
  assert.deepEqual(cacheCalls.refreshed, []);
});

test("a content this site does not show costs no refresh", async () => {
  const body = JSON.stringify({ ...MESSAGE, contenus: ["produits", "__proto__"] });
  assert.deepEqual(await (await send(body, sign(body))).json(), { revalidated: false });
  assert.equal(panel.mock.callCount(), 0);
});

test("if the panel is down, the pages are kept and the panel is asked to try again", async () => {
  panelIsDown = true;
  assert.equal((await send(BODY, sign(BODY))).status, 503);
  assert.deepEqual(cacheCalls, { refreshed: [], saved: [] });
});

test("replaying a valid message only reads the panel again", async () => {
  // Possible for 5 minutes. The message holds no content: an old one cannot bring anything back.
  const signature = sign(BODY);
  for (let i = 0; i < 3; i += 1) assert.equal((await send(BODY, signature)).status, 200);
  assert.deepEqual(new Set(cacheCalls.refreshed), new Set(["panel-realisations"]));
  assert.equal(panel.mock.callCount(), 3);
});

test("only POST exists, and the key never appears in an answer or a log", async () => {
  assert.deepEqual(Object.keys(route), ["POST"]);
  panelIsDown = true;
  const answers = [await send(BODY, sign(BODY)), await send(BODY, "x"), await send("{}", sign("{}"))];
  const texts = await Promise.all(answers.map((answer) => answer.text()));
  const logged = logs.mock.calls.flatMap(({ arguments: values }) => values.map(String));
  assert.ok(logged.length > 0);
  assert.ok(![...texts, ...logged].join().includes(SECRET));
});
