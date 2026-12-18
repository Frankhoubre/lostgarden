"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/components/providers/LocaleProvider";
import { localePath } from "@/lib/i18n/navigation";

export default function NotFound() {
  const { locale, dict } = useLocale();

  const quickLinks = [
    { href: localePath(locale, "/episode-2"), label: dict.footer.episodeTwo },
    { href: localePath(locale, "/webtoon"), label: dict.nav.webtoon },
    { href: localePath(locale, "/stickers"), label: dict.footer.stickers },
    { href: localePath(locale, "/game"), label: dict.nav.game },
  ];

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-24 text-center">
      <Link
        href={localePath(locale, "/")}
        className="hero-logo-wrap hero-logo-float block w-[min(70vw,16rem)]"
      >
        <Image
          src="/images/logo-lost-garden.webp"
          alt={dict.common.logoAlt}
          width={1024}
          height={576}
          priority
          className="hero-logo-img"
          sizes="(max-width: 768px) 70vw, 16rem"
        />
      </Link>

      <p className="anime-label mt-10 font-display text-sm tracking-[0.2em] text-magic">
        404
      </p>
      <h1 className="anime-heading mt-3 font-display text-[clamp(1.75rem,4vw+1rem,3rem)] text-lily">
        {dict.notFound.title}
      </h1>
      <p className="mx-auto mt-4 max-w-md font-body text-base leading-relaxed text-ivory/85">
        {dict.notFound.body}
      </p>

      <Link
        href={localePath(locale, "/")}
        className="btn-primary btn-shimmer mt-10"
      >
        {dict.notFound.cta}
      </Link>

      <nav aria-label={dict.footer.projectAria} className="mt-8">
        <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          {quickLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="inline-flex min-h-11 items-center px-2 font-display text-xs uppercase tracking-wider text-cyan-pale/80 underline-offset-4 transition hover:text-magic hover:underline sm:text-sm"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
