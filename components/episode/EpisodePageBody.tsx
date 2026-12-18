import { EpisodePublic } from "@/components/episode/EpisodePublic";
import { LegalPageShell } from "@/components/legal/LegalPageShell";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  episodeMetaCopy,
  episodePageCopy,
  episodeThumbnailUrl,
  type Episode,
} from "@/lib/episode";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { localePath } from "@/lib/i18n/navigation";
import {
  breadcrumbJsonLd,
  buildPageMetadata,
  episodeJsonLd,
  episodeVideoJsonLd,
  webPageJsonLd,
} from "@/lib/seo";

/** Shared metadata for every public episode page. */
export async function buildEpisodeMetadata(locale: Locale, episode: Episode) {
  const dict = await getDictionary(locale);
  const meta = episodeMetaCopy(dict, episode);

  return buildPageMetadata({
    locale,
    title: meta.title,
    description: meta.description,
    path: localePath(locale, episode.pathSuffix),
    pathSuffix: episode.pathSuffix,
    absoluteTitle: true,
    // Each episode shares its own frame instead of the site-wide image.
    ogImage: episodeThumbnailUrl(episode),
    ogImageWidth: 1280,
    ogImageHeight: 720,
    ogImageAlt: meta.title,
  });
}

type EpisodePageBodyProps = {
  locale: Locale;
  episode: Episode;
};

/** Shared body for every public episode page. */
export async function EpisodePageBody({
  locale,
  episode,
}: EpisodePageBodyProps) {
  const dict = await getDictionary(locale);
  const copy = episodePageCopy(dict, episode);
  const meta = episodeMetaCopy(dict, episode);
  const episodePath = localePath(locale, episode.pathSuffix);

  const breadcrumbs = [
    { name: copy.breadcrumbHome, path: localePath(locale, "/") },
    { name: copy.breadcrumbEpisode, path: episodePath },
  ] as const;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={webPageJsonLd({
          locale,
          name: copy.headline,
          description: meta.description,
          path: episodePath,
        })}
      />
      <JsonLd
        data={episodeJsonLd({
          locale,
          episode,
          name: copy.headline,
          description: meta.description,
          videoName: meta.title,
        })}
      />
      <JsonLd
        data={episodeVideoJsonLd({
          locale,
          episode,
          name: meta.title,
          description: meta.description,
        })}
      />
      <LegalPageShell title={copy.headline}>
        <EpisodePublic episode={episode} />
      </LegalPageShell>
    </>
  );
}
