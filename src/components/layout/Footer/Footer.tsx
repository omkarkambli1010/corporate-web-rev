import { Fragment } from "react";
import Link from "next/link";
import { Inter, Poppins } from "next/font/google";

import type { FooterContent } from "@/types/pages";
import FooterLinkGroup from "./FooterLinkGroup";
import styles from "./Footer.module.scss";

/* The footer renders on every marketing route, while the Poppins/Inter that
   `sbi-home.scss` loads reach only the routes rendering HomeComponent. It
   therefore carries its own copies rather than inheriting the root layout's
   Open Sans — next/font dedupes identical requests, so the home page, which
   asks for the same two families, pays nothing extra. */
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--footer-font-inter",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  variable: "--footer-font-poppins",
});

/** Footer — Figma `Footer` 0:64968, Pre-Login Home Page Sprint 2. */
export default function Footer({ content }: Readonly<{ content: FooterContent }>) {
  return (
    <footer className={`${styles.siteFooter} ${inter.variable} ${poppins.variable}`}>
      <div className={styles.inner}>
        <div className={styles.band}>
          <div className={styles.top}>
            <div className={styles.contact}>
            <Link href="/" className={styles.logo} aria-label={`${content.brandName} home`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={content.logo} alt={content.brandName} />
            </Link>

            <address className={styles.address}>{content.address}</address>

            <p className={styles.contactLine}>
              <span className={styles.contactLabel}>Call:</span>
              <a href={`tel:${content.phone.split("/")[0].replace(/\s/g, "")}`}>{content.phone}</a>
            </p>

            <p className={styles.contactLine}>
              <span className={styles.contactLabel}>E-mail:</span>
              <a href={`mailto:${content.email}`}>{content.email}</a>
            </p>

            <div className={styles.social}>
              <span className={styles.contactLabel}>{content.connectLabel}</span>
              <ul className={styles.socialList}>
                {content.socials.map((s, i) => (
                  <li key={`${i}-${s.label}`}>
                    <a
                      href={s.href}
                      className={styles.socialLink}
                      target={s.newTab ? "_blank" : undefined}
                      rel={s.newTab ? "noopener noreferrer" : undefined}
                      aria-label={s.label}
                    >
                      {/* An entry added without an icon shows its name instead. */}
                      {s.icon ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={s.icon} alt="" width={24} height={24} />
                      ) : (
                        s.label
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {content.utility.map((item, i) => (
              <Link
                key={`${i}-${item.label}`}
                href={item.href}
                /* No /support page yet: prefetching it logs a 404. */
                prefetch={false}
                className={styles.support}
                target={item.newTab ? "_blank" : undefined}
                rel={item.newTab ? "noopener noreferrer" : undefined}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/figma/footer/headset.svg" alt="" width={16} height={16} />
                {item.label}
              </Link>
            ))}
          </div>

            <div className={styles.primaryGroups}>
              {content.primary.map((group, i) => (
                <FooterLinkGroup key={`${i}-${group.title}`} group={group} defaultOpen />
              ))}
            </div>
          </div>
        </div>

        <hr className={`${styles.rule} ${styles.ruleUpper}`} />

        <div className={styles.band}>
          <div className={styles.columns}>
            {content.columns.map((column, i) => (
              <div className={styles.column} key={i}>
                {column.map((group, j) => (
                  <FooterLinkGroup key={`${j}-${group.title}`} group={group} />
                ))}
              </div>
            ))}
          </div>
        </div>

        <hr className={`${styles.rule} ${styles.ruleLower}`} />

        <div className={styles.band}>
          <div className={styles.stocks}>
            <h2 className={styles.stocksHeading}>{content.stocksHeading}</h2>
          <ul className={styles.letters}>
            {content.letters.map((letter, i) => (
              <li key={`${i}-${letter.label}`}>
                <Link
                  href={letter.href}
                  className={styles.letter}
                  aria-label={`Stocks starting with ${letter.label}`}
                >
                  {letter.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <ul className={styles.chips}>
          {content.stockLinks.map((item, i) => (
            <li key={`${i}-${item.label}`}>
              <Link href={item.href} className={styles.chip} title={item.label}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className={styles.legal}>
          <p className={styles.legalTight}>
            {content.legal.registration.map((line, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {line}
              </Fragment>
            ))}
          </p>
          {content.legal.paragraphs.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
