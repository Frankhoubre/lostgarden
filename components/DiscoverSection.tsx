"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { AnimatedInView } from "./AnimatedInView";
import { ExperiencePitch } from "./experience/ExperiencePitch";
import { AuthForm } from "./auth/AuthForm";
import { LoginSceneBackground } from "./auth/LoginSceneBackground";
import { SignOutButton } from "./auth/SignOutButton";
import { SectionTitle } from "./SectionTitle";
import { useAuth } from "./providers/AuthProvider";
import { useLocale } from "@/components/providers/LocaleProvider";
import { localePath } from "@/lib/i18n/navigation";

export function DiscoverSection() {
  const { user, loading, ensureAuth } = useAuth();
  const { locale, dict } = useLocale();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          ensureAuth();
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ensureAuth]);

  return (
    <section
      ref={sectionRef}
      id="discover"
      className="section-pad section-discover scroll-mt-14"
    >
      <LoginSceneBackground />
      <AnimatedInView>
        <SectionTitle subtitle={dict.discover.subtitle}>
          {dict.discover.title}
        </SectionTitle>
      </AnimatedInView>

      <AnimatedInView className="mt-10" delay={0.08}>
        <ExperiencePitch />
      </AnimatedInView>

      <AnimatedInView className="mt-10" delay={0.12}>
        {loading ? (
          <p className="text-center font-body text-sm text-ivory/50" role="status">
            {dict.common.loadingGate}
          </p>
        ) : user ? (
          <div className="auth-card glass-card mx-auto max-w-md p-8 text-center">
            <p className="anime-heading font-display text-xl text-lily">
              {dict.discover.loggedInTitle}
              {user.displayName ? `, ${user.displayName}` : ""}.
            </p>
            <p className="mt-3 font-body text-sm leading-relaxed text-ivory/60">
              {dict.discover.welcomeBack}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href={localePath(locale, "/experience")}
                className="btn-primary"
              >
                {dict.discover.watchEpisode}
              </Link>
              <a href="#trailer" className="btn-secondary">
                {dict.discover.watchOnLanding}
              </a>
              <SignOutButton />
            </div>
          </div>
        ) : (
          <AuthForm redirectTo={localePath(locale, "/experience")} />
        )}
      </AnimatedInView>
    </section>
  );
}
