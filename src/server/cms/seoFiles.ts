/**
 * The XML files uploaded on the CMS's "SEO files" screen, read server-side and
 * served from this site's root (sitemap.xml and up to two others).
 */

if (typeof window !== "undefined") {
  throw new Error("src/server/cms/seoFiles.ts is server-only and was imported into the browser bundle.");
}

/* A file can be up to 10 MB, so it gets longer than a page payload does. */
const TIMEOUT_MS = 8000;

export type SeoFile =
  | { status: "found"; content: string }
  /** The CMS answered, and has no file of that name. */
  | { status: "missing" }
  /** The CMS could not be asked, so whether the file exists is unknown. */
  | { status: "unavailable" };

export async function getSeoFile(name: string): Promise<SeoFile> {
  const url = process.env.HOME_CMS_URL?.trim();
  const bearer = process.env.HOME_CMS_TOKEN?.trim();
  if (!url || !bearer) return { status: "missing" };

  try {
    const response = await fetch(`${url}/api/v1/public/get-seo-file/${encodeURIComponent(name)}`, {
      headers: { authorization: `Bearer ${bearer}`, accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      /* Next's data cache refuses items over 2 MB, and an upload should show at once. */
      cache: "no-store",
    });
    if (response.status === 404) return { status: "missing" };
    if (!response.ok) {
      console.error(`[cms] ${name} returned ${response.status}`);
      return { status: "unavailable" };
    }

    const body = (await response.json()) as { data?: { content?: unknown } } | null;
    const content = body?.data?.content;
    return typeof content === "string" ? { status: "found", content } : { status: "unavailable" };
  } catch (error) {
    console.error(`[cms] ${name} unavailable:`, (error as Error).message);
    return { status: "unavailable" };
  }
}

export function xmlResponse(content: string): Response {
  return new Response(content, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
      /* XML can carry script (an XHTML namespace runs it), and these files are
         written by CMS users but served from this site's own origin. */
      "content-security-policy": "default-src 'none'; sandbox",
    },
  });
}
