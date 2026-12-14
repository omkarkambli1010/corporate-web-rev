import {
  BENTO,
  HERO,
  INSURANCE,
  LEARN_TABS,
  LESSONS,
  LOANS,
  NEWS,
  OFFERINGS_TABS,
  PLATFORM,
  PLATFORM_PANEL_TRANSITION,
  PLATFORM_TABS,
  PURPOSE,
  RESEARCH,
  RESEARCH_TABS,
  TESTIMONIALS,
  type Lesson,
  type Offering,
  type Testimonial,
} from "@/constants/sbi-home";
import type { FaqContent, PromoContent, ResearchContent } from "@/types/pages";
import type { LearnContent } from "@/components/home/sections/LearnSection";
import type { NewsContent } from "@/components/home/sections/NewsSection";
import type { OfferingsContent } from "@/components/home/sections/OfferingsSection";
import type { PlatformContent } from "@/components/home/sections/PlatformSection";

import { getPageView, isRecord, link, num, rows, str, type Json, type PageView } from "./pageContent";
import { toFaq, toPromo, isPromoVisible } from "./sharedContent";

/**
 * The home page's content, read from the CMS on the server. One mapper per
 * section; each names every field and falls back to the constants in
 * src/constants/sbi-home.ts, so a missing or malformed value degrades to the
 * shipped copy for that field only. The page is never taken down by the CMS.
 */

if (typeof window !== "undefined") {
  throw new Error("src/server/cms/homeContent.ts is server-only and was imported into the browser bundle.");
}

export type HeroContent = typeof HERO;

export interface HomeContent {
  hero: HeroContent;
  bento: typeof BENTO;
  offerings: OfferingsContent;
  purpose: typeof PURPOSE;
  platform: PlatformContent;
  research: ResearchContent;
  news: NewsContent;
  learn: LearnContent;
  testimonials: Testimonial[];
  faq: FaqContent;
  promo: PromoContent;
  /**
   * Whether each CMS-managed section is published. When the CMS answered and a
   * section is not in its payload, an editor has switched it off, so the page
   * hides it. When the CMS could not be reached everything shows (built-in copy).
   */
  visible: Record<(typeof MANAGED)[number], boolean>;
}

const MANAGED = ["hero", "bento", "offerings", "purpose", "platform", "research", "news", "learn", "testimonials", "faq", "app-promo"] as const;

/* --- small readers -------------------------------------------------------- */

/** The raw object of a section: its title block, collections and so on. */
const sectionOf = (view: PageView | null, key: string): Json | undefined => view?.section(key)?.raw;
const blockOf = (raw: Json | undefined): Json => (raw && isRecord(raw.block) ? raw.block : {});

/** A list of non-empty strings, or the fallback. An empty list is a real answer for no one. */
const lines = (value: unknown, fallback: readonly string[]): string[] => {
  if (!Array.isArray(value)) return [...fallback];
  const out = value.filter((v): v is string => typeof v === "string" && v.trim() !== "");
  return out.length > 0 ? out : [...fallback];
};

/* Artwork this site has since replaced. CMS data seeded before the change
   still names the old files, which would otherwise show as broken images. */
const REPLACED_ART: Record<string, string> = {
  "/figma/offerings/life-insurance.png": "/figma/offerings/life-insurance.svg",
  "/figma/offerings/health-insurance.png": "/figma/offerings/health-insurance.svg",
  "/figma/offerings/term-insurance.png": "/figma/offerings/term-insurance.svg",
};

/** An image path on this site. Anything else keeps the built-in picture. */
const localImage = (media: unknown, fallback: string): string => {
  const url = isRecord(media) && typeof media.url === "string" ? media.url.trim() : "";
  return url.startsWith("/") && !url.startsWith("//") ? (REPLACED_ART[url] ?? url) : fallback;
};

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" });

/** "2026-07-28" -> "28 July 2026"; anything else is shown as written. */
const prettyDate = (value: unknown, fallback: string): string => {
  if (typeof value !== "string" || value.trim() === "") return fallback;
  const parsed = /^\d{4}-\d{2}-\d{2}/.test(value) ? new Date(value.slice(0, 10) + "T00:00:00Z") : null;
  return parsed && !Number.isNaN(parsed.getTime()) ? DATE_FORMAT.format(parsed) : value;
};

/** Rows of a section's collection, kept only when every named field is present. */
const rowsOf = (value: unknown, required: string[]): Json[] =>
  rows(value).filter((r) => required.every((k) => typeof r[k] === "string" && String(r[k]).trim() !== ""));

function toHero(raw: Json | undefined): HeroContent {
  if (!raw) return HERO;

  const form = isRecord(raw.form) ? raw.form : {};
  const formMobile = isRecord(raw.formMobile) ? raw.formMobile : {};

  /* Looked up by key, so reordering the tiles in the dashboard cannot move the
     rating onto the downloads tile. */
  const kpis = Array.isArray(raw.kpis) ? raw.kpis.filter(isRecord) : [];
  const kpi = (key: string) => kpis.find((k) => k.key === key);

  /* The rotator indexes [0] and builds its track from the lines, so an empty
     list would break it. Below one line, keep the shipped set. */
  const lines = Array.isArray(raw.lines)
    ? raw.lines
        .filter((pair): pair is unknown[] => Array.isArray(pair))
        .map((pair) => pair.map((line) => (typeof line === "string" ? line : "")))
        .filter((pair) => pair[0])
    : [];
  const subtext = Array.isArray(raw.subtext) ? raw.subtext : [];

  return {
    titleLead: str(raw.titleLead, HERO.titleLead),
    rotatingLines: lines.length > 0 ? lines : HERO.rotatingLines,
    subtext: [str(subtext[0], HERO.subtext[0]), str(subtext[1], HERO.subtext[1])],
    watermarkLeft: str(raw.watermarkLeft, HERO.watermarkLeft),
    watermarkRight: str(raw.watermarkRight, HERO.watermarkRight),
    form: {
      mobileLabel: str(form.mobileLabel, HERO.form.mobileLabel),
      mobilePlaceholder: str(form.mobilePlaceholder, HERO.form.mobilePlaceholder),
      mobileHelp: str(form.mobileHelp, HERO.form.mobileHelp),
      nameLabel: str(form.nameLabel, HERO.form.nameLabel),
      namePlaceholder: str(form.namePlaceholder, HERO.form.namePlaceholder),
      consent: str(form.consentLabel, HERO.form.consent),
      submit: str(form.submitLabel, HERO.form.submit),
    },
    formMobile: {
      mobileLabel: str(formMobile.mobileLabel, HERO.formMobile.mobileLabel),
      mobilePlaceholder: str(formMobile.mobilePlaceholder, HERO.formMobile.mobilePlaceholder),
      nameLabel: str(formMobile.nameLabel, HERO.formMobile.nameLabel),
      namePlaceholder: str(formMobile.namePlaceholder, HERO.formMobile.namePlaceholder),
    },
    kpis: {
      downloads: {
        value: str(kpi("downloads")?.value, HERO.kpis.downloads.value),
        label: str(kpi("downloads")?.label, HERO.kpis.downloads.label),
      },
      rating: {
        value: str(kpi("rating")?.value, HERO.kpis.rating.value),
        label: str(kpi("rating")?.label, HERO.kpis.rating.label),
      },
      backing: { label: str(kpi("backing")?.label, HERO.kpis.backing.label) },
    },
  };
}

function toBento(raw: Json | undefined): typeof BENTO {
  if (!raw) return BENTO;
  const block = blockOf(raw);
  const cards = rows(raw.cards);
  const card = (key: string) => cards.find((c) => c.key === key);
  const stats = rows(raw.stats).filter((r) => r.ownerKey === "support" && typeof r.value === "string");

  const margin = card("margin-trading");
  return {
    title: str(block.title, BENTO.title),
    subtext: str(block.subtitle, BENTO.subtext),
    subtextMobile: str(block.subtitleMobile, BENTO.subtextMobile),
    marginTrading: {
      title: lines(margin?.titleLines, BENTO.marginTrading.title),
      upto: str(margin?.leverageUpto, BENTO.marginTrading.upto),
      multiple: str(margin?.leverageValue, BENTO.marginTrading.multiple),
      leverage: str(margin?.leverageLabel, BENTO.marginTrading.leverage),
      deposit: BENTO.marginTrading.deposit,
      buyingPower: BENTO.marginTrading.buyingPower,
    },
    nri: { title: lines(card("nri")?.titleLines, BENTO.nri.title) },
    support: {
      title: lines(card("support")?.titleLines, BENTO.support.title),
      stats: raw.stats === undefined
        ? BENTO.support.stats
        : stats.map((r) => ({ value: String(r.value), label: lines(r.labelLines, [str(r.label, "")]) })),
    },
    baskets: { title: lines(card("baskets")?.titleLines, BENTO.baskets.title) },
  };
}

function toOffering(r: Json, i: number, fallback: Offering): Offering {
  return {
    slug: str(r.slug, fallback.slug || `offer-${i}`),
    title: str(r.title, fallback.title),
    lede: str(r.lede, fallback.lede),
    highlightLead: typeof r.highlightLead === "string" ? r.highlightLead : undefined,
    highlight: str(r.highlight, fallback.highlight),
    cta: str(r.ctaLabel, fallback.cta),
    ctaMobile: str(r.ctaLabelMobile, str(r.ctaLabel, fallback.ctaMobile)),
    mobileOrder: num(r.mobileOrder, i + 1),
    art: localImage(r.art, fallback.art),
    artMobile: localImage(r.artMobile, fallback.artMobile ?? "") || undefined,
  };
}

function toOfferings(raw: Json | undefined): OfferingsContent {
  const fallbackCards = [LOANS, INSURANCE];
  const defaults: OfferingsContent = {
    title: "Fund It, Protect It",
    subtext: "Financial solutions for more than just investing",
    tabs: OFFERINGS_TABS.map((label, i) => ({ label, cards: fallbackCards[i] })),
  };
  if (!raw) return defaults;
  const block = blockOf(raw);
  const tabs = rows(raw.tabs)
    .filter((t) => typeof t.label === "string" && t.label.trim() !== "")
    .map((t) => ({
      label: String(t.label),
      cards: rowsOf(t.cards, ["title"]).map((r, i) =>
        toOffering(r, i, { slug: "", title: "", lede: "", highlight: "", cta: "Get Started", ctaMobile: "Explore", mobileOrder: i + 1, art: "" }),
      ),
    }));
  return {
    title: str(block.title, defaults.title),
    subtext: str(block.subtitle, defaults.subtext),
    tabs: tabs.length > 0 ? tabs : defaults.tabs,
  };
}

function toPurpose(raw: Json | undefined): typeof PURPOSE {
  if (!raw) return PURPOSE;
  const block = blockOf(raw);
  const cards = rowsOf(raw.cards, ["slug", "title"]).map((r) => ({
    slug: String(r.slug),
    title: String(r.title),
    lede: str(r.lede, ""),
    points: lines(r.points, []).slice(0, 6),
    cta: str(r.ctaLabel, "Get Started"),
  }));
  return {
    title: str(block.title, PURPOSE.title),
    subtext: str(block.subtitle, PURPOSE.subtext),
    cards: cards.length > 0 ? cards : PURPOSE.cards,
  };
}

function toPlatform(raw: Json | undefined): PlatformContent {
  const fallback: PlatformContent = { platform: PLATFORM, tabs: PLATFORM_TABS, transition: PLATFORM_PANEL_TRANSITION };
  if (!raw) return fallback;
  const block = blockOf(raw);
  const tabs = rows(raw.tabs).filter((t) => typeof t.label === "string" && t.label.trim() !== "");
  if (tabs.length === 0) return fallback;

  const panels: Record<string, string[]> = {};
  const steps: Record<string, { title: string; body: string }[]> = {};
  const transition: Record<string, { durationMs: number; easing: string }> = {};
  for (const t of tabs) {
    const label = String(t.label);
    steps[label] = rowsOf(t.steps, ["title"]).map((r) => ({ title: String(r.title), body: str(r.body, "") }));
    /* Panels are matched to steps by stepIndex (the first one has none). */
    const byStep = rows(t.panels).map((r, i) => ({ at: num(r.stepIndex, i), src: localImage(r.image, "") }));
    panels[label] = steps[label].map((_, i) => byStep.find((p) => p.at === i)?.src || byStep[0]?.src || "");
    const tr = isRecord(t.transition) ? t.transition : {};
    transition[label] = {
      durationMs: num(tr.durationMs, 500),
      easing: str(tr.easing, "cubic-bezier(0.25, 0.9, 0.35, 1)"),
    };
  }
  return {
    platform: { title: str(block.title, PLATFORM.title), subtext: str(block.subtitle, PLATFORM.subtext), panels, steps },
    tabs: tabs.map((t) => String(t.label)),
    transition,
  };
}

function toResearch(raw: Json | undefined): ResearchContent {
  const defaults: ResearchContent = {
    title: "Analysis you can trust",
    tabs: RESEARCH_TABS.map((label) => ({
      label,
      reports: RESEARCH.map((r, i) => ({ ...r, cover: `/figma/research/report-${i + 1}.png` })),
    })),
  };
  if (!raw) return defaults;
  const tabs = rows(raw.tabs)
    .filter((t) => typeof t.label === "string" && t.label.trim() !== "")
    .map((t) => ({
      label: String(t.label),
      reports: rowsOf(t.reports, ["title"]).map((r, i) => ({
        title: String(r.title),
        kind: str(r.kind, ""),
        date: prettyDate(r.date, ""),
        cover: localImage(r.cover, `/figma/research/report-${(i % 4) + 1}.png`),
      })),
    }));
  return { title: str(blockOf(raw).title, defaults.title), tabs: tabs.length > 0 ? tabs : defaults.tabs };
}

function toNews(raw: Json | undefined): NewsContent {
  if (!raw) return NEWS;
  const block = blockOf(raw);
  const stories = rowsOf(raw.items, ["title"]);
  const lead = stories.find((r) => r.isLead === true) ?? stories[0];
  if (!lead) return NEWS;
  const item = (r: Json) => ({
    title: String(r.title),
    timestamp: str(r.timestamp, ""),
    image: localImage(r.image, "") || undefined,
  });
  return {
    title: str(block.title, NEWS.title),
    subtext: str(block.subtitle, NEWS.subtext),
    lead: item(lead),
    items: stories.filter((r) => r !== lead).map(item),
  };
}

function toLearn(raw: Json | undefined): LearnContent {
  const defaults: LearnContent = {
    title: "Learn before you invest",
    tabs: LEARN_TABS.map((label) => ({ label, lessons: LESSONS })),
  };
  if (!raw) return defaults;
  const tabs = rows(raw.tabs)
    .filter((t) => typeof t.label === "string" && t.label.trim() !== "")
    .map((t) => ({
      label: String(t.label),
      lessons: rowsOf(t.lessons, ["title"]).map((r): Lesson & { image?: string } => ({
        title: String(r.title),
        duration: str(r.duration, ""),
        date: prettyDate(r.date, ""),
        /* A lesson plays only if the CMS gives it a link. */
        videoUrl: typeof r.href === "string" && r.href.trim() !== "" ? link(r.href, "") || undefined : undefined,
        image: localImage(r.thumbnail, "") || undefined,
      })),
    }));
  return { title: str(blockOf(raw).title, defaults.title), tabs: tabs.length > 0 ? tabs : defaults.tabs };
}

function toTestimonials(raw: Json | undefined): Testimonial[] {
  if (!raw) return TESTIMONIALS;
  const list = rowsOf(raw.items, ["quote"]).map((r) => ({ quote: String(r.quote), author: str(r.author, "") }));
  return list.length > 0 ? list : TESTIMONIALS;
}

export async function getHomeContent(): Promise<HomeContent> {
  const view = await getPageView("home");
  return {
    hero: toHero(sectionOf(view, "hero")?.hero as Json | undefined),
    bento: toBento(sectionOf(view, "bento")),
    offerings: toOfferings(sectionOf(view, "offerings")),
    purpose: toPurpose(sectionOf(view, "purpose")),
    platform: toPlatform(sectionOf(view, "platform")),
    research: toResearch(sectionOf(view, "research")),
    news: toNews(sectionOf(view, "news")),
    learn: toLearn(sectionOf(view, "learn")),
    testimonials: toTestimonials(sectionOf(view, "testimonials")),
    faq: toFaq(view),
    promo: toPromo(view),
    /* app-promo is special: the section itself always exists on the page, but
       the card should disappear (not fall back to placeholder copy) once its
       one banner is hidden or out of its schedule window. Every other
       MANAGED section still means "does the CMS have this section at all". */
    visible: Object.fromEntries(
      MANAGED.map((key) => (key === "app-promo" ? [key, isPromoVisible(view)] : [key, !view || view.section(key) !== null])),
    ) as HomeContent["visible"],
  };
}
