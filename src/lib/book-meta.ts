import bookIndex from "@/data/book-index.json";

/**
 * فهرس خفيف لبيانات الكتب — لاستخدام الخادم فقط (صفحة الكتاب وmetadata).
 *
 * كان src/app/[locale]/books/[bookNumber]/page.tsx يستورد @/lib/data،
 * وهو ملف يستورد collections_v2.json كاملاً (2.8MB) داخل حزمة الخادم.
 * على Cloudflare Workers يُحتسب تحليل JSON هذا ضمن زمن CPU عند كل
 * إقلاع بارد (cold start)، والخطة المجانية تحدّه بـ 10ms فقط، فيتجاوزه.
 *
 * هذا الفهرس يحمل الحقول التي يحتاجها الخادم فقط (~460KB بدلاً من 2.8MB).
 * بيانات العرض الكاملة (aboutBook وغيرها) تبقى في @/lib/data للمتصفح.
 */

export interface BookMeta {
  bookNumber: number;
  bookName: string;
  bookFullName: string;
  author: string;
  urlType: string;
}

const books = bookIndex as BookMeta[];

/** يعيد بيانات الكتاب الخفيفة أو undefined إن لم يوجد. */
export function getBookMeta(bookNumber: number): BookMeta | undefined {
  return books.find((b) => b.bookNumber === bookNumber);
}

/** يعيد urlType (مجلد R2) للكتاب أو undefined إن لم يوجد. */
export function getUrlTypeForBookMeta(bookNumber: number): string | undefined {
  return books.find((b) => b.bookNumber === bookNumber)?.urlType;
}
