"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

/** The CMS page behind a route, if it has one. */
function pageFor(pathname: string): string | null {
  if (pathname === "/") return "home";
  const first = pathname.split("/")[1];
  return first === "about" || first === "leadership" ? first : null;
}

/**
 * Local only: asks for the current CMS content on load and on returning to the
 * tab, and re-renders the page when it has changed, so a dashboard edit appears
 * without a reload.
 *
 * The browser calls the content API directly, with no Next.js proxy:
 * `<NEXT_PUBLIC_CMS_PUBLIC_URL>/api/v1/public/get-page/<page>` (or `get-site`).
 * That needs the API's bearer token in the browser, so both values are set only
 * in .env.local for development and never in a UAT or production build — this
 * component does not run there.
 */
const CMS_URL = (process.env.NEXT_PUBLIC_CMS_PUBLIC_URL ?? "").replace(/\/+$/, "");
const CMS_TOKEN = process.env.NEXT_PUBLIC_CMS_PUBLIC_TOKEN ?? "";
export default function CmsLiveRefresh() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const page = pageFor(pathname);
    /* A page payload includes the header and footer data, so one call covers both. */
    if (!CMS_URL || !CMS_TOKEN) return;
    const url = `${CMS_URL}/api/v1/public/${page ? `get-page/${page}` : "get-site"}`;
    let last: string | null = null;
    let busy = false;
    let stopped = false;

    async function check() {
      /* `busy` also merges the two events fired by one return to the tab. */
      if (busy || document.hidden) return;
      busy = true;
      try {
        const response = await fetch(url, {
          headers: { authorization: `Bearer ${CMS_TOKEN}` },
          cache: "no-store",
        });
        if (!response.ok) return;
        const body = await response.text();
        if (stopped) return;
        if (last !== null && body !== last) router.refresh();
        last = body;
      } catch {
        /* Server restarting or offline: try again on the next return. */
      } finally {
        busy = false;
      }
    }

    /* Deferred so React's development double-mount does not call twice. */
    const first = window.setTimeout(check, 0);
    /* `focus` covers a dashboard in another window, where the tab stays visible. */
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      stopped = true;
      window.clearTimeout(first);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [pathname, router]);

  return null;
}
