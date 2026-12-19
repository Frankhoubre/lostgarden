"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import type { User } from "firebase/auth";
import { useLocale } from "@/components/providers/LocaleProvider";
import { LATEST_EPISODE } from "@/lib/episode";
import { localePath } from "@/lib/i18n/navigation";

const JOINED_STORAGE_KEY = "lostgarden-joined-notice";

function subscribeNoop() {
  return () => {};
}

function readJoinedStorage() {
  try {
    return window.sessionStorage.getItem(JOINED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

type ExperienceJoinedNoticeProps = {
  user: User;
};

export function ExperienceJoinedNotice({ user: _user }: ExperienceJoinedNoticeProps) {
  void _user;
  const searchParams = useSearchParams();
  const { locale, dict } = useLocale();
  const joinedParam = searchParams.get("joined") === "1";
  const storedJoined = useSyncExternalStore(subscribeNoop, readJoinedStorage, () => false);
  const [dismissed, setDismissed] = useState(false);
  const experiencePath = localePath(locale, "/experience");

  useEffect(() => {
    if (joinedParam) {
      sessionStorage.setItem(JOINED_STORAGE_KEY, "1");
      window.history.replaceState(null, "", experiencePath);
    }
  }, [joinedParam, experiencePath]);

  const visible = !dismissed && (joinedParam || storedJoined);
  if (!visible) return null;

  const { postSignup } = dict.experience;

  function dismiss() {
    setDismissed(true);
    sessionStorage.removeItem(JOINED_STORAGE_KEY);
  }

  return (
    <aside
      className="experience-joined-notice mt-10 rounded-xl border border-magic/35 bg-cavern/80 p-6 shadow-[0_0_40px_rgba(56,189,248,0.12)] backdrop-blur-sm sm:p-8"
      role="status"
      aria-live="polite"
    >
      <p className="anime-label episode-release-badge inline-block rounded-md border border-magic/40 bg-abyss/60 px-3 py-1.5 font-display text-xs tracking-[0.16em] text-lily">
        {dict.episode.latestBadge}
      </p>
      <p className="anime-label mt-3 font-display text-xs tracking-[0.2em] text-magic">
        {postSignup.title}
      </p>
      <p className="mt-2 font-body text-sm leading-relaxed text-ivory/85 sm:text-base">
        {postSignup.lead}
      </p>
      <div className="mt-5 rounded-lg border border-glow/20 bg-abyss/50 px-4 py-4">
        <p className="font-display text-sm font-semibold tracking-wide text-lily">
          {postSignup.supportHeading}
        </p>
        <p className="mt-2 font-body text-sm leading-relaxed text-ivory/75">
          {postSignup.supportBody}
        </p>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <a
          href={LATEST_EPISODE.watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary min-h-11 text-center"
        >
          {dict.episode.openOnYouTube}
        </a>
        <button type="button" onClick={dismiss} className="btn-secondary min-h-11">
          {dict.common.gotIt}
        </button>
      </div>
    </aside>
  );
}
