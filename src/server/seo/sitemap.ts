import { appConfig } from "@/config/app.config";
import { getAboutContent } from "@/server/cms/aboutContent";
import { getLeadershipContent } from "@/server/cms/leadershipContent";
import { fetchCms, isRecord, rows } from "@/server/cms/pageContent";

/**
 * The generated sitemap: this site's own pages, any further page the CMS holds,
 * and one page per leader. A CMS page marked noindex is left out.
 */

type ChangeFrequency = "daily" | "weekly" | "monthly";

interface Entry {
  path: string;
  changeFrequency: ChangeFrequency;
  priority: number;
}

/* Public pages that exist in this codebase. Add a new page here unless the CMS
   has it. Test, search and sign-on pages are deliberately absent. */
const PAGES: readonly Entry[] = [
  { path: "/", changeFrequency: "daily", priority: 1 },
  { path: "/products", changeFrequency: "weekly", priority: 0.9 },
  { path: "/blogs", changeFrequency: "daily", priority: 0.9 },
  { path: "/calculators", changeFrequency: "monthly", priority: 0.8 },
  { path: "/sector", changeFrequency: "daily", priority: 0.7 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/leadership", changeFrequency: "monthly", priority: 0.6 },
  { path: "/cgs-bond", changeFrequency: "monthly", priority: 0.6 },
  { path: "/sso-realty", changeFrequency: "monthly", priority: 0.5 },
];

async function entries(): Promise<Entry[]> {
  const [cms, leadership, about] = await Promise.all([
    fetchCms("/api/v1/public/get-sitemap", "sitemap"),
    getLeadershipContent(),
    getAboutContent(),
  ]);

  const list = new Map(PAGES.map((entry) => [entry.path, entry]));

  for (const page of rows(isRecord(cms) ? cms.pages : null)) {
    const path = typeof page.route === "string" ? page.route : "";
    if (!path.startsWith("/") || path.startsWith("//")) continue;

    const robots = typeof page.robots === "string" ? page.robots.toLowerCase() : "";
    if (robots.includes("noindex")) list.delete(path);
    else if (!list.has(path)) list.set(path, { path, changeFrequency: "weekly", priority: 0.6 });
  }

  for (const leader of leadership.leaders) {
    const path = `/leadership/${leader.slug}`;
    list.set(path, { path, changeFrequency: "monthly", priority: 0.4 });
  }

  for (const award of about.awards.items) {
    if (!award.slug) continue;
    const path = `/about/awards/${award.slug}`;
    list.set(path, { path, changeFrequency: "monthly", priority: 0.4 });
  }

  for (const activity of about.csr.items) {
    const path = `/about/csr/${activity.key}`;
    list.set(path, { path, changeFrequency: "monthly", priority: 0.4 });
  }

  return [...list.values()];
}

const escapeXml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export async function generateSitemap(): Promise<string> {
  const site = appConfig.siteUrl.replace(/\/$/, "");
  const urls = (await entries()).map(
    ({ path, changeFrequency, priority }) =>
      `<url>\n<loc>${escapeXml(path === "/" ? site : site + encodeURI(path))}</loc>\n` +
      `<changefreq>${changeFrequency}</changefreq>\n<priority>${priority}</priority>\n</url>\n`,
  );
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("")}</urlset>\n`
  );
}
