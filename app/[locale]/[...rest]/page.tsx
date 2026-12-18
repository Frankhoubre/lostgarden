import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";

type UnknownPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: UnknownPageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) {
    return { robots: { index: false, follow: false } };
  }
  const dict = await getDictionary(localeParam as Locale);
  return {
    title: dict.notFound.title,
    robots: { index: false, follow: false },
  };
}

/** Any unknown path under a locale renders the localized 404 inside the site layout. */
export default function UnknownPage() {
  notFound();
}
