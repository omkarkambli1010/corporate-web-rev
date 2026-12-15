import Breadcrumbs from "@/components/ui/Breadcrumbs";
import SbScope from "@/components/ui/SbScope";
import SectionTitle from "@/components/ui/SectionTitle";
import { renderParagraphs } from "@/utils/richInline";
import styles from "./awardDetail.module.scss";

export interface AboutDetailProps {
  title: string;
  heading: string;
  /** Short line under the heading. */
  text: string;
  image: string;
  /** Shown instead of the image when there is none. */
  logo?: string;
  body: string[];
  trail: readonly { label: string; href?: string }[];
}

/** An About child page — an award's or a CSR activity's — whose text is written in the CMS. */
export default function AboutDetail({ title, heading, text, image, logo, body, trail }: AboutDetailProps) {
  return (
    <SbScope>
      <section className={styles.banner}>
        <div className={styles.inner}>
          <Breadcrumbs items={trail} />
          <SectionTitle as="h1" size="page">{heading || title}</SectionTitle>
          {text ? <p className={styles.lead}>{text}</p> : null}
        </div>
      </section>

      <section className={styles.detail}>
        <div className={styles.inner}>
          {image ? (
            <span className={styles.photo}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt={heading || title} />
            </span>
          ) : null}
          {logo && !image ? (
            <span className={styles.logo}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo} alt="" />
            </span>
          ) : null}
          <div className={styles.body}>{renderParagraphs(body, styles.para)}</div>
        </div>
      </section>
    </SbScope>
  );
}
