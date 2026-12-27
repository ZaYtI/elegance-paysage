import { unstable_cache } from "next/cache";
import type { PanelRealisation } from "./types";

export const REALISATIONS_CACHE_TAG = "panel-realisations";

const ONE_DAY_SECONDS = 60 * 60 * 24;
const ONE_YEAR_SECONDS = ONE_DAY_SECONDS * 365;
const PAGE_SIZE = 100;

type PanelPage = { docs: PanelRealisation[]; hasNextPage: boolean };

function realisationsUrl(page: number) {
  const { PANEL_URL, PANEL_SITE } = process.env;
  if (!PANEL_URL || !PANEL_SITE) throw new Error("PANEL_URL and PANEL_SITE must be set.");

  const url = new URL("/api/realisations", PANEL_URL);
  url.search = new URLSearchParams({
    site: PANEL_SITE,
    sort: "-date,-createdAt",
    depth: "1",
    limit: String(PAGE_SIZE),
    page: String(page),
    "select[titre]": "true",
    "select[enAvant]": "true",
    "select[infos]": "true",
    "select[photos]": "true",
  }).toString();
  return url;
}

async function readPanel(init: RequestInit): Promise<PanelRealisation[]> {
  const realisations: PanelRealisation[] = [];

  for (let page = 1; ; page += 1) {
    const response = await fetch(realisationsUrl(page), init);
    if (!response.ok) throw new Error(`The panel answered ${response.status}.`);

    const { docs, hasNextPage } = (await response.json()) as PanelPage;
    realisations.push(...docs);
    if (!hasNextPage) return realisations.filter((realisation) => realisation.photos?.length);
  }
}

/**
 * One single cache entry: `load` only runs when it is missing or older than `maxAge`. The cache key
 * includes the function's source, which the bundler renames differently in the page and in the
 * webhook route: a fixed `toString` keeps them on the same entry.
 */
function backupCopy(load: () => Promise<PanelRealisation[]>, maxAge: number) {
  const run = Object.assign(async () => load(), { toString: () => "panel-realisations-backup" });
  return unstable_cache(run, ["panel-realisations-backup"], { revalidate: maxAge })();
}

/** Reads the panel now and keeps the result aside. Throws, and changes nothing, if it does not answer. */
export async function saveBackupCopy() {
  const realisations = await readPanel({ cache: "no-store" });
  await backupCopy(async () => realisations, 1);
}

/** The home page and the gallery share this one cached call. Runs on the server only. */
export async function fetchRealisations(): Promise<PanelRealisation[]> {
  try {
    return await readPanel({ next: { revalidate: ONE_DAY_SECONDS, tags: [REALISATIONS_CACHE_TAG] } });
  } catch (error) {
    console.error("The panel is unreachable, using the copy saved by the last webhook.", error);
    // Without a copy this throws too: better no new page than an empty one cached for a day.
    return backupCopy(() => Promise.reject(error), ONE_YEAR_SECONDS);
  }
}
