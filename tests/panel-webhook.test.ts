import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { beforeEach, mock, test } from "node:test";
import * as route from "@/app/api/panel/[[...path]]/route";
import { cacheCalls } from "@/tests/fake-cache";

/**
 * The webhook itself (signature checks, replay window, forged bodies…) is tested in the
 * `@olkostudio/panel` package. This only checks that the site is wired to it correctly: the right
 * env var names, the right route export, and that a real message does revalidate this site's pages.
 * The panel client is built once at import time (see `tests/setup.mjs` for PANEL_URL/SITE/SECRET),
 * so a test cannot change those three and see an effect; it can still sign with a different key.
 */
const SECRET = "olko_the-key-of-this-site";
const MESSAGE = { contents: ["projects"], date: "2026-12-27T01:00:00.000Z", site: "elegance-paysage" };
const BODY = JSON.stringify(MESSAGE);

const sign = (body: string, secret = SECRET, time = Math.floor(Date.now() / 1000)) =>
  `t=${time},v1=${createHmac("sha256", secret).update(`${time}.${body}`).digest("hex")}`;

let panelIsDown = false;
const panel = mock.method(globalThis, "fetch", async () => {
  if (panelIsDown) throw new TypeError("fetch failed");
  return Response.json({ docs: [{ id: 1, title: "Haie", photos: [{ id: 1 }] }], hasNextPage: false });
});
mock.method(console, "error", () => {});

const send = (body: BodyInit, signature?: string | null) =>
  route.POST(
    new Request("https://site.test/api/panel", {
      method: "POST",
      body,
      headers: signature ? { "x-olko-signature": signature } : {},
      duplex: "half",
    } as RequestInit),
    { params: Promise.resolve({ path: undefined }) },
  );

beforeEach(() => {
  panelIsDown = false;
  panel.mock.resetCalls();
  cacheCalls.refreshed = [];
  cacheCalls.saved = [];
});

test("only POST exists", () => {
  assert.deepEqual(Object.keys(route), ["POST"]);
});

test("a correctly signed message refreshes this site's gallery", async () => {
  const response = await send(BODY, sign(BODY));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { refreshed: true });
  assert.deepEqual(cacheCalls.refreshed, ["panel-projects", "panel-projects-copy"]);
  assert.equal(panel.mock.callCount(), 1);
});

test("a wrong key is refused", async () => {
  const response = await send(BODY, sign(BODY, "olko_another-key"));
  assert.equal(response.status, 401);
  assert.deepEqual(cacheCalls.refreshed, []);
});

test("if the panel is down, the pages are kept and the panel is asked to try again", async () => {
  panelIsDown = true;
  const response = await send(BODY, sign(BODY));
  assert.equal(response.status, 503);
  assert.deepEqual(cacheCalls.refreshed, []);
});

test("a content this site does not show costs no refresh", async () => {
  const body = JSON.stringify({ ...MESSAGE, contents: ["products"] });
  const response = await send(body, sign(body));
  assert.deepEqual(await response.json(), { refreshed: false });
  assert.equal(panel.mock.callCount(), 0);
});
