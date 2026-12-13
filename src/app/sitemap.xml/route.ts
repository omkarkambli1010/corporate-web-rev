import { getSeoFile, xmlResponse } from "@/server/cms/seoFiles";
import { generateSitemap } from "@/server/seo/sitemap";

/* Built per request: an upload, a deletion or a CMS edit shows without a rebuild. */
export const dynamic = "force-dynamic";

/** A sitemap.xml uploaded in the CMS wins; otherwise the generated one. */
export async function GET() {
  const uploaded = await getSeoFile("sitemap.xml");
  return xmlResponse(uploaded.status === "found" ? uploaded.content : await generateSitemap());
}
