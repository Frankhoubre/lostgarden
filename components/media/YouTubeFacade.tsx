"use client";

import { useState } from "react";

type YouTubeFacadeProps = {
  youtubeId: string;
  title: string;
  playLabel: string;
  badge?: string;
  priority?: boolean;
};

export function YouTubeFacade({
  youtubeId,
  title,
  playLabel,
  badge,
  priority = false,
}: YouTubeFacadeProps) {
  const [active, setActive] = useState(false);
  const [fallbackThumb, setFallbackThumb] = useState(false);

  const thumbUrl = fallbackThumb
    ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
    : `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`;

  return (
    <div className="trailer-frame relative aspect-video w-full overflow-hidden rounded-2xl">
      {active ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setActive(true)}
          aria-label={`${playLabel}: ${title}`}
          className="group relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden bg-abyss text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-mushroom-glow focus-visible:ring-offset-2 focus-visible:ring-offset-abyss"
        >
          {/* External YouTube thumbnail: plain <img> keeps static host config untouched and handles 404 fallback cleanly. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={thumbUrl}
            alt={title}
            width={1280}
            height={720}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={priority ? "high" : undefined}
            onError={() => {
              if (!fallbackThumb) setFallbackThumb(true);
            }}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <span
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-abyss/85 via-abyss/20 to-abyss/35 transition-opacity duration-300 group-hover:opacity-90"
            aria-hidden="true"
          />
          <span
            className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border border-cyan-pale/45 bg-abyss/70 text-lily shadow-[0_0_32px_rgba(56,189,248,0.35)] backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:border-cyan-pale/80 group-hover:bg-cavern/85 group-hover:shadow-[0_0_48px_rgba(125,223,255,0.55)] sm:h-20 sm:w-20"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="ml-1 h-7 w-7 sm:h-8 sm:w-8"
            >
              <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11-6.86a1 1 0 0 0 0-1.7l-11-6.86A1 1 0 0 0 8 5.14z" />
            </svg>
          </span>
          <span className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 flex items-end justify-between gap-3 sm:bottom-4 sm:left-4 sm:right-4">
            <span className="min-w-0">
              {badge ? (
                <span className="anime-label mb-1 block font-display text-[0.65rem] tracking-[0.16em] text-cyan-pale/85 sm:text-xs">
                  {badge}
                </span>
              ) : null}
              <span className="block truncate font-body text-xs font-semibold text-lily/95 drop-shadow sm:text-sm">
                {title}
              </span>
            </span>
            <span className="anime-label shrink-0 rounded-full border border-glow/35 bg-abyss/80 px-3 py-1 font-display text-[0.65rem] tracking-[0.14em] text-cyan-pale backdrop-blur-sm">
              {playLabel}
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
