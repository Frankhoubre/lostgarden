"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  STUDIO_SESSION_HINT_KEY,
  useAuth,
} from "@/components/providers/AuthProvider";
import { isStudioUser } from "@/lib/webtoon/studio";

type WebtoonAdminLinksProps = {
  editorHref: string;
  editorLabel: string;
  jsonHref: string;
  jsonLabel: string;
};

export function WebtoonAdminLinks({
  editorHref,
  editorLabel,
  jsonHref,
  jsonLabel,
}: WebtoonAdminLinksProps) {
  const { user, ensureAuth } = useAuth();

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STUDIO_SESSION_HINT_KEY) === "1") {
        ensureAuth();
      }
    } catch {
      // Ignore storage errors.
    }
  }, [ensureAuth]);

  if (!user || !isStudioUser(user.email)) return null;

  return (
    <div className="mt-3 flex flex-wrap gap-4 text-sm">
      <Link
        href={editorHref}
        prefetch={false}
        className="inline-flex min-h-11 items-center text-cyan-pale/90 underline-offset-4 hover:text-magic hover:underline"
      >
        {editorLabel}
      </Link>
      <a
        href={jsonHref}
        className="inline-flex min-h-11 items-center text-cyan-pale/90 underline-offset-4 hover:text-magic hover:underline"
      >
        {jsonLabel}
      </a>
    </div>
  );
}
