"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLocale } from "@/components/providers/LocaleProvider";
import { localePath } from "@/lib/i18n/navigation";
import { EASE_OUT_EXPO } from "@/lib/motion";

type NavLinkItem = {
  href: string;
  label: string;
  active?: boolean;
};

type SiteNavProps = {
  variant?: "home" | "inner";
  maxWidthClass?: string;
  rightSlot?: ReactNode;
};

export function SiteNav({
  variant = "home",
  maxWidthClass = "max-w-6xl",
  rightSlot,
}: SiteNavProps) {
  const prefersReducedMotion = useReducedMotion();
  const { locale, dict } = useLocale();
  const { nav, footer } = dict;
  const pathname = usePathname() ?? "";
  const [menuOpen, setMenuOpen] = useState(false);

  const homePath = localePath(locale, "/");
  const isHome = variant === "home";

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const isRouteActive = (href: string) => {
    if (href === homePath) return pathname === homePath;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navLinks: NavLinkItem[] = isHome
    ? [
        { label: nav.characters, href: "#characters" },
        { label: nav.knights, href: "#knights" },
        { label: nav.trailer, href: "#trailer" },
        { label: nav.join, href: "#discover" },
        { label: nav.game, href: localePath(locale, "/game") },
        { label: nav.webtoon, href: localePath(locale, "/webtoon") },
        { label: nav.experience, href: localePath(locale, "/experience") },
      ]
    : [
        {
          label: nav.home,
          href: homePath,
          active: isRouteActive(homePath),
        },
        {
          label: footer.episodeTwo,
          href: localePath(locale, "/episode-2"),
          active: isRouteActive(localePath(locale, "/episode-2")),
        },
        {
          label: nav.webtoon,
          href: localePath(locale, "/webtoon"),
          active: isRouteActive(localePath(locale, "/webtoon")),
        },
        {
          label: nav.game,
          href: localePath(locale, "/game"),
          active: isRouteActive(localePath(locale, "/game")),
        },
        {
          label: footer.stickers,
          href: localePath(locale, "/stickers"),
          active: isRouteActive(localePath(locale, "/stickers")),
        },
        {
          label: footer.blog,
          href: localePath(locale, "/blog"),
          active: isRouteActive(localePath(locale, "/blog")),
        },
        {
          label: footer.press,
          href: localePath(locale, "/press"),
          active: isRouteActive(localePath(locale, "/press")),
        },
      ];

  const animateEntrance = isHome && !prefersReducedMotion;

  return (
    <motion.nav
      className="site-nav sticky top-0 z-50"
      aria-label={nav.ariaLabel}
      initial={animateEntrance ? { y: -48, opacity: 0 } : false}
      animate={animateEntrance ? { y: 0, opacity: 1 } : undefined}
      transition={{ duration: 0.75, ease: EASE_OUT_EXPO, delay: 0.1 }}
    >
      <motion.div
        className={`mx-auto flex ${maxWidthClass} items-center justify-between gap-3 px-4 py-2 sm:py-2.5`}
        initial={animateEntrance ? "hidden" : false}
        animate={animateEntrance ? "visible" : undefined}
        variants={{
          hidden: {},
          visible: {
            transition: { staggerChildren: 0.05, delayChildren: 0.35 },
          },
        }}
      >
        {isHome ? (
          <a
            href="#top"
            className="site-nav-logo shrink-0"
            aria-label={nav.home}
          >
            <Image
              src="/images/logo-lost-garden.webp"
              alt={dict.common.logoAlt}
              width={1024}
              height={576}
              className="h-9 w-auto sm:h-10"
              sizes="80px"
            />
          </a>
        ) : (
          <Link
            href={homePath}
            className="site-nav-logo shrink-0"
            aria-label={nav.home}
          >
            <Image
              src="/images/logo-lost-garden.webp"
              alt={dict.common.logoAlt}
              width={1024}
              height={576}
              className="h-9 w-auto sm:h-10"
              sizes="80px"
            />
          </Link>
        )}

        <ul className="hidden flex-1 items-center justify-center gap-1 lg:flex xl:gap-2">
          {navLinks.map((link) => (
            <motion.li
              key={link.href}
              className="shrink-0"
              variants={
                animateEntrance
                  ? {
                      hidden: { opacity: 0, y: -8 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.5, ease: EASE_OUT_EXPO },
                      },
                    }
                  : undefined
              }
            >
              {link.href.startsWith("#") ? (
                <a href={link.href} className="site-nav-link anime-label">
                  {link.label}
                </a>
              ) : (
                <Link
                  href={link.href}
                  aria-current={link.active ? "page" : undefined}
                  className={`site-nav-link anime-label ${link.active ? "is-active" : ""}`.trim()}
                >
                  {link.label}
                </Link>
              )}
            </motion.li>
          ))}
        </ul>

        <div className="hidden shrink-0 lg:block">
          {rightSlot ?? <LanguageSwitcher />}
        </div>

        <button
          type="button"
          className="site-nav-burger lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="site-nav-mobile"
          aria-label={menuOpen ? nav.closeMenu : nav.openMenu}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <motion.span
            className="site-nav-burger-line"
            animate={menuOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
          />
          <motion.span
            className="site-nav-burger-line"
            animate={menuOpen ? { opacity: 0, scaleX: 0.4 } : { opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.2 }}
          />
          <motion.span
            className="site-nav-burger-line"
            animate={menuOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
          />
        </button>
      </motion.div>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            id="site-nav-mobile"
            className="site-nav-mobile lg:hidden"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, height: "auto" }
            }
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
          >
            <motion.ul
              className="flex flex-col gap-1 px-4 pb-4 pt-2"
              initial={prefersReducedMotion ? false : "hidden"}
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.04 } },
              }}
            >
              {navLinks.map((link) => (
                <motion.li
                  key={link.href}
                  variants={{
                    hidden: { opacity: 0, x: -12 },
                    visible: {
                      opacity: 1,
                      x: 0,
                      transition: { duration: 0.35, ease: EASE_OUT_EXPO },
                    },
                  }}
                >
                  {link.href.startsWith("#") ? (
                    <a
                      href={link.href}
                      className="site-nav-mobile-link anime-label"
                      onClick={() => setMenuOpen(false)}
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      aria-current={link.active ? "page" : undefined}
                      className={`site-nav-mobile-link anime-label ${link.active ? "is-active" : ""}`.trim()}
                      onClick={() => setMenuOpen(false)}
                    >
                      {link.label}
                    </Link>
                  )}
                </motion.li>
              ))}
              <motion.li
                className="mt-2 border-t border-glow/15 pt-3"
                variants={{
                  hidden: { opacity: 0, x: -12 },
                  visible: {
                    opacity: 1,
                    x: 0,
                    transition: { duration: 0.35, ease: EASE_OUT_EXPO },
                  },
                }}
              >
                {rightSlot ?? <LanguageSwitcher />}
              </motion.li>
            </motion.ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.nav>
  );
}
