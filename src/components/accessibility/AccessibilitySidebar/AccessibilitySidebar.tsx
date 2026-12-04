
"use client";

import { THEME_SWITCH_ENABLED } from "@/config/features.config";
import {
    DEFAULT_FONT_SIZE,
    MAX_FONT_SIZE,
    MIN_FONT_SIZE,
    useAccessibility,
    type DisplayPrefs,
    type Saturation,
} from "@/context/AccessibilityContext";
import {
    BigCursorIcon,
    ContrastIcon,
    HideImagesIcon,
    InvertIcon,
    LineHeightIcon,
    LinkIcon,
    MoonIcon,
    ResetAllIcon,
    SaturationIcon,
    SunIcon,
    TextSpacingIcon,
} from "./ToolIcons";
import { LargerTextIcon, ResetIcon, SmallerTextIcon } from "./TextSizeIcons";
import styles from "./AccessibilitySidebar.module.scss";

type ToggleKey = Exclude<keyof DisplayPrefs, "saturation">;

const TOOLS: { key: ToggleKey; label: string; Icon: () => React.JSX.Element }[] = [
    { key: "highContrast", label: "High contrast", Icon: ContrastIcon },
    { key: "invert", label: "Invert colours", Icon: InvertIcon },
    { key: "highlightLinks", label: "Highlight links", Icon: LinkIcon },
    { key: "textSpacing", label: "Text spacing", Icon: TextSpacingIcon },
    { key: "lineHeight", label: "Line height", Icon: LineHeightIcon },
    { key: "hideImages", label: "Hide images", Icon: HideImagesIcon },
    { key: "bigCursor", label: "Big cursor", Icon: BigCursorIcon },
];

const SATURATION_OPTIONS: { value: Saturation; label: string }[] = [
    { value: "normal", label: "Normal" },
    { value: "low", label: "Low" },
    { value: "high", label: "High" },
    { value: "gray", label: "Grayscale" },
];

export default function AccessibilitySidebar() {
    const {
        theme,
        fontSize,
        increaseFontSize,
        decreaseFontSize,
        resetFontSize,
        toggleTheme,
        prefs,
        setPref,
        resetAll,
    } = useAccessibility();

    const isDarkTheme = theme === "dark";
    const percent = Math.round((fontSize / DEFAULT_FONT_SIZE) * 100);

    /* A tile at its limit stays focusable, so keyboard users keep their
       place; aria-disabled says it will do nothing. */
    const sizeTiles = [
        { label: "Smaller text", Icon: SmallerTextIcon, run: decreaseFontSize, off: fontSize <= MIN_FONT_SIZE },
        { label: "Larger text", Icon: LargerTextIcon, run: increaseFontSize, off: fontSize >= MAX_FONT_SIZE },
        { label: "Default text", Icon: ResetIcon, run: resetFontSize, off: fontSize === DEFAULT_FONT_SIZE },
    ];

    return (
        <aside
            className={`offcanvas offcanvas-end ${styles.sidebarPanel}`}
            tabIndex={-1}
            id="accessibilityPanel"
            aria-labelledby="accessibilityPanelTitle"
        >
            <div className="offcanvas-header">
                <h2 className={`offcanvas-title h5 ${styles.sidebarTitle}`} id="accessibilityPanelTitle">
                    Accessibility Options
                </h2>

                <button
                    type="button"
                    className={`btn-close ${styles.closeButton}`}
                    data-bs-dismiss="offcanvas"
                    aria-label="Close accessibility options"
                />
            </div>

            <div className="offcanvas-body">
                <div className={styles.toolGrid}>
                    {sizeTiles.map(({ label, Icon, run, off }) => (
                        <button
                            key={label}
                            type="button"
                            className={styles.toolTile}
                            onClick={off ? undefined : run}
                            aria-disabled={off}
                        >
                            <span className={styles.toolIcon}>
                                <Icon />
                            </span>
                            <span className={styles.toolLabel}>{label}</span>
                            <span className={styles.toolState} aria-hidden="true">
                                {label === "Default text" || !off ? `${percent}%` : "Limit"}
                            </span>
                        </button>
                    ))}

                    {TOOLS.map(({ key, label, Icon }) => {
                        const on = prefs[key];
                        return (
                            <button
                                key={key}
                                type="button"
                                className={styles.toolTile}
                                aria-pressed={on}
                                onClick={() => setPref(key, !on)}
                            >
                                <span className={styles.toolIcon}>
                                    <Icon />
                                </span>
                                <span className={styles.toolLabel}>{label}</span>
                                <span className={styles.toolState} aria-hidden="true">
                                    {on ? "On" : "Off"}
                                </span>
                            </button>
                        );
                    })}

                    {THEME_SWITCH_ENABLED ? (
                        <button
                            type="button"
                            className={styles.toolTile}
                            onClick={toggleTheme}
                            aria-pressed={isDarkTheme}
                        >
                            <span className={styles.toolIcon}>
                                {isDarkTheme ? <MoonIcon /> : <SunIcon />}
                            </span>
                            <span className={styles.toolLabel}>Dark theme</span>
                            <span className={styles.toolState} aria-hidden="true">
                                {isDarkTheme ? "On" : "Off"}
                            </span>
                        </button>
                    ) : null}
                </div>

                <div className={styles.section}>
                    <h3 className={styles.sectionTitle}>
                        <span className={styles.titleIcon}><SaturationIcon /></span>
                        Saturation
                    </h3>

                    <div className={styles.segmented} role="group" aria-label="Saturation">
                        {SATURATION_OPTIONS.map(({ value, label }) => (
                            <button
                                key={value}
                                type="button"
                                className={styles.segment}
                                aria-pressed={prefs.saturation === value}
                                onClick={() => setPref("saturation", value)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                <p className="visually-hidden" role="status">
                    Current text size: {percent}%
                </p>

                <button type="button" className={styles.resetAll} onClick={resetAll}>
                    <ResetAllIcon />
                    <span>Reset all settings</span>
                </button>
            </div>
        </aside>
    );
}
