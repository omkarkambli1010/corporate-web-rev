import {
  BRAND,
  FOOTER_LEGAL,
  FOOTER_PRIMARY,
  FOOTER_SECONDARY,
  SEARCH_PLACEHOLDER,
  STOCK_INDEX_LETTERS,
  STOCK_LINKS,
  TOP_NAV,
  type FooterColumn,
} from "@/constants/sbi-home";
import type { FooterContent, FooterGroup, HeaderContent, SiteLink } from "@/types/pages";

import { fetchCms, image, isRecord, link, rows, str, type Json } from "./pageContent";

/**
 * The header and footer, read from the CMS on the server.
 *
 * Unlike the page mappers, a list the CMS sends empty stays empty: deleting a
 * link in the dashboard has to remove it from the site. The built-in content is
 * used when the CMS cannot be reached, or when it has no menus (or no legal
 * text) at all, which means it was never filled rather than edited.
 */

if (typeof window !== "undefined") {
  throw new Error("src/server/cms/siteContent.ts is server-only and was imported into the browser bundle.");
}

/* --- built-in content ----------------------------------------------------- */

/* The Figma lists every footer link by label only. Those with a route today
   point at it; the rest take the slug their page will live at. */
const ROUTES: Record<string, string> = {
  "About us": "/about",
  "54EC Bonds": "/cgs-bond",
  "SBI Realty": "/sso-realty",
  Blogs: "/blogs",
  "Open Demat Account": "/open-account",
  "MF Returns Calculator": "/calculators",
  "SIP Calculator": "/calculators",
  "Lumpsum Calculator": "/calculators",
  "Step-up SIP Calculator": "/calculators",
  "SWP Calculator": "/calculators",
  "FD Calculator": "/calculators",
  "NPS Calculator": "/calculators",
  "Home Loan EMI Calculator": "/calculators",
  "Car Loan EMI Calculator": "/calculators",
  "CAGR Calculator": "/calculators",
  "Loan EMI Calculator": "/calculators",
  "RD Calculator": "/calculators",
  "Retirement Calculator": "/calculators",
};

function hrefFor(label: string, group: string): string {
  const known = ROUTES[label];
  if (known) return known;

  const slug = label
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  /* Loans and Insurances repeat the same three labels, so they are namespaced
     by their heading to keep the two sets apart. */
  if (group === "LOANS") return `/loans/${slug}`;
  if (group === "INSURANCES") return `/insurance/${slug}`;
  if (group === "MARKETS") return `/markets/${slug}`;
  return `/${slug}`;
}

const toGroup = (group: FooterColumn): FooterGroup => ({
  title: group.title,
  links: group.links.map((label) => ({ label, href: hrefFor(label, group.title) })),
});

const DEFAULT_HEADER: HeaderContent = {
  brandName: BRAND.name,
  logo: "/figma/header/logo-main.svg",
  searchPlaceholder: SEARCH_PLACEHOLDER,
  nav: TOP_NAV.map(({ label, href }) => ({ label, href })),
};

const social = (label: string, href: string, n: number) => ({
  label,
  href,
  newTab: true,
  icon: `/figma/footer/social-${n}.svg`,
});

const DEFAULT_FOOTER: FooterContent = {
  brandName: BRAND.name,
  logo: "/figma/footer/logo-a.svg",
  address: BRAND.address,
  phone: BRAND.phone,
  email: BRAND.email,
  connectLabel: "Connect with us",
  socials: [
    social("Instagram", "https://www.instagram.com/", 1),
    social("X", "https://x.com/", 2),
    social("Facebook", "https://www.facebook.com/", 3),
    social("LinkedIn", "https://www.linkedin.com/", 4),
    social("YouTube", "https://www.youtube.com/", 5),
  ],
  utility: [{ label: "Help & Support", href: "/support" }],
  primary: FOOTER_PRIMARY.map(toGroup),
  columns: FOOTER_SECONDARY.map((column) => column.map(toGroup)),
  stocksHeading: "Stocks",
  letters: STOCK_INDEX_LETTERS.map((letter) => ({ label: letter, href: `/stocks/${letter.toLowerCase()}` })),
  stockLinks: STOCK_LINKS.map((label) => ({ label, href: "/stocks" })),
  legal: {
    registration: [...FOOTER_LEGAL.registration],
    paragraphs: [FOOTER_LEGAL.trading, FOOTER_LEGAL.authorization, FOOTER_LEGAL.warning, FOOTER_LEGAL.copyright],
  },
};

/* --- mapping ---------------------------------------------------------------- */

/** CMS rows that carry `labelKey` and an href, as links. */
const links = (value: unknown, labelKey = "label"): SiteLink[] =>
  rows(value)
    .filter((r) => typeof r[labelKey] === "string" && String(r[labelKey]).trim() !== "")
    .map((r) => ({
      label: String(r[labelKey]),
      href: link(r.href, "#"),
      newTab: r.newTab === true,
    }));

/** The legal text in the footer's order; keys added later go before copyright. */
function toLegal(legal: Json): FooterContent["legal"] {
  const text = (key: string) => str(legal[key], "");
  const keys = Object.keys(legal).filter((key) => text(key) !== "");
  if (Object.keys(legal).length === 0) return DEFAULT_FOOTER.legal;

  const registration = keys.filter((key) => key.startsWith("registration")).sort();
  const known = ["trading", "authorization", "warning", "copyright"];
  const extra = keys.filter((key) => !known.includes(key) && !registration.includes(key));
  const order = ["trading", "authorization", "warning", ...extra, "copyright"];

  return {
    registration: registration.map(text),
    paragraphs: order.map(text).filter(Boolean),
  };
}

export async function getSiteContent(): Promise<{ header: HeaderContent; footer: FooterContent }> {
  const data = await fetchCms("/api/v1/public/get-site", "site");
  if (!data) return { header: DEFAULT_HEADER, footer: DEFAULT_FOOTER };

  const settings = isRecord(data.settings) ? data.settings : {};
  const menus = isRecord(data.menus) ? data.menus : {};
  const footer = isRecord(data.footer) ? data.footer : null;
  const hasMenus = Object.keys(menus).length > 0;

  /** A menu's top-level rows. A menu missing from the payload was switched off. */
  const menu = (key: string): Json[] => {
    const found = menus[key];
    return isRecord(found) ? rows(found.items) : [];
  };
  const groups = (key: string): FooterGroup[] =>
    menu(key)
      .filter((r) => typeof r.label === "string" && r.label.trim() !== "")
      .map((r) => ({ title: String(r.label), links: links(r.children) }));

  const brandName = str(settings.brandName, BRAND.name);

  return {
    header: {
      brandName,
      logo: image(settings.logo, DEFAULT_HEADER.logo),
      searchPlaceholder: str(settings.searchPlaceholder, SEARCH_PLACEHOLDER),
      nav: hasMenus ? links(menu("header-primary")) : DEFAULT_HEADER.nav,
    },
    footer: {
      brandName,
      logo: image(settings.footerLogo, DEFAULT_FOOTER.logo),
      address: str(settings.address, DEFAULT_FOOTER.address),
      phone: str(settings.phone, DEFAULT_FOOTER.phone),
      email: str(settings.email, DEFAULT_FOOTER.email),
      connectLabel: str(settings.connectLabel, DEFAULT_FOOTER.connectLabel),
      stocksHeading: str(settings.stocksHeading, DEFAULT_FOOTER.stocksHeading),
      socials: hasMenus
        ? menu("social")
            .filter((r) => typeof r.label === "string" && r.label.trim() !== "")
            .map((r) => ({
              label: String(r.label),
              href: link(r.href, "#"),
              newTab: r.newTab === true,
              icon: image(r.icon, ""),
            }))
        : DEFAULT_FOOTER.socials,
      utility: hasMenus ? links(menu("footer-utility")) : DEFAULT_FOOTER.utility,
      primary: hasMenus ? groups("footer-primary") : DEFAULT_FOOTER.primary,
      /* footer-col-1, -2, … in number order, one column each. */
      columns: hasMenus
        ? Object.keys(menus)
            .filter((key) => /^footer-col-\d+$/.test(key))
            .sort((a, b) => Number(a.split("-")[2]) - Number(b.split("-")[2]))
            .map(groups)
        : DEFAULT_FOOTER.columns,
      letters: footer ? links(footer.stockLetters, "letter") : DEFAULT_FOOTER.letters,
      stockLinks: footer ? links(footer.stockLinks) : DEFAULT_FOOTER.stockLinks,
      legal: toLegal(footer && isRecord(footer.legal) ? footer.legal : {}),
    },
  };
}
