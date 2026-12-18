"use client";

import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNav } from "@/components/SiteNav";
import { PressLangSwitcher } from "@/components/press/PressLangSwitcher";
import { useLocale } from "@/components/providers/LocaleProvider";
import { PRESS_KIT } from "@/lib/press";

type PressPageShellProps = {
  children: ReactNode;
};

export function PressPageShell({ children }: PressPageShellProps) {
  const { dict } = useLocale();
  const p = dict.press;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-mist focus:px-4 focus:py-2 focus:text-lily"
      >
        {dict.common.skipToContent}
      </a>
      <SiteNav variant="inner" maxWidthClass="max-w-6xl" rightSlot={<PressLangSwitcher />} />

      <main id="main">{children}</main>

      <SiteFooter />

      <a
        href={`mailto:${PRESS_KIT.contactEmail}`}
        className="press-sticky-contact btn-secondary fixed bottom-5 right-5 z-40 hidden min-h-0 px-4 py-3 text-[0.7rem] shadow-[0_8px_32px_rgba(2,8,23,0.65)] sm:inline-flex"
      >
        {p.stickyContact}
      </a>
    </>
  );
}
