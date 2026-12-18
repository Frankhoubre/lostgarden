"use client";

import { useState } from "react";

type TikTokFacadeProps = {
  embedUrl: string;
  title: string;
  loadLabel: string;
  statsSummary?: string;
};

export function TikTokFacade({
  embedUrl,
  title,
  loadLabel,
  statsSummary,
}: TikTokFacadeProps) {
  const [active, setActive] = useState(false);

  return (
    <div className="press-tiktok-frame trailer-frame relative w-full overflow-hidden rounded-2xl">
      {active ? (
        <iframe
          src={embedUrl}
          title={title}
          allow="encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          className="press-tiktok-embed w-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setActive(true)}
          aria-label={`${loadLabel}: ${title}`}
          className="press-tiktok-embed group relative flex w-full cursor-pointer flex-col items-center justify-center gap-4 bg-gradient-to-b from-cavern/85 via-abyss/95 to-abyss px-6 py-10 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-mushroom-glow focus-visible:ring-offset-2 focus-visible:ring-offset-abyss"
        >
          <span
            className="flex h-16 w-16 items-center justify-center rounded-full border border-cyan-pale/40 bg-cavern/75 text-cyan-pale shadow-[0_0_28px_rgba(56,189,248,0.28)] backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:border-cyan-pale/75 group-hover:text-lily group-hover:shadow-[0_0_40px_rgba(125,223,255,0.45)]"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7">
              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.26 8.26 0 0 0 4.76 1.5v-3.4a4.85 4.85 0 0 1-1-.28z" />
            </svg>
          </span>
          <span className="font-body text-sm font-medium text-ivory/85">
            {title}
          </span>
          {statsSummary ? (
            <span className="font-body text-xs text-cyan-pale/70">
              {statsSummary}
            </span>
          ) : null}
          <span className="btn-secondary min-h-11 px-4 py-2 text-xs">
            {loadLabel}
          </span>
        </button>
      )}
    </div>
  );
}
