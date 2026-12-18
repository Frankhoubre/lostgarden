"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  COOKIE_CONSENT_KEY,
  type CookieConsent,
} from "@/lib/legal";
import { useLocale } from "@/components/providers/LocaleProvider";
import { localePath } from "@/lib/i18n/navigation";

const CONSENT_EVENT = "lg-cookie-consent-change";

function readConsent(): CookieConsent | null {
  if (typeof window === "undefined") return null;
  const value = localStorage.getItem(COOKIE_CONSENT_KEY);
  if (value === "accepted" || value === "rejected") return value;
  return null;
}

function storeConsent(value: CookieConsent) {
  localStorage.setItem(COOKIE_CONSENT_KEY, value);
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

function subscribeConsent(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_EVENT, callback);
  };
}

function shouldShowBanner(): boolean {
  return readConsent() === null;
}

export function CookieBanner() {
  const { locale, dict } = useLocale();
  const visible = useSyncExternalStore(
    subscribeConsent,
    shouldShowBanner,
    () => false,
  );

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-labelledby="cookie-banner-title"
      aria-describedby="cookie-banner-desc"
      className="cookie-banner fixed bottom-3 left-3 right-3 z-[100] rounded-2xl border border-glow/25 bg-abyss/92 px-3.5 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_12px_40px_rgba(2,8,23,0.75)] backdrop-blur-xl sm:bottom-5 sm:left-auto sm:right-5 sm:max-w-md sm:p-4"
    >
      <div className="flex flex-col gap-2">
        <div className="min-w-0">
          <p
            id="cookie-banner-title"
            className="anime-label sr-only font-display text-[0.7rem] tracking-[0.14em] text-lily sm:not-sr-only"
          >
            {dict.cookies.title}
          </p>
          <p
            id="cookie-banner-desc"
            className="mt-0.5 font-body text-[0.72rem] leading-snug text-ivory/80 sm:text-xs"
          >
            {dict.cookies.bodyBefore}{" "}
            <Link
              href={localePath(locale, "/privacy-policy")}
              className="text-magic underline-offset-2 hover:underline"
            >
              {dict.cookies.privacyLink}
            </Link>
            {dict.cookies.bodyAfter}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => storeConsent("rejected")}
            className="btn-secondary cookie-banner-btn text-xs"
          >
            {dict.cookies.decline}
          </button>
          <button
            type="button"
            onClick={() => storeConsent("accepted")}
            className="btn-primary cookie-banner-btn text-xs"
          >
            {dict.cookies.accept}
          </button>
        </div>
      </div>
    </div>
  );
}
