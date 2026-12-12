"use client";

import { useState } from "react";
import Link from "next/link";

import type { FooterGroup } from "@/types/pages";
import useMediaQuery, { MOBILE_QUERY } from "@/utils/useMediaQuery";
import RiveAnimation from "@/components/ui/rive/RiveAnimation";
import styles from "./Footer.module.scss";

interface FooterLinkGroupProps {
  group: FooterGroup;
  /** `Footer accordian` keeps the first two groups open in the 360 frame. */
  defaultOpen?: boolean;
}

/**
 * Footer accordian I0:66328;18333:22243.
 *
 * The 1440 footer sets every group out in full across five columns; the 360
 * footer stacks them and closes all but the first two behind a chevron, so
 * the nine headings stay reachable without nine screens of links. Above 768
 * the heading is plain text again and there is nothing to toggle.
 */
export default function FooterLinkGroup({
  group,
  defaultOpen = false,
}: FooterLinkGroupProps) {
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const [open, setOpen] = useState(defaultOpen);
  const expanded = !isMobile || open;
  const id = `footer-${group.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <div className={`${styles.group} ${expanded ? "" : styles.groupClosed}`}>
      <h2 className={styles.groupHeading}>
        {isMobile ? (
          <button
            type="button"
            className={styles.groupToggle}
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => setOpen((current) => !current)}
          >
            {group.title}
            {/* Rive slot `chevron`, driven by `open`; the rotating SVG until supplied. */}
            <RiveAnimation
              slot="chevron"
              values={{ open: expanded }}
              className={styles.riveChevron}
              fallback={
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className={styles.chevron}
                  src="/figma/footer/chevron.svg"
                  alt=""
                  width={18}
                  height={18}
                />
              }
            />
          </button>
        ) : (
          group.title
        )}
      </h2>

      {/* The 360 frame sets the ten Trade & Invest labels in two columns
          rather than one ten-deep list; the short groups stay single. */}
      <ul
        id={id}
        className={`${styles.groupLinks} ${group.links.length > 6 ? styles.groupLinksSplit : ""}`}
      >
        {group.links.map((item, i) => (
          <li key={`${i}-${item.label}`}>
            <Link
              href={item.href}
              className={styles.link}
              target={item.newTab ? "_blank" : undefined}
              rel={item.newTab ? "noopener noreferrer" : undefined}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
