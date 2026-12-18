"use client";

import type { User } from "firebase/auth";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { isStudioUser } from "@/lib/webtoon/studio";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  ensureAuth: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_ROUTE_PATTERN =
  /\/(experience|game|convert-video-to-webtoon)(\/|$)|\/webtoon\/[^/]+\/editor(\/|$)/;

export const STUDIO_SESSION_HINT_KEY = "lg_studio_session";

function syncStudioHint(user: User | null) {
  if (typeof window === "undefined") return;
  try {
    if (user && isStudioUser(user.email)) {
      window.localStorage.setItem(STUDIO_SESSION_HINT_KEY, "1");
    } else {
      window.localStorage.removeItem(STUDIO_SESSION_HINT_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const isAuthRoute = AUTH_ROUTE_PATTERN.test(pathname);
  const [authWanted, setAuthWanted] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authResolved, setAuthResolved] = useState(false);

  const shouldInitAuth = authWanted || isAuthRoute;
  const loading = shouldInitAuth && !authResolved;

  const ensureAuth = useCallback(() => {
    setAuthWanted(true);
  }, []);

  useEffect(() => {
    if (!shouldInitAuth) return;
    let active = true;
    let unsubscribe: (() => void) | undefined;

    Promise.all([
      import("firebase/auth"),
      import("@/lib/firebase"),
      import("@/lib/sync-user-profile"),
    ])
      .then(([{ onAuthStateChanged }, { getFirebaseAuth }, { syncUserProfile }]) => {
        if (!active) return;
        const auth = getFirebaseAuth();
        unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
          if (!active) return;
          setUser(nextUser);
          syncStudioHint(nextUser);
          if (nextUser) {
            try {
              await syncUserProfile(nextUser);
            } catch {
              /* profile sync is best-effort */
            }
          }
          if (active) setAuthResolved(true);
        });
      })
      .catch(() => {
        if (active) setAuthResolved(true);
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [shouldInitAuth]);

  const refreshUser = useCallback(async () => {
    ensureAuth();
    const { getFirebaseAuth } = await import("@/lib/firebase");
    const auth = getFirebaseAuth();
    await auth.currentUser?.reload();
    setUser(auth.currentUser);
    syncStudioHint(auth.currentUser);
  }, [ensureAuth]);

  const value = useMemo(
    () => ({ user, loading, ensureAuth, refreshUser }),
    [user, loading, ensureAuth, refreshUser],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
