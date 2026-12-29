import { registerHooks } from "node:module";

/** Runs the site's TypeScript directly in Node: resolves "@/" and replaces Next's cache with a fake one. */
const root = new URL("../", import.meta.url);

// `lib/panel.ts` builds the panel client once, at import time: these must exist before any test
// file (and the modules it imports) first loads it. A test can still sign with a different key to
// check that a wrong one is refused, without having to change these.
process.env.PANEL_URL ??= "https://panel.test";
process.env.PANEL_SITE ??= "elegance-paysage";
process.env.PANEL_SECRET ??= "olko_the-key-of-this-site";

registerHooks({
  resolve(specifier, context, nextResolve) {
    // "next/cache.js": imported with this exact specifier by the panel package.
    if (specifier === "next/cache" || specifier === "next/cache.js") {
      return nextResolve(new URL("tests/fake-cache.ts", root).href, context);
    }
    if (specifier === "next/server") return nextResolve("next/server.js", context);
    if (specifier.startsWith("@/")) return nextResolve(new URL(`${specifier.slice(2)}.ts`, root).href, context);
    return nextResolve(specifier, context);
  },
});
