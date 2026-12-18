"use client";

import { usePathname, useRouter } from "next/navigation";
import { locales, localeLabels, type Locale } from "@/lib/i18n/config";
import { replaceLocaleInPath, writeLocaleCookie } from "@/lib/i18n/navigation";
import { useLocale } from "@/components/providers/LocaleProvider";

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { locale, dict } = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  function onChange(nextLocale: Locale) {
    if (nextLocale === locale) return;
    writeLocaleCookie(nextLocale);
    router.push(replaceLocaleInPath(pathname, nextLocale));
  }

  return (
    <label className={`lang-switcher flex items-center gap-2 ${className}`.trim()}>
      <span className="sr-only">{dict.lang.switcherLabel}</span>
      <span
        className="anime-label hidden font-display text-[0.7rem] tracking-[0.14em] text-cyan-pale/60 sm:inline"
        aria-hidden="true"
      >
        {dict.lang.switcherLabel}
      </span>
      <select
        value={locale}
        onChange={(event) => onChange(event.target.value as Locale)}
        className="lang-switcher-select min-h-11 rounded-lg border border-glow/25 bg-cavern/75 px-3 py-2 font-body text-xs font-medium text-lily outline-none transition hover:border-glow/45 focus:border-magic/55 focus:ring-2 focus:ring-glow/30 sm:min-h-10 sm:py-1.5 sm:text-sm"
        aria-label={dict.lang.switcherLabel}
      >
        {locales.map((code) => (
          <option key={code} value={code}>
            {localeLabels[code]}
          </option>
        ))}
      </select>
    </label>
  );
}
