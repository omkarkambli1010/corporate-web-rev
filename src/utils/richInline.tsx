import type { ReactNode } from "react";

/**
 * The CMS's light markup — **bold**, *italic*, ***both***, [text](link) and
 * "- " bullets — turned into React elements. Never an HTML string, so nothing
 * an editor writes can become markup or script. Mirrors cms-website's
 * src/lib/richText.tsx; a paragraph with none of the marks renders as before.
 */

const SCHEMES = new Set(["http:", "https:", "mailto:", "tel:"]);

function isSafeHref(href: string): boolean {
  if (!href || /\s/.test(href) || /^[/\\]{2}/.test(href) || href.startsWith("/\\")) return false;
  try {
    return SCHEMES.has(new URL(href, "https://sbisecurities.in").protocol);
  } catch {
    return false;
  }
}

const INLINE = /\[([^\]]+)\]\(([^)]*)\)|\*\*\*([^*]+)\*\*\*|\*\*([^*]+)\*\*|\*([^*]+)\*/;

export function renderInline(text: string, key = "i"): ReactNode[] {
  const match = INLINE.exec(text);
  if (!match) return text ? [text] : [];

  const [whole, linkText, href, boldItalic, bold, italic] = match;
  const before = text.slice(0, match.index);
  const after = text.slice(match.index + whole.length);
  const id = `${key}-${match.index}`;

  const node =
    linkText !== undefined ? (
      isSafeHref(href) ? (
        <a key={id} href={href} target="_blank" rel="noopener noreferrer">
          {renderInline(linkText, id)}
        </a>
      ) : (
        whole
      )
    ) : boldItalic !== undefined ? (
      <strong key={id}>
        <em>{boldItalic}</em>
      </strong>
    ) : bold !== undefined ? (
      <strong key={id}>{renderInline(bold, id)}</strong>
    ) : (
      <em key={id}>{renderInline(italic, id)}</em>
    );

  return [...(before ? [before] : []), node, ...renderInline(after, `${id}a`)];
}

/** One paragraph per string; consecutive "- " strings form a bullet list. */
export function renderParagraphs(paragraphs: string[], paraClass?: string): ReactNode[] {
  const out: ReactNode[] = [];
  let items: ReactNode[] = [];

  const flush = () => {
    if (items.length === 0) return;
    out.push(
      <ul key={`ul-${out.length}`} className={paraClass}>
        {items}
      </ul>,
    );
    items = [];
  };

  paragraphs.forEach((paragraph, index) => {
    const bullet = /^\s*-\s+(.*)$/.exec(paragraph);
    if (bullet) {
      items.push(<li key={index}>{renderInline(bullet[1], `b${index}`)}</li>);
      return;
    }
    flush();
    out.push(
      <p key={`p-${index}`} className={paraClass}>
        {renderInline(paragraph, `p${index}`)}
      </p>,
    );
  });

  flush();
  return out;
}
