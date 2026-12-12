import { inter, poppins } from "@/components/ui/sb-fonts";
import { getHomeContent } from "@/server/cms/homeContent";

import HeroSection from "./sections/HeroSection";
import MarketPulse from "./sections/MarketPulse";
import BentoSection from "./sections/BentoSection";
import IposSection from "./sections/IposSection";
import OfferingsSection from "./sections/OfferingsSection";
import PurposeSection from "./sections/PurposeSection";
import PlatformSection from "./sections/PlatformSection";
import ResearchSection from "./sections/ResearchSection";
import NewsSection from "./sections/NewsSection";
import LearnSection from "./sections/LearnSection";
import TestimonialsSection from "./sections/TestimonialsSection";
import PricingSection from "./sections/PricingSection";
import FaqSection from "./sections/FaqSection";
import AppPromo from "./sections/AppPromo";
import StickyNudge from "./sections/StickyNudge";

import "./sbi-home.scss";

/**
 * SBI Securities pre-login home page, in the section order of the Figma
 * sources — HomePage - Desktop 1:56197 and HomePage - Mobile 0:33273.
 */
export default async function HomeComponent() {
  const content = await getHomeContent();
  return (
    <div className={`sb-scope sb-home ${poppins.variable} ${inter.variable}`}>
      {content.visible.hero && <HeroSection content={content.hero} />}
      <MarketPulse />
      {content.visible.bento && <BentoSection content={content.bento} />}
      <IposSection />
      {content.visible.offerings && <OfferingsSection content={content.offerings} />}
      {content.visible.purpose && <PurposeSection content={content.purpose} />}
      {content.visible.platform && <PlatformSection content={content.platform} />}
      {content.visible.research && <ResearchSection content={content.research} />}
      {content.visible.news && <NewsSection content={content.news} />}
      {content.visible.learn && <LearnSection content={content.learn} />}
      {content.visible.testimonials && <TestimonialsSection content={content.testimonials} />}
      <PricingSection />
      {content.visible.faq && <FaqSection content={content.faq} />}
      {content.visible["app-promo"] && <AppPromo content={content.promo} />}
      <StickyNudge />
    </div>
  );
}
