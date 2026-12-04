import DownloadRedirectClient from "./download-redirect-client";

// استبدلنا force-dynamic بـ force-static: الصفحة مجرد غلاف يعرض مكوّناً
// client-side (الكشف عن المنصة وجلب /api/apps يحدثان في المتصفح)، فلا
// معنى لإعادة SSR عند كل طلب. تُخزَّن في كاش R2 وتُقدَّم فوراً.
export const dynamic = "force-static";

/**
 * صفحة تحويل التحميل.
 *
 * تُدار بالكامل client-side لأن طبقة OpenNext/Cloudflare Server Components
 * لم تكن قادرة على إتمام الـ fetch+redirect بشكل موثوق (استثناءات SSR صامتة).
 * في المتصفح: navigator.userAgent + fetch("/api/apps") يعملان بشكل موثوق.
 */
export default async function DownloadRedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <DownloadRedirectClient slug={slug} />;
}
