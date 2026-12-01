/**
 * الروابط المباشرة لصفحة القرآن: قراءة page/ayah من رابط الموقع
 * وبناؤها في رابط iframe تطبيق القرآن (مطابق لعقد الـ iframe في المشروع).
 * تطبيق القرآن يقبل الصفحة 1..700 ورقم الآية الفريد (>0) من باراميتراته.
 */

export interface QuranDeepLink {
  page?: number;
  ayah?: number;
}

const MAX_QURAN_PAGE = 700;

export function parseQuranDeepLink(search: string): QuranDeepLink {
  const params = new URLSearchParams(search);
  const result: QuranDeepLink = {};

  const page = parsePositiveInt(params.get("page"));
  if (page !== null) result.page = Math.min(page, MAX_QURAN_PAGE);

  const ayah = parsePositiveInt(params.get("ayah"));
  if (ayah !== null) result.ayah = ayah;

  return result;
}

/** يفكّ رقمًا صحيحًا موجبًا، ويعيد null لغير الصالح. */
function parsePositiveInt(raw: string | null): number | null {
  if (raw === null) return null;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export interface QuranIframeSrcOptions {
  origin: string;
  view?: "quran" | "sound";
  theme: string;
  locale: string;
  page?: number;
  ayah?: number;
}

export function buildQuranIframeSrc(options: QuranIframeSrcOptions): string {
  const base = `${options.origin}/?view=${options.view ?? "quran"}&theme=${options.theme}&lang=${options.locale}`;
  let src = base;
  if (options.page !== undefined) src += `&page=${options.page}`;
  if (options.ayah !== undefined) src += `&ayah=${options.ayah}`;
  return src;
}
