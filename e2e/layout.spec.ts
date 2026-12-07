import { expect, test } from "@playwright/test";
import { check, open } from "./helpers";

test.describe("layout", () => {
  test("two columns on desktop, stacked on mobile", async ({ page, isMobile }) => {
    await open(page);
    await check(page);
    const a = (await page.locator("#lms-eingabe").boundingBox())!;
    const b = (await page.locator("#lms-ergebnis").boundingBox())!;
    if (isMobile) expect(b.y).toBeGreaterThanOrEqual(a.y + a.height);
    else {
      expect(b.x).toBeGreaterThanOrEqual(a.x + a.width);
      expect(Math.abs(b.y - a.y)).toBeLessThan(80);
    }
  });

  test("story overlay is congruent with the textarea and grows with it", async ({ page }) => {
    await open(page);
    const field = page.getByRole("textbox", { name: "User Story", exact: true });
    const overlay = page.getByTestId("story-overlay");
    await field.fill("Kurz.");
    const short = (await field.boundingBox())!.height;
    for (const text of ["Kurz.", "Als Nutzerin möchte ich ".repeat(40) + "damit es klappt."]) {
      await field.fill(text);
      const f = (await field.boundingBox())!;
      const o = (await overlay.boundingBox())!;
      for (const k of ["x", "y", "width", "height"] as const) expect(Math.abs(f[k] - o[k]), k).toBeLessThanOrEqual(1);
    }
    await field.fill("x\n".repeat(15));
    expect((await field.boundingBox())!.height).toBeGreaterThan(short);
  });
});
