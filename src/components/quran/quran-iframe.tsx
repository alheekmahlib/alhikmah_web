"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useTheme } from "@/components/theme/theme-provider";
import {
  buildQuranIframeSrc,
  parseQuranDeepLink,
} from "@/lib/quran-deep-link";

/**
 * يعرض قسم القرآن من مشروع Flutter المُضمَّن عبر iframe.
 * عند تغيير الثيم أو اللغة، يُعاد تحميل الـ iframe بالقيم الجديدة.
 * يدعم الروابط المباشرة (?page=N&ayah=M): يمرَّران إلى الـ iframe ليقفز
 * للصفحة ويحدد الآية، وتُزامَن الصفحة الحالية في رابط الموقع عبر
 * رسائل quran:page/quran:ready القادمة من تطبيق القرآن.
 */
export function QuranIframe({ view = "quran" }: { view?: "quran" | "sound" }) {
  const t = useTranslations();
  const locale = useLocale();
  const { theme } = useTheme();
  const searchParams = useSearchParams();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);

  // عنوان iframe مشروع Flutter القرآني
  const quranOrigin =
    process.env.NEXT_PUBLIC_QURAN_IFRAME_URL ??
    (typeof window !== "undefined"
      ? `${window.location.protocol}//${window.location.hostname}:8080`
      : "http://localhost:8080");

  // باراميترات الرابط المباشر تُقرأ مرة واحدة عند التحميل الأول.
  const [deepLink] = useState(() => parseQuranDeepLink(searchParams.toString()));
  // آخر صفحة معروفة من رسائل التطبيق: تُبقي المستخدم في مكانه
  // عند إعادة بناء src (تغيير الثيم/اللغة). تُقرأ في effects فقط.
  const lastPageRef = useRef<number | undefined>(deepLink.page);
  const ayahAppliedRef = useRef(deepLink.ayah === undefined);

  // src يُحفظ في حالة ويُعاد بناؤه صراحةً (عند التركيب وتغيير الثيم/اللغة)
  // كي لا يتغيّر مع كل رسالة صفحة فلا يعاد تحميل الـ iframe.
  const [iframeSrc, setIframeSrc] = useState(() =>
    buildQuranIframeSrc({
      origin: quranOrigin,
      view,
      theme,
      locale,
      page: deepLink.page,
      ayah: deepLink.ayah,
    }),
  );

  // عند تغيير الثيم/اللغة: أعد بناء src بآخر صفحة معروفة (وبلا ayah
  // إن طُبِّقت) ثم أعد ضبط loaded لأن الـ iframe سيعاد تحميله.
  useEffect(() => {
    setIframeSrc(
      buildQuranIframeSrc({
        origin: quranOrigin,
        view,
        theme,
        locale,
        page: lastPageRef.current,
        ayah: ayahAppliedRef.current ? undefined : deepLink.ayah,
      }),
    );
    setLoaded(false);
  }, [quranOrigin, view, theme, locale, deepLink.ayah]);

  // احتياطي: إظهار المحتوى بعد 8 ثوانٍ
  useEffect(() => {
    const fallback = setTimeout(() => setLoaded(true), 8000);
    return () => clearTimeout(fallback);
  }, [theme, locale]);

  // مزامنة الرابط المباشر: رسائل تطبيق القرآن (quran:page / quran:ready)
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== quranOrigin) return;
      const data = event.data as Record<string, unknown> | null;
      if (!data || typeof data !== "object") return;

      if (data.type === "quran:page" && typeof data.page === "number" && data.page > 0) {
        lastPageRef.current = data.page;
        // مزامنة رابط الموقع دون إعادة رسم React (فلا يعاد تحميل الـ iframe)
        const url = new URL(window.location.href);
        url.searchParams.set("page", String(data.page));
        url.searchParams.delete("ayah");
        window.history.replaceState(null, "", url);
      } else if (data.type === "quran:ready") {
        // الآية طُبِّقت؛ امنع إعادة تحديدها عند تغيير الثيم/اللغة
        ayahAppliedRef.current = true;
      }
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [quranOrigin]);

  // ألوان الخلفية حسب الثيم
  const bgColor = theme === "dark" ? "#0F1814" : "#FBF7EE";

  return (
    <div className="relative -mt-4 w-full" style={{ height: "calc(100vh - 6rem)", backgroundColor: bgColor }}>
      {/* شاشة التحميل */}
      {!loaded && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4" style={{ backgroundColor: bgColor }}>
          <div className="h-12 w-12 animate-spin" style={{ color: theme === "dark" ? "#52B788" : "#2D6A4F" }}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L14.39 8.26L21 9.27L16 14.14L17.18 21L12 17.77L6.82 21L8 14.14L3 9.27L9.61 8.26L12 2Z" />
            </svg>
          </div>
          <p className="font-display text-lg font-bold" style={{ color: theme === "dark" ? "#F5EBD6" : "#2A1F12" }}>
            {t("quran_loading")}
          </p>
        </div>
      )}

      {/* الـ iframe — key يتغيّر مع theme لإعادة التحميل */}
      <iframe
        key={`${theme}-${locale}`}
        ref={iframeRef}
        src={iframeSrc}
        title={t("quran")}
        loading="eager"
        allow="autoplay; fullscreen; clipboard-read; clipboard-write"
        className="h-full w-full border-0"
        onLoad={() => {
          setLoaded(true);
          // ★ أرسل postMessage فور تحميل الـ iframe لتطبيق الثيم
          setTimeout(() => {
            iframeRef.current?.contentWindow?.postMessage(
              { type: "theme:set", mode: theme },
              "*",
            );
          }, 500);
        }}
      />
    </div>
  );
}
