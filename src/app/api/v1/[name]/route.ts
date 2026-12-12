import { isLocal } from "@/config/app.config";
import { fetchCms } from "@/server/cms/pageContent";

/**
 * Local only: the CMS content, readable by the browser, so the call shows in the
 * Network tab. `/api/v1/site` is the header and footer; any other name is a page.
 * The bearer token is added here and never leaves the server.
 */
const NAME = /^[a-z0-9][a-z0-9-]{0,79}$/;

export async function GET(_request: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  if (!isLocal || !NAME.test(name)) return new Response(null, { status: 404 });

  const path = name === "site" ? "site" : `pages/${name}`;
  const data = await fetchCms(`/api/public/${path}`, name);
  return Response.json(data ? { ok: true, data } : { ok: false }, {
    status: data ? 200 : 502,
    headers: { "Cache-Control": "no-store" },
  });
}
