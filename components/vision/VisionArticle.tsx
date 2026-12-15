import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n/config";
import { localePath } from "@/lib/i18n/navigation";
import type { VisionArticle, VisionSection } from "@/lib/vision-article";

const inlineLinkClass =
  "text-cyan-pale/90 underline underline-offset-4 transition hover:text-magic focus:outline-none focus-visible:ring-2 focus-visible:ring-glow/60 rounded-sm";

const INLINE_LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/**
 * Renders `[label](href)` inside a paragraph as a link. Absolute URLs open in a
 * new tab (followed, `rel="noopener"`); paths such as `/process` get the locale prefix.
 */
function InlineText({ text, locale }: { text: string; locale?: Locale }) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE_LINK)) {
    const [whole, label, href] = match;
    const start = match.index ?? 0;
    if (start > last) parts.push(text.slice(last, start));
    parts.push(
      href.startsWith("http") ? (
        <a key={start} href={href} target="_blank" rel="noopener" className={inlineLinkClass}>
          {label}
        </a>
      ) : (
        <Link key={start} href={locale ? localePath(locale, href) : href} className={inlineLinkClass}>
          {label}
        </Link>
      ),
    );
    last = start + whole.length;
  }
  if (last === 0) return text;
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

export function VisionBlock({ section, locale }: { section: VisionSection; locale?: Locale }) {
  const bodyClass = section.heading ? "mt-3 space-y-3" : "space-y-3";

  return (
    <section>
      {section.heading ? (
        <h2 className="anime-heading font-display text-xl text-lily sm:text-2xl">
          {section.heading}
        </h2>
      ) : null}
      <div className={bodyClass}>
        {section.paragraphs?.map((paragraph) => (
          <p key={paragraph}>
            <InlineText text={paragraph} locale={locale} />
          </p>
        ))}
        {section.list ? (
          <ul className="list-disc space-y-2 pl-5 text-ivory/80">
            {section.list.map((item) => (
              <li key={item}>
                <InlineText text={item} locale={locale} />
              </li>
            ))}
          </ul>
        ) : null}
        {section.trailingParagraphs?.map((paragraph) => (
          <p key={paragraph}>
            <InlineText text={paragraph} locale={locale} />
          </p>
        ))}
        {section.callouts ? (
          <div className="space-y-2 border-l-2 border-glow/40 py-1 pl-5">
            {section.callouts.map((line) => (
              <p
                key={line}
                className="font-display text-base font-medium text-cyan-pale/95 sm:text-lg"
              >
                {line}
              </p>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

type VisionArticleProps = {
  article: VisionArticle;
  siteName: string;
  /** Prefixes the internal links written inline in the paragraphs. */
  locale?: Locale;
};

export function VisionArticle({ article, siteName, locale }: VisionArticleProps) {
  return (
    <>
      <p className="font-display text-lg text-cyan-pale/90 sm:text-xl">
        {siteName}
      </p>
      <p className="mt-2 text-ivory/60">{article.byline}</p>
      {article.sections.map((section, index) => (
        <VisionBlock key={section.heading ?? `intro-${index}`} section={section} locale={locale} />
      ))}
    </>
  );
}
