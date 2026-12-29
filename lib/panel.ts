import { createPanel } from "@olkostudio/panel";
import { nextCache } from "@olkostudio/panel/next";
import { projects } from "@olkostudio/panel/plugins";

/** The client's own field, added on its record in the panel: the gallery category. */
type ProjectDetails = { categorie?: string };

export const panel = createPanel({
  cache: nextCache(),
  plugins: [projects<ProjectDetails>()],
  secret: process.env.PANEL_SECRET,
  site: process.env.PANEL_SITE,
  url: process.env.PANEL_URL,
});
