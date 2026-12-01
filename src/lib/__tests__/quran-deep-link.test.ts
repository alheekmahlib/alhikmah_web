import { describe, expect, it } from "vitest";
import { buildQuranIframeSrc, parseQuranDeepLink } from "@/lib/quran-deep-link";

describe("parseQuranDeepLink", () => {
  it("يقرأ page وayah من سلسلة استعلام صالحة", () => {
    expect(parseQuranDeepLink("?page=3&ayah=18")).toEqual({
      page: 3,
      ayah: 18,
    });
  });

  it("يعمل مع سلسلة بلا علامة ?", () => {
    expect(parseQuranDeepLink("page=604&ayah=5")).toEqual({
      page: 604,
      ayah: 5,
    });
  });

  it("يعيد كائنًا فارغًا عند غياب الباراميترات", () => {
    expect(parseQuranDeepLink("")).toEqual({});
    expect(parseQuranDeepLink("?")).toEqual({});
    expect(parseQuranDeepLink("?view=quran&theme=dark")).toEqual({});
  });

  it("يتجاهل القيم غير الرقمية والعشرية", () => {
    expect(parseQuranDeepLink("?page=abc&ayah=x")).toEqual({});
    expect(parseQuranDeepLink("?page=3.5&ayah=18")).toEqual({ ayah: 18 });
  });

  it("يتجاهل القيم غير الموجبة", () => {
    expect(parseQuranDeepLink("?page=0&ayah=-5")).toEqual({});
  });

  it("يقيد الصفحة ضمن حدود المصحف 1..700", () => {
    expect(parseQuranDeepLink("?page=999")).toEqual({ page: 700 });
  });

  it("يقبل باراميتر واحد فقط", () => {
    expect(parseQuranDeepLink("?ayah=286")).toEqual({ ayah: 286 });
    expect(parseQuranDeepLink("?page=2")).toEqual({ page: 2 });
  });
});

describe("buildQuranIframeSrc", () => {
  it("يبني الرابط الأساسي بلا باراميترات تنقل", () => {
    expect(
      buildQuranIframeSrc({
        origin: "http://localhost:8080",
        view: "quran",
        theme: "dark",
        locale: "ar",
      }),
    ).toBe("http://localhost:8080/?view=quran&theme=dark&lang=ar");
  });

  it("يضيف page وayah إلى رابط الـ iframe", () => {
    expect(
      buildQuranIframeSrc({
        origin: "https://alhikmah-quran.example",
        view: "quran",
        theme: "light",
        locale: "en",
        page: 3,
        ayah: 18,
      }),
    ).toBe(
      "https://alhikmah-quran.example/?view=quran&theme=light&lang=en&page=3&ayah=18",
    );
  });

  it("يضيف page وحده عند غياب ayah", () => {
    expect(
      buildQuranIframeSrc({
        origin: "http://localhost:8080",
        view: "sound",
        theme: "dark",
        locale: "ar",
        page: 42,
      }),
    ).toBe("http://localhost:8080/?view=sound&theme=dark&lang=ar&page=42");
  });
});
