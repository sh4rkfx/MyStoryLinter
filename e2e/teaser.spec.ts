import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("teaser", () => {
  test("no axe violations (WCAG 2.2 AA)", async ({ page }) => {
    await page.goto("/");
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });

  test("responsive: excerpt right of the text on desktop, below it on narrow screens", async ({ page, isMobile }) => {
    await page.goto("/");
    const teaser = page.getByRole("region", { name: "LintMyStory" }).first();
    const text = (await teaser.getByText("Werkzeug · kostenlos · ohne Anmeldung").boundingBox())!;
    const fig = (await teaser.getByRole("figure").boundingBox())!;
    if (isMobile) expect(fig.y).toBeGreaterThan(text.y + 200);
    else expect(fig.x).toBeGreaterThan(text.x + 300);
    const vw = page.viewportSize()!.width;
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(vw);
  });

  test("button and link are at least 44 px high", async ({ page }) => {
    await page.goto("/");
    for (const name of ["Story prüfen", "Die Prinzipien ansehen"]) {
      expect((await page.getByRole("link", { name, exact: true }).boundingBox())!.height, name).toBeGreaterThanOrEqual(44);
    }
  });

  test("„Story prüfen“ opens the tool; „Die Prinzipien ansehen“ opens the principles", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Story prüfen", exact: true }).click();
    await expect(page).toHaveURL(/\/lintmystory\/$/);
    await expect(page.getByRole("textbox", { name: "User Story", exact: true })).toBeVisible();
    await page.goto("/");
    await page.getByRole("link", { name: "Die Prinzipien ansehen", exact: true }).click();
    await expect(page).toHaveURL(/\/lintmystory\/#prinzipien$/);
    await expect(page.getByRole("button", { name: "Die Prinzipien" })).toHaveAttribute("aria-expanded", "true");
  });
});

test.describe("metadata in the built page", () => {
  test("canonical, Open Graph and Twitter card point to the site and the preview image", async ({ page, request }) => {
    await page.goto("/lintmystory/");
    const meta = (sel: string) => page.locator(sel).first().getAttribute("content");
    await expect(page).toHaveTitle("LintMyStory – die zweite Meinung zu deiner User Story");
    expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toBe("https://johannesvollmer.de/lintmystory/");
    expect(await meta('meta[name="description"]')).toMatch(/^Die zweite Meinung zu deiner User Story/);
    expect(await meta('meta[property="og:image"]')).toBe("https://johannesvollmer.de/og/lintmystory-de.png");
    expect(await meta('meta[property="og:image:width"]')).toBe("1200");
    expect(await meta('meta[property="og:image:height"]')).toBe("630");
    expect(await meta('meta[name="twitter:card"]')).toBe("summary_large_image");
    expect(await meta('meta[name="twitter:image"]')).toBe("https://johannesvollmer.de/og/lintmystory-de.png");
    for (const lang of ["de", "en"]) {
      const res = await request.get(`/og/lintmystory-${lang}.png`);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toBe("image/png");
    }
  });
});
