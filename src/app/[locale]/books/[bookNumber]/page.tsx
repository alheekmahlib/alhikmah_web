import { notFound } from "next/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { getBookMeta, getUrlTypeForBookMeta } from "@/lib/book-meta";
import { BookReaderClient } from "@/components/sections/book-reader-client";

// استبدلنا force-dynamic بـ force-static: كانت الصفحة تُعيد SSR كاملاً عند كل
// طلب فيستهلك الـ Worker معالجه (الخطة المجانية: 10ms فقط لكل طلب، ووسيط
// الطلبات فعلاً 14.8ms). مع force-static تُعرض الصفحة مرة واحدة لكل كتاب/لغة
// ثم تُخزَّن في كاش R2 (r2IncrementalCache في open-next.config.ts) وتُقدَّم
// من الكاش لكل الزيارات التالية. بيانات الكتاب ثابتة وتتغير مع النشر فقط.
// ملاحظة: حذف force-dynamic وحده لا يكفي — الصفحة تبقى ديناميكية في Next 16
// ما لم تُعرَّف generateStaticParams؛ force-static يجبر التخزين المؤقت.
// نستورد الآن من @/lib/book-meta (فهرس خفيف ~460KB) بدلاً من @/lib/data
// الذي كان يسحب collections_v2.json كاملاً (2.8MB) إلى حزمة الخادم،
// وتحليله يتجاوز وحده حد المعالج عند كل إقلاع بارد للـ Worker.
export const dynamic = "force-static";
export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ locale: string; bookNumber: string }>;
}) {
  const { locale, bookNumber: bookNumStr } = await params;
  setRequestLocale(locale);

  const bookNumber = parseInt(bookNumStr, 10);
  if (isNaN(bookNumber)) notFound();

  const book = getBookMeta(bookNumber);
  if (!book) notFound();

  const urlType = getUrlTypeForBookMeta(bookNumber);
  if (!urlType) notFound();

  return (
    <BookReaderClient
      bookNumber={bookNumber}
      urlType={urlType}
      bookName={book.bookName}
      bookAuthor={book.author}
    />
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; bookNumber: string }>;
}) {
  const { bookNumber: bookNumStr } = await params;
  const bookNumber = parseInt(bookNumStr, 10);
  if (isNaN(bookNumber)) return {};

  const book = getBookMeta(bookNumber);
  if (!book) return {};

  return {
    title: book.bookName,
    description: `${book.bookFullName} — ${book.author}`,
  };
}
