"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLocale } from "@/components/providers/LocaleProvider";
import {
  gifPreviewUrl,
  gifUrl,
  stickerUrl,
  type Sticker,
  type StickerGif,
} from "@/lib/stickers";

const COPY_FEEDBACK_MS = 2000;

const SMALL_BUTTON =
  "min-h-11 w-full px-3 py-2 text-center text-xs leading-tight tracking-[0.08em]";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers, or a page without clipboard permission: fall back below.
  }
  try {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    const ok = document.execCommand("copy");
    field.remove();
    return ok;
  } catch {
    return false;
  }
}

function CopyLinkButton({ path }: { path: string }) {
  const { dict } = useLocale();
  const copy = dict.stickers;
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function onCopy() {
    const ok = await copyText(new URL(path, window.location.origin).href);
    setStatus(ok ? "copied" : "failed");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), COPY_FEEDBACK_MS);
  }

  const label =
    status === "copied"
      ? copy.copied
      : status === "failed"
        ? copy.copyFailed
        : copy.copyLink;

  return (
    <button
      type="button"
      onClick={onCopy}
      className={`btn-secondary ${SMALL_BUTTON} ${
        status === "copied" ? "border-magic/70 text-lily" : ""
      }`.trim()}
    >
      <span aria-live="polite">{label}</span>
    </button>
  );
}

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Looping MP4 preview that only loads and plays while it is on screen. */
function GifPreview({ gif }: { gif: StickerGif }) {
  const { dict } = useLocale();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [seen, setSeen] = useState(false);
  const [visible, setVisible] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false,
  );
  const [userPaused, setUserPaused] = useState<boolean | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // React does not always reflect `muted` as an attribute, and autoplay needs it.
    video.muted = true;
    const observer = new IntersectionObserver(
      (entries) => {
        // A fast scroll can queue several entries: the last one is the current state.
        const entry = entries[entries.length - 1];
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.15 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const isPlaying = userPaused !== null ? !userPaused : !reducedMotion;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !seen) return;
    if (visible && isPlaying) {
      video.play().catch(() => {
        // Autoplay refused (power saving, data saver): the first frame stays.
      });
    } else {
      video.pause();
    }
  }, [seen, visible, isPlaying]);

  function togglePlayback() {
    setUserPaused((prev) => {
      const currentlyPlaying = prev !== null ? !prev : !reducedMotion;
      return currentlyPlaying;
    });
  }

  return (
    <div
      className="relative w-full overflow-hidden border-b border-glow/20 bg-abyss/70"
      style={{ aspectRatio: `${gif.width} / ${gif.height}` }}
    >
      <video
        ref={videoRef}
        src={seen ? gifPreviewUrl(gif.slug) : undefined}
        autoPlay={!reducedMotion}
        muted
        loop
        playsInline
        preload="metadata"
        onCanPlay={(e) => {
          // play() can be refused while the file is still loading: try again once it can play.
          if (visible && isPlaying) e.currentTarget.play().catch(() => {});
        }}
        aria-label={gif.title}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <button
        type="button"
        onClick={togglePlayback}
        aria-pressed={!isPlaying}
        aria-label={`${isPlaying ? dict.stickers.pausePreview : dict.stickers.playPreview}: ${gif.title}`}
        className="absolute right-2 top-2 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-glow/35 bg-abyss/80 text-cyan-pale backdrop-blur-md transition hover:border-cyan-pale/70 hover:text-lily focus:outline-none focus-visible:ring-2 focus-visible:ring-mushroom-glow after:absolute after:-inset-1.5 after:content-['']"
      >
        {isPlaying ? (
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
            <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 h-3.5 w-3.5" aria-hidden="true">
            <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11-6.86a1 1 0 0 0 0-1.7l-11-6.86A1 1 0 0 0 8 5.14z" />
          </svg>
        )}
      </button>
    </div>
  );
}

export function GifGrid({ gifs }: { gifs: readonly StickerGif[] }) {
  const { dict } = useLocale();
  const copy = dict.stickers;

  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {gifs.map((gif) => (
        <li key={gif.slug} className="glass-card flex flex-col overflow-hidden">
          <GifPreview gif={gif} />
          <div className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
            <h3 className="font-body text-sm font-medium leading-snug text-ivory/90 sm:text-base">
              {gif.title}
            </h3>
            <div className="mt-auto flex flex-col gap-2">
              <a
                href={gifUrl(gif.slug)}
                download={`${gif.slug}.gif`}
                className={`btn-primary ${SMALL_BUTTON}`}
              >
                {copy.downloadGif}
              </a>
              <CopyLinkButton path={gifUrl(gif.slug)} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function StickerGrid({ stickers }: { stickers: readonly Sticker[] }) {
  const { dict } = useLocale();
  const copy = dict.stickers;

  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {stickers.map((sticker) => (
        <li key={sticker.slug} className="glass-card flex flex-col overflow-hidden">
          <div className="relative aspect-square w-full border-b border-glow/20 bg-abyss/40">
            <Image
              src={stickerUrl(sticker.slug)}
              alt={sticker.title}
              fill
              unoptimized
              loading="lazy"
              className="object-contain p-4"
              sizes="(max-width: 768px) 50vw, 25vw"
            />
          </div>
          <div className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
            <h3 className="font-body text-sm font-medium leading-snug text-ivory/90 sm:text-base">
              {sticker.title}
            </h3>
            <a
              href={stickerUrl(sticker.slug)}
              download={`${sticker.slug}.webp`}
              className={`btn-secondary mt-auto ${SMALL_BUTTON}`}
            >
              {copy.downloadSticker}
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}
