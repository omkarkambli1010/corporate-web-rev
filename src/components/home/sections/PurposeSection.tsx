"use client";

import Image from "next/image";
import { useState } from "react";

import SbButton from "@/components/ui/SbButton";
import SectionHead from "@/components/ui/SectionHead";
import { PURPOSE as DEFAULT_PURPOSE } from "@/constants/sbi-home";
import useMediaQuery, { MOBILE_QUERY } from "@/utils/useMediaQuery";
import styles from "./purpose.module.scss";

/**
 * Invest with a purpose — desktop 1:58702, mobile 1:92738.
 *
 * The 1440 frame sets the four goals side by side, every one of them open.
 * The 360 frame — Plan Your Future Listing 1:92740 — keeps one open and
 * collapses the rest to a titled row with a plus, so the section fits the
 * 527 it is given rather than running for four screens. Tapping a plus swaps
 * the open goal with Smart Animate, linear over 300ms; the reveal wrappers
 * below carry that height change.
 */
export default function PurposeSection({ content: PURPOSE = DEFAULT_PURPOSE }: { content?: typeof DEFAULT_PURPOSE }) {
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const [openSlug, setOpenSlug] = useState(PURPOSE.cards[0]?.slug ?? "");

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <SectionHead
          title={PURPOSE.title}
          subtext={PURPOSE.subtext}
          href="#goals"
          hrefLabel="All investment goals"
        />

        <ul className={styles.grid}>
          {PURPOSE.cards.map((card) => {
            const open = !isMobile || card.slug === openSlug;

            return (
              <li
                key={card.slug}
                className={`${styles.card} ${open ? "" : styles.collapsed}`}
              >
                <div className={styles.reveal}>
                  <div className={styles.revealInner}>
                    <Image
                      className={styles.art}
                      src={`/figma/purpose/${card.slug}.png`}
                      alt=""
                      aria-hidden="true"
                      width={620}
                      height={348}
                      sizes="(max-width: 767px) 100vw, 310px"
                    />
                  </div>
                </div>

                <div className={styles.cardHead}>
                  <h3 className={styles.cardTitle}>{card.title}</h3>
                  {/* Buttons I1:92740;1930:49483;1930:49451 — a 40-wide toggle
                      carrying a 16px plus, drawn only on the 360 frame. */}
                  <button
                    type="button"
                    className={styles.toggle}
                    aria-expanded={open}
                    aria-controls={`purpose-${card.slug}`}
                    onClick={() => setOpenSlug(card.slug)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/figma/faq/plus.svg"
                      alt=""
                      width={16}
                      height={16}
                    />
                    <span className="visually-hidden">{card.title}</span>
                  </button>
                </div>

                <div className={styles.reveal} inert={!open}>
                  <div className={styles.revealInner}>
                    <div id={`purpose-${card.slug}`} className={styles.body}>
                      <p className={styles.lede}>{card.lede}</p>
                      <ul className={styles.points}>
                        {card.points.map((point) => (
                          <li key={point}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              className={styles.tick}
                              src="/figma/purpose/tick.svg"
                              alt=""
                              width={16}
                              height={16}
                            />
                            {point}
                          </li>
                        ))}
                      </ul>
                      <SbButton block>{card.cta}</SbButton>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
