import { registerHooks } from "node:module";

/** Runs the site's TypeScript directly in Node: resolves "@/" and replaces Next's cache with a fake one. */
const root = new URL("../", import.meta.url);

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "next/cache") return nextResolve(new URL("tests/fake-cache.ts", root).href, context);
    if (specifier === "next/server") return nextResolve("next/server.js", context);
    if (specifier.startsWith("@/")) return nextResolve(new URL(`${specifier.slice(2)}.ts`, root).href, context);
    return nextResolve(specifier, context);
  },
});
