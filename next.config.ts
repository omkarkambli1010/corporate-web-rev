import type { NextConfig } from "next";

const securityHeaders = [
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    key: "Permissions-Policy",
    value: [
      "camera=()",
      "microphone=()",
      "geolocation=()",
      "usb=()",
      "payment=()",
      "browsing-topics=()",
    ].join(", "),
  },
];

const nextConfig: NextConfig = {
  /* No "X-Powered-By: Next.js" banner. */
  poweredByHeader: false,
  /* `.next/standalone` is the deployment package (scripts/assemble-standalone.mjs).
     The root is pinned so server.js always lands at the top of it. */
  output: "standalone",
  outputFileTracingRoot: process.cwd(),
  /* CMS calls are made by the server, so they never show in the browser's
     Network tab. This prints them in the `npm run dev` terminal instead. */
  logging: { fetches: { fullUrl: true } },
  async rewrites() {
    /* XML files uploaded in the CMS are served from the site root. /sitemap.xml
       has its own route, which is matched first. */
    const seoFiles = { source: "/:name([a-z0-9][a-z0-9._-]*\\.xml)", destination: "/api/seo-files/:name" };
    /* Images uploaded in the CMS are stored by the CMS app, and its payload links
       them as /uploads/... on this site. Server-only setting; unset = no rewrite. */
    const origin = process.env.CMS_MEDIA_ORIGIN?.trim().replace(/\/+$/, "");
    return origin ? [seoFiles, { source: "/uploads/:path*", destination: `${origin}/uploads/:path*` }] : [seoFiles];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        /* Uploaded files are served from this origin (rewritten from the CMS). An
           SVG opened directly could run script, so it is sandboxed. */
        source: "/uploads/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
};

export default nextConfig;


// default one 
// import type { NextConfig } from "next";

// const nextConfig: NextConfig = {
//   /* config options here */
// };

// export default nextConfig;


// 1- What These Headers Do ?

// X-Content-Type-Options: nosniff
// → Prevents browsers from guessing file content types.

// Referrer-Policy: strict-origin-when-cross-origin
// → Prevents full sensitive paths, such as SSO URLs,
//   from normally being sent to external websites.

// X-Frame-Options: SAMEORIGIN
// → Allows the SBI website to be framed only by the
//   same origin, reducing clickjacking risk.

// Permissions-Policy
// → Blocks browser capabilities that the website
//   currently does not need.


// 2- Intentionally Not Added Yet ?

// Content-Security-Policy
// → Requires final Salesforce domain discovery.

// Strict-Transport-Security
// → Best configured and verified at the production
//   reverse proxy/load balancer level.

// Cross-Origin-Opener-Policy
// → Could affect popup-based Demat or SSO behavior.

// Cross-Origin-Embedder-Policy
// → Could block Salesforce and other third-party assets.
