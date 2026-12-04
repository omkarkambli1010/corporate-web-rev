/* Icons for the accessibility tool tiles. Decorative: every tile has a text label. */
const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

/** Half-filled circle. */
export const ContrastIcon = () => (
  <svg {...base}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
  </svg>
);

/** Two arrows swapping. */
export const InvertIcon = () => (
  <svg {...base}>
    <path d="M7 4L3.5 7.5 7 11M3.5 7.5H15a5 5 0 0 1 5 5" />
    <path d="M17 20l3.5-3.5L17 13M20.5 16.5H9a5 5 0 0 1-5-5" />
  </svg>
);

/** Water drop. */
export const SaturationIcon = () => (
  <svg {...base}>
    <path d="M12 3s6.5 6.4 6.5 11A6.5 6.5 0 0 1 5.5 14C5.5 9.4 12 3 12 3z" />
    <path d="M9 14.5a3 3 0 0 0 3 3" />
  </svg>
);

/** Chain link with a spark. */
export const LinkIcon = () => (
  <svg {...base}>
    <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
    <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
  </svg>
);

/** Letters with a spacing bracket underneath. */
export const TextSpacingIcon = () => (
  <svg {...base}>
    <path d="M5 4l3 8 3-8M3.5 9.5h9" transform="translate(0 0)" />
    <path d="M16 4v8M16 4h4M16 8h3.5" />
    <path d="M3 17h18M3 15v4M21 15v4" />
  </svg>
);

/** Text lines with vertical arrows. */
export const LineHeightIcon = () => (
  <svg {...base}>
    <path d="M6 4v16M3.5 6.5L6 4l2.5 2.5M3.5 17.5L6 20l2.5-2.5" />
    <path d="M13 6h8M13 12h8M13 18h8" />
  </svg>
);

/** Picture frame with a strike. */
export const HideImagesIcon = () => (
  <svg {...base}>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="M21 16l-4.5-4.5L8 20" />
    <path d="M3 3l18 18" />
  </svg>
);

/** Large pointer arrow. */
export const BigCursorIcon = () => (
  <svg {...base}>
    <path d="M5 3l14 9.5-6.2 1.3 3.4 6.2-2.8 1.5-3.4-6.2L5 19z" fill="currentColor" fillOpacity="0.15" />
  </svg>
);

/** Circular arrow: put everything back. */
export const ResetAllIcon = () => (
  <svg {...base}>
    <path d="M4 12a8 8 0 1 0 2.6-5.9" />
    <path d="M4 4v4.5h4.5" />
  </svg>
);

export const SunIcon = () => (
  <svg {...base}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
  </svg>
);

export const MoonIcon = () => (
  <svg {...base}>
    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
  </svg>
);
