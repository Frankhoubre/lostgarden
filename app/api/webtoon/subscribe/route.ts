import { isLocale, type Locale } from "@/lib/i18n/config";
import { confirmationMail } from "@/lib/webtoon/alerts-mail";
import {
  clientIp,
  confirmPageUrl,
  getSubscriber,
  isDisposableEmail,
  linkOrigin,
  mailConfigured,
  normalizeEmail,
  rateLimited,
  savePending,
  sendMails,
  subscriberId,
  verifyTurnstileToken,
} from "@/lib/webtoon/alerts-server";

/**
 * POST /api/webtoon/subscribe { email, locale, consent: true, website: "" }
 *
 * First step of the double opt-in: the address is kept as pending and gets a
 * confirmation link. The answer is the same whether the address was new,
 * pending or already confirmed, so the form tells nobody who subscribed.
 * A confirmed address gets nothing; a pending one gets a new link at most
 * every 10 minutes. `website` is a field hidden from people: filled, it is a bot.
 */

const RESEND_AFTER_MS = 10 * 60 * 1000;
const FIFTEEN_MIN_MS = 15 * 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export async function POST(request: Request) {
  if (!mailConfigured()) return Response.json({ error: "not_configured" }, { status: 503 });
  const body = (await request.json().catch(() => ({}))) as {
    email?: unknown;
    locale?: unknown;
    consent?: unknown;
    website?: unknown;
    turnstileToken?: unknown;
  };
  const email = normalizeEmail(body.email);
  if (!email) return Response.json({ error: "invalid_email" }, { status: 400 });
  if (isDisposableEmail(email)) return Response.json({ error: "disposable_email" }, { status: 400 });
  if (body.consent !== true) return Response.json({ error: "consent_required" }, { status: 400 });
  const locale: Locale = typeof body.locale === "string" && isLocale(body.locale) ? body.locale : "en";
  if (typeof body.website === "string" && body.website.trim()) return Response.json({ ok: true });

  const ip = clientIp(request);
  if (
    rateLimited(`ip:15m:${ip}`, 3, FIFTEEN_MIN_MS) ||
    rateLimited(`ip:1d:${ip}`, 8, ONE_DAY_MS) ||
    rateLimited(`email:${email}`, 2, FIFTEEN_MIN_MS)
  ) {
    return Response.json({ error: "too_many" }, { status: 429 });
  }
  if (!(await verifyTurnstileToken(body.turnstileToken, ip))) {
    return Response.json({ error: "captcha_failed" }, { status: 400 });
  }

  try {
    const id = subscriberId(email);
    const existing = await getSubscriber(id);
    if (existing?.status === "confirmed") return Response.json({ ok: true });
    if (existing && Date.now() - Date.parse(existing.updated_at) < RESEND_AFTER_MS) return Response.json({ ok: true });
    await savePending(id, email, locale, existing);
    const link = confirmPageUrl(linkOrigin(request), locale, id);
    const result = await sendMails([{ to: email, ...confirmationMail(locale, link) }]);
    if (result.failed) {
      console.error("[webtoon alerts] confirmation not sent", result.errors);
      return Response.json({ error: "send_failed" }, { status: 502 });
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[webtoon alerts] subscribe failed", error);
    return Response.json({ error: "server" }, { status: 500 });
  }
}
