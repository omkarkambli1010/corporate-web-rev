import type { AboutAward } from "@/types/pages";
import AboutDetail from "./AboutDetail";

/** An award's own page, /about/awards/[slug]. */
export default function AwardDetail({ award }: { award: AboutAward }) {
  return (
    <AboutDetail
      title={award.title}
      heading={award.detailHeading}
      text={award.text}
      image={award.detailImage}
      logo={award.logo}
      body={award.body}
      trail={[
        { label: "Home", href: "/" },
        { label: "About us", href: "/about" },
        { label: award.title },
      ]}
    />
  );
}
