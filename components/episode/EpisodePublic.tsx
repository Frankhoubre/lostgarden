"use client";

import Link from "next/link";
import { EpisodeWatchBlock } from "@/components/EpisodeWatchBlock";
import { useLocale } from "@/components/providers/LocaleProvider";
import { episodePageCopy, otherEpisode, type Episode } from "@/lib/episode";
import { localePath } from "@/lib/i18n/navigation";

type EpisodePublicProps = {
  episode: Episode;
};

export function EpisodePublic({ episode }: EpisodePublicProps) {
  const { locale, dict } = useLocale();
  const e = episodePageCopy(dict, episode);
  const other = otherEpisode(episode);
  const webtoonPath =
    episode.number === 1
      ? localePath(locale, "/webtoon/ep1-opening")
      : localePath(locale, "/webtoon");

  const relatedLinks = [
    { href: webtoonPath, label: dict.episode.readWebtoon },
    { href: localePath(locale, other.pathSuffix), label: e.otherEpisodeLink },
    { href: localePath(locale, "/process"), label: e.processLink },
    { href: localePath(locale, "/vision"), label: e.visionLink },
    { href: localePath(locale, "/press"), label: e.pressLink },
  ];

  return (
    <>
      <p className="text-ivory/80">{e.lead}</p>
      <EpisodeWatchBlock className="mt-8" episode={episode} />
      <section className="mt-12 border-t border-glow/20 pt-8">
        <h2 className="anime-heading font-display text-xl text-lily">
          {e.relatedHeading}
        </h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {relatedLinks.map((link, index) => (
            <li
              key={link.href}
              className={index === 0 ? "sm:col-span-2" : undefined}
            >
              <Link
                href={link.href}
                className="glass-card flex min-h-12 items-center justify-between gap-3 px-4 py-3 font-body text-sm font-medium text-cyan-pale/90 transition hover:text-lily sm:text-base"
              >
                <span>{link.label}</span>
                <span aria-hidden="true" className="text-magic">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
