"use client";

import { YouTubeFacade } from "@/components/media/YouTubeFacade";
import { useLocale } from "@/components/providers/LocaleProvider";
import {
  episodeCopy,
  LATEST_EPISODE,
  type Episode,
} from "@/lib/episode";

type EpisodeWatchBlockProps = {
  className?: string;
  /** Defaults to the most recent episode. */
  episode?: Episode;
  /** Defaults to "Lost Garden · <episode label>". */
  title?: string;
  id?: string;
  compact?: boolean;
};

export function EpisodeWatchBlock({
  className = "",
  episode = LATEST_EPISODE,
  title,
  id,
  compact = false,
}: EpisodeWatchBlockProps) {
  const { dict } = useLocale();
  const copy = episodeCopy(dict, episode);
  const frameTitle = title ?? `${dict.common.siteName} · ${copy.label} · ${copy.title}`;

  return (
    <div id={id} className={className}>
      <YouTubeFacade
        youtubeId={episode.youtubeId}
        title={frameTitle}
        playLabel={dict.episode.playVideo}
        badge={copy.label}
        priority={compact}
      />
      <p
        className={`text-center font-body font-medium leading-relaxed text-ivory/85 ${
          compact ? "mt-3 text-xs sm:text-sm" : "mt-5 text-sm sm:text-base"
        }`}
      >
        {dict.episode.youtubeEngagement}
      </p>
      <div className={`flex justify-center ${compact ? "mt-3" : "mt-5"}`}>
        <a
          href={episode.watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary"
        >
          {dict.episode.openOnYouTube}
        </a>
      </div>
    </div>
  );
}
