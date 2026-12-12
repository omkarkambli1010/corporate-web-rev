import AccessibilitySidebar from "@/components/accessibility/AccessibilitySidebar/AccessibilitySidebar";
import SalesforceChatbot from "@/components/common/SalesforceChatbot/SalesforceChatbot";
import CmsLiveRefresh from "@/components/common/CmsLiveRefresh/CmsLiveRefresh";
import Footer from "@/components/layout/Footer/Footer";
import Header from "@/components/layout/Header/Header";
import ValidationDataInitializer from "@/components/common/ValidationDataInitializer/ValidationDataInitializer";
import { isLocal, isProduction } from "@/config/app.config";
import { getSiteContent } from "@/server/cms/siteContent";

export default async function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const site = await getSiteContent();

  return (
    <>
      <ValidationDataInitializer />
      {isLocal && <CmsLiveRefresh />}
      <Header content={site.header} />
      <AccessibilitySidebar />

      <main id="main-content" tabIndex={-1}>
        {children}
      </main>

      <Footer content={site.footer} />
      {isProduction && <SalesforceChatbot />}
    </>
  );
}