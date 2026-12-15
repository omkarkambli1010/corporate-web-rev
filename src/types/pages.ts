/**
 * The shapes the inner pages render from.
 *
 * Every field is always present: the CMS mappers (src/server/cms/*Content.ts)
 * fill each one from the CMS and fall back, field by field, to the constants in
 * src/constants. Components therefore never test for "was this set" — they
 * receive complete content, whether it came from the CMS or from the built-in
 * copy. Types only; nothing here is server-only.
 */

export interface Crumb {
  label: string;
  /** Absent on the current page. */
  href?: string;
}

export interface SeoContent {
  title: string;
  description: string;
  keywords: string[];
  canonical: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  robots: string;
}

/* --- reused home folds --------------------------------------------------- */

export interface FaqContent {
  title: string;
  ctaLabel: string;
  ctaHref: string;
  items: { question: string; answer: string }[];
}

export interface PromoContent {
  title: string;
  body: string;
  cta: string;
  ctaHref: string;
}

export interface NudgeContent {
  title: string;
  mobilePlaceholder: string;
  namePlaceholder: string;
  cta: string;
}

export interface SharedContent {
  faq: FaqContent;
  promo: PromoContent;
  /** Whether the app-promo card should render at all (false once its one banner is hidden or out of schedule). */
  promoVisible: boolean;
  nudge: NudgeContent;
}

export interface ResearchContent {
  title: string;
  tabs: {
    label: string;
    reports: { title: string; kind: string; date: string; cover: string }[];
  }[];
}

/* --- About --------------------------------------------------------------- */

export interface AboutProduct {
  key: string;
  /** May contain a line break. */
  label: string;
  badge: string;
  icon: string;
}

export interface AboutStatement {
  key: string;
  label: string;
  statement: string;
  restLetters: number;
}

export interface AboutValue {
  key: string;
  title: string;
  body: string;
  icon: string;
}

export interface AboutAward {
  /** Address of the award's own page, /about/awards/<slug>; empty if it has none. */
  slug: string;
  /** Where the card goes: the CMS link, else its own page, else nowhere. */
  href: string;
  /** Heading and image of the award's own page; empty falls back to the title and no image. */
  detailHeading: string;
  detailImage: string;
  /** The award page's text, one paragraph per string, in the CMS's light markup. */
  body: string[];
  logo: string;
  logoSize: readonly [number, number];
  /** Crop of the logo artwork inside its box, when the design sets one. */
  crop?: { w: number; h: number; left: number; top: number };
  offset: number;
  titleLines: readonly string[];
  title: string;
  text: string;
  textWidth: number;
  small?: boolean;
  pattern: {
    box: number;
    image: number;
    rotate: number;
    flip: boolean;
    left: number;
    top: number;
  };
}

export interface AboutActivity {
  /** Where the card goes: the CMS link, else its own page /about/csr/<key>. */
  href: string;
  detailHeading: string;
  detailImage: string;
  /** The activity page's text, one paragraph per string, in the CMS's light markup. */
  body: string[];
  key: string;
  title: string;
  text: string;
  /** Image layers, bottom first. */
  layers: string[];
}

export interface AboutSlide {
  title: string;
  body: string;
  front: { photo: string; dx: number; dy: number };
  left: { photo: string; dx: number; dy: number };
  right: { photo: string; dx: number; dy: number };
}

export interface AboutContent {
  breadcrumbs: Crumb[];
  seo: SeoContent;
  hero: {
    title: string;
    subtext: string;
    form: {
      mobileLabel: string;
      mobilePlaceholder: string;
      mobileHelp: string;
      nameLabel: string;
      namePlaceholder: string;
      consent: string;
      submit: string;
    };
    products: AboutProduct[];
  };
  who: { title: string; paragraphs: string[] };
  statements: AboutStatement[];
  values: { title: string; items: AboutValue[] };
  awards: { title: string; items: AboutAward[] };
  csr: { title: string; items: AboutActivity[] };
  life: {
    title: string;
    subtext: string;
    ctaLabel: string;
    ctaHref: string;
    readMore: string;
    viewLess: string;
    autoAdvanceMs: number;
    slides: AboutSlide[];
    photos: string[];
  };
  shared: SharedContent;
}

/* --- Leadership ---------------------------------------------------------- */

export interface LeaderContent {
  slug: string;
  name: string;
  role: string;
  photo: string;
  detailPhoto: string;
  bio: string[];
  /** Tab keys the leader is listed under. */
  groups: string[];
}

export interface LeadershipContent {
  breadcrumbs: Crumb[];
  detailBreadcrumbs: Crumb[];
  seo: SeoContent;
  heading: string;
  tabsLabel: string;
  tabs: { key: string; label: string }[];
  leaders: LeaderContent[];
  shared: Omit<SharedContent, "faq">;
}

/* --- Sector -------------------------------------------------------------- */

export interface SectorRow {
  name: string;
  stocks: number;
  advancing: number;
  declining: number;
  advDecRatio: number;
  marketCapPct: number;
  marketCap: string;
  pe: number;
  dayChange: number;
  exchanges: ("NSE" | "BSE")[];
}

export interface SectorStory {
  title: string;
  date: string;
  time: string;
  href: string;
  image: string;
}

export interface SectorContent {
  breadcrumbs: Crumb[];
  seo: SeoContent;
  snapshot: {
    title: string;
    viewLabels: { table: string; card: string; heatmap: string };
    paginationLabel: string;
    tablePageSize: number;
    cardPageSize: number;
    columns: {
      name: string;
      dayChange: string;
      stocks: string;
      advDec: string;
      ratio: string;
      capPct: string;
      cap: string;
      pe: string;
    };
    card: {
      advance: string;
      decline: string;
      ratio: string;
      dayChange: string;
      stocks: string;
      capPct: string;
      cap: string;
      pe: string;
    };
    /** Keyed by the registry key: overview | performance. */
    tabs: { overview: string; performance: string };
    /** Keyed by the registry key: all | nse | bse. */
    exchanges: { all: string; nse: string; bse: string };
  };
  sectors: SectorRow[];
  research: ResearchContent;
  news: {
    title: string;
    moreLabel: string;
    allLabel: string;
    allHref: string;
    stories: SectorStory[];
  };
  shared: SharedContent;
}

/* --- site chrome: header and footer -------------------------------------- */

export interface SiteLink {
  label: string;
  href: string;
  newTab?: boolean;
}

/** A footer heading and the links under it. */
export interface FooterGroup {
  title: string;
  links: SiteLink[];
}

export interface HeaderContent {
  brandName: string;
  logo: string;
  searchPlaceholder: string;
  nav: SiteLink[];
}

export interface FooterContent {
  brandName: string;
  logo: string;
  address: string;
  phone: string;
  email: string;
  connectLabel: string;
  socials: (SiteLink & { icon: string })[];
  utility: SiteLink[];
  primary: FooterGroup[];
  columns: FooterGroup[][];
  stocksHeading: string;
  letters: SiteLink[];
  stockLinks: SiteLink[];
  legal: { registration: string[]; paragraphs: string[] };
}
