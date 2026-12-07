import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { metadata } from "../lintmystory/page";
import { SITE_URL } from "../site";

/** Width and height from the PNG IHDR chunk. */
function pngSize(file: string): [number, number] {
  const b = readFileSync(resolve(process.cwd(), "public", file.replace(/^\//, "")));
  expect(b.subarray(1, 4).toString("ascii")).toBe("PNG");
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

describe("metadata /lintmystory", () => {
  it("title and description with the core sentence", () => {
    expect(metadata.title).toBe("LintMyStory – die zweite Meinung zu deiner User Story");
    expect(String(metadata.description)).toMatch(/^Die zweite Meinung zu deiner User Story/);
  });

  it("canonical on the site URL", () => {
    expect(String(metadata.metadataBase)).toBe(SITE_URL + "/");
    expect(metadata.alternates?.canonical).toBe("/lintmystory/");
  });

  it("Open Graph with the German preview image 1200 × 630", () => {
    const og = metadata.openGraph as { type: string; url: string; locale: string; images: { url: string; width: number; height: number; alt: string }[] };
    expect(og.type).toBe("website");
    expect(og.url).toBe("/lintmystory/");
    expect(og.locale).toBe("de_DE");
    expect(og.images).toEqual([{ url: "/og/lintmystory-de.png", width: 1200, height: 630, alt: expect.stringContaining("LintMyStory") }]);
  });

  it("Twitter card summary_large_image with the same image", () => {
    const tw = metadata.twitter as { card: string; images: string[] };
    expect(tw.card).toBe("summary_large_image");
    expect(tw.images).toEqual(["/og/lintmystory-de.png"]);
  });

  it("both preview images exist as PNG, 1200 × 630", () => {
    expect(pngSize("/og/lintmystory-de.png")).toEqual([1200, 630]);
    expect(pngSize("/og/lintmystory-en.png")).toEqual([1200, 630]);
  });
});

describe("metadata /lintmystory – NOINDEX (#10)", () => {
  afterEach(() => {
    delete process.env.NOINDEX;
    vi.resetModules();
  });

  it("without NOINDEX: no robots entry", async () => {
    vi.resetModules();
    const { metadata: m } = await import("../lintmystory/page");
    expect(m.robots).toBeUndefined();
  });

  it("with NOINDEX=1: noindex, nofollow", async () => {
    process.env.NOINDEX = "1";
    vi.resetModules();
    const { metadata: m } = await import("../lintmystory/page");
    expect(m.robots).toEqual({ index: false, follow: false });
  });
});
