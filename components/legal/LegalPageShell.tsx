"use client";

import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNav } from "@/components/SiteNav";
import { useLocale } from "@/components/providers/LocaleProvider";

type LegalPageShellProps = {
  title: string;
  children: ReactNode;
};

export function LegalPageShell({ title, children }: LegalPageShellProps) {
  const { dict } = useLocale();

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-mist focus:px-4 focus:py-2 focus:text-lily"
      >
        {dict.common.skipToContent}
      </a>
      <SiteNav variant="inner" maxWidthClass="max-w-4xl" />

      <main id="main" className="mx-auto max-w-3xl px-5 py-12 sm:py-16">
        <h1 className="anime-heading font-display text-3xl text-lily sm:text-4xl">
          {title}
        </h1>
        <article className="legal-prose mt-10 space-y-8 font-body text-sm leading-relaxed text-ivory/85 sm:text-base">
          {children}
        </article>
      </main>

      <SiteFooter />
    </>
  );
}

function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="anime-heading font-display text-xl text-lily">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

export { LegalSection };
