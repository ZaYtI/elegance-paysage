import { bindings, defineConfig, defineWorker } from "cf/config";
import { createWorkersCacheConfig } from "@vinext/cloudflare/cache/config";

const cache = await createWorkersCacheConfig();

export default defineConfig({
  worker: defineWorker({
    ...cache,
    name: "elegance-paysage",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-16",
    compatibilityFlags: ["nodejs_compat"],
    observability: { enabled: true },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ...cache.env,
      ASSETS: bindings.assets(),
      VINEXT_KV_CACHE: bindings.kv(),
      SMTP_USER: bindings.secret(),
      GMAIL_CLIENT_ID: bindings.secret(),
      GMAIL_CLIENT_SECRET: bindings.secret(),
      GMAIL_REFRESH_TOKEN: bindings.secret(),
      CONTACT_TO: bindings.secret(),
      PANEL_SITE: bindings.text("elegance-paysage"),
      PANEL_URL: bindings.secret(),
      PANEL_WEBHOOK_SECRET: bindings.secret(),
      SANITY_WRITE_TOKEN: bindings.secret(),
    },
  }),
});
