import { getSeoFile, xmlResponse } from "@/server/cms/seoFiles";

export const dynamic = "force-dynamic";

/**
 * Any other uploaded XML file. A rewrite in next.config.ts shows it at the site
 * root, e.g. /news-sitemap.xml.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const file = await getSeoFile(name);

  if (file.status === "found") return xmlResponse(file.content);
  /* 503, not 404, when the CMS is down: a crawler retries the one and drops the other. */
  return new Response(null, { status: file.status === "missing" ? 404 : 503 });
}
