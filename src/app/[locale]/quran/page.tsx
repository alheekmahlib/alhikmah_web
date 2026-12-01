import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { QuranIframe } from "@/components/quran/quran-iframe";

export default async function QuranPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Suspense مطلوبة لقراءة useSearchParams داخل QuranIframe في App Router
  return (
    <Suspense>
      <QuranIframe view="quran" />
    </Suspense>
  );
}
