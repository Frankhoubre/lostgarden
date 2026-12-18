import { type NextRequest, NextResponse } from "next/server";
import {
  defaultLocale,
  isLocale,
  LOCALE_COOKIE,
  locales,
  type Locale,
} from "@/lib/i18n/config";

const PUBLIC_FILE = /\.[^/]+$/;
const BOT_USER_AGENT =
  /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|twitterbot|linkedinbot/i;

function pickLocaleFromAcceptLanguage(header: string | null): Locale {
  if (!header) return defaultLocale;

  const preferences = header
    .split(",")
    .map((part) => {
      const [tag, q = "q=1"] = part.trim().split(";");
      const raw = Number.parseFloat(q.replace("q=", ""));
      const weight = Number.isNaN(raw) ? 1 : raw;
      return { tag: tag.toLowerCase(), weight };
    })
    .filter(({ weight }) => weight > 0)
    .sort((a, b) => b.weight - a.weight);

  for (const { tag } of preferences) {
    if (tag.startsWith("fr")) return "fr";
    if (tag.startsWith("ja")) return "ja";
    if (tag.startsWith("ko")) return "ko";
    if (tag.startsWith("en")) return "en";
  }

  return defaultLocale;
}

function detectLocale(request: NextRequest): Locale {
  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
  if (cookie && isLocale(cookie)) return cookie;
  return pickLocaleFromAcceptLanguage(request.headers.get("accept-language"));
}

function isHttpsRequest(request: NextRequest): boolean {
  return (
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https"
  );
}

function setLocaleCookie(
  response: NextResponse,
  request: NextRequest,
  locale: Locale,
) {
  response.cookies.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: isHttpsRequest(request),
  });
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/go" ||
    pathname.startsWith("/go/") ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  const pathnameLocale = locales.find(
    (locale) =>
      pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );

  if (pathnameLocale) {
    const afterLocale = pathname.slice(`/${pathnameLocale}`.length) || "/";
    const nestedLocale = afterLocale.split("/").filter(Boolean)[0];
    if (nestedLocale && isLocale(nestedLocale)) {
      const url = request.nextUrl.clone();
      url.pathname = afterLocale.startsWith("/") ? afterLocale : `/${afterLocale}`;
      const response = NextResponse.redirect(url);
      setLocaleCookie(response, request, nestedLocale);
      return response;
    }

    const response = NextResponse.next();
    // Only write the cookie when the language really changes (and skip crawlers):
    // a Set-Cookie on every response keeps pages out of shared caches for nothing.
    const ua = request.headers.get("user-agent") ?? "";
    if (
      !BOT_USER_AGENT.test(ua) &&
      request.cookies.get(LOCALE_COOKIE)?.value !== pathnameLocale
    ) {
      setLocaleCookie(response, request, pathnameLocale);
    }
    return response;
  }

  // Handle uppercase or mixed-case locale prefixes (e.g. /EN, /FR/press -> /en, /fr/press).
  const firstSegment = pathname.split("/").filter(Boolean)[0];
  if (firstSegment) {
    const lowerSegment = firstSegment.toLowerCase();
    if (isLocale(lowerSegment) && firstSegment !== lowerSegment) {
      const rest = pathname.slice(`/${firstSegment}`.length);
      const url = request.nextUrl.clone();
      url.pathname = `/${lowerSegment}${rest}`;
      const response = NextResponse.redirect(url);
      setLocaleCookie(response, request, lowerSegment);
      return response;
    }
  }

  const locale = detectLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
  const response = NextResponse.redirect(url);
  response.headers.set("Vary", "Accept-Language, Cookie");
  setLocaleCookie(response, request, locale);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/).*)"],
};
