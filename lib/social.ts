import type { Locale } from "@/lib/i18n/config";

export const SOCIAL_LINKS = {
  youtube: "https://www.youtube.com/@lostgardenanime",
  instagram: "https://www.instagram.com/lostgarden.world",
  tiktok: "https://www.tiktok.com/@lostgarden.world",
} as const;

/**
 * Reference database entries for the series. Used in the TVSeries `sameAs`
 * so Google and answer engines resolve the site and those entries to the
 * same work. Add AniList, MyAnimeList and ANN here once their entries exist.
 */
export const DATABASE_LINKS = {
  imdb: "https://www.imdb.com/title/tt43459291/",
  tmdb: "https://www.themoviedb.org/tv/325287",
  wikidata: "https://www.wikidata.org/wiki/Q140266760",
  thetvdb: "https://thetvdb.com/series/lost-garden",
  filmfreeway: "https://filmfreeway.com/lost-garden-frank-houbre-screenweaver",
} as const;

/** Wikidata item and public creator profile used in Person `sameAs` markup. */
export const CREATOR_WIKIDATA = "https://www.wikidata.org/wiki/Q139094807";
export const CREATOR_FILMFREEWAY = "https://filmfreeway.com/FrankHOUBRE";

/**
 * ScreenWeaver, the tool the series is written and produced in. Linked from
 * the footer and the press kit, on the localized home when one exists.
 */
const SCREENWEAVER_HOME = "https://www.screenweaver.ai";

export function screenweaverUrl(locale: Locale): string {
  return locale === "en" ? `${SCREENWEAVER_HOME}/` : `${SCREENWEAVER_HOME}/${locale}`;
}
