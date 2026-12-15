import type { AboutActivity } from "@/types/pages";
import AboutDetail from "./AboutDetail";

/** A CSR activity's own page, /about/csr/[slug]. */
export default function CsrDetail({ activity }: { activity: AboutActivity }) {
  /* Without a page photo, the card's own photo (its top layer) is shown. */
  const photo = activity.detailImage || activity.layers[activity.layers.length - 1] || "";
  return (
    <AboutDetail
      title={activity.title}
      heading={activity.detailHeading}
      text={activity.text}
      image={photo}
      body={activity.body}
      trail={[
        { label: "Home", href: "/" },
        { label: "About us", href: "/about" },
        { label: activity.title },
      ]}
    />
  );
}
