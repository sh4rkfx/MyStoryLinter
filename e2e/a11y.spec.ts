import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { check, open } from "./helpers";

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

test.describe("WCAG 2.2 AA (axe)", () => {
  test("empty state", async ({ page }) => {
    await open(page);
    await axe(page);
  });

  test("after a check with all cards and SPIDR open", async ({ page }) => {
    await open(page);
    await check(page);
    await page.getByRole("button", { name: "Alle aufklappen" }).click();
    await axe(page);
  });

  test("with open principles, English UI and an open tooltip", async ({ page }) => {
    await open(page);
    await check(page);
    await page.getByRole("button", { name: "EN", exact: true }).click();
    await page.getByRole("button", { name: "The principles" }).click();
    await page.getByRole("button", { name: /^LintMyStory – a second opinion/ }).focus();
    await axe(page);
  });

  test("non-story state", async ({ page }) => {
    await open(page);
    await check(page, "Fehler: PDF-Export bricht ab\nErwartetes Verhalten: Download", "");
    await axe(page);
  });
});

test.describe("target sizes and status shapes", () => {
  test("primary controls are at least 44 px high, every button at least 24 px", async ({ page }) => {
    await open(page);
    await check(page);
    for (const name of ["Prüfen", "Eingabe", "Ergebnis", "Auto", "DE", "EN", "Alle aufklappen", "Verbesserte Fassung kopieren"]) {
      const box = await page.getByRole("button", { name, exact: true }).boundingBox();
      expect(box!.height, name).toBeGreaterThanOrEqual(44);
    }
    for (const chip of await page.getByRole("group", { name: /Prinzipien/ }).locator("button[aria-pressed]").all()) {
      expect((await chip.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    for (const b of await page.locator("button:visible").all()) {
      const box = (await b.boundingBox())!;
      expect(Math.min(box.width, box.height), await b.getAttribute("aria-label") ?? await b.textContent() ?? "").toBeGreaterThanOrEqual(24);
    }
  });

  test("status is never colour alone: each chip status has its own shape", async ({ page }) => {
    await open(page);
    await check(page, "Als Sachbearbeiterin in der Buchhaltung möchte ich offene Rechnungen eines Kunden als PDF herunterladen, damit ich sie weiterleiten kann.", "");
    const shapes = await page.getByRole("group", { name: /Prinzipien/ }).locator("button[aria-pressed] svg").evaluateAll((els) => els.map((e) => e.getAttribute("data-shape")));
    expect(new Set(shapes)).toEqual(new Set(["square", "circle", "dashed", "tick"]));
  });

  test("findings and questions differ by border style, not only colour", async ({ page }) => {
    await open(page);
    await check(page, "Als Sachbearbeiterin in der Buchhaltung möchte ich offene Rechnungen eines Kunden als PDF herunterladen, damit ich sie weiterleiten kann.", "");
    const styles = await page.locator("article[data-kind]").evaluateAll((els) => els.map((e) => [e.getAttribute("data-kind"), getComputedStyle(e).borderTopStyle]));
    expect(styles).toEqual([["hinweis", "solid"], ["frage", "dashed"]]);
  });
});

test.describe("colour", () => {
  test("terracotta (#C97B4A, 3.2:1) is never a text colour – only markings and symbols", async ({ page }) => {
    await open(page);
    await check(page);
    await page.getByRole("button", { name: "Alle aufklappen", exact: true }).click();
    const offenders = await page.evaluate(() => {
      const out: string[] = [];
      for (const el of Array.from(document.querySelectorAll<HTMLElement>("body *"))) {
        const ownText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent!.trim() !== "");
        if (ownText && getComputedStyle(el).color === "rgb(201, 123, 74)") out.push(el.tagName + ": " + el.textContent!.slice(0, 40));
      }
      return out;
    });
    expect(offenders).toEqual([]);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("cards have no transition", async ({ page }) => {
    await open(page);
    await check(page);
    const t = await page.locator("article[data-kind]").first().evaluate((e) => getComputedStyle(e).transitionDuration);
    expect(t).toBe("0s");
  });
});

test.describe("privacy", () => {
  test("no request leaves the origin and no request carries the story text", async ({ page }) => {
    const urls: string[] = [];
    const bodies: string[] = [];
    page.on("request", (r) => { urls.push(r.url()); bodies.push(r.postData() ?? ""); });
    await open(page);
    await check(page);
    await page.getByRole("button", { name: "Die Prinzipien" }).click();
    expect(urls.filter((u) => !u.startsWith("http://localhost:3123/"))).toEqual([]);
    expect(urls.concat(bodies).some((x) => x.includes("Rechnungen") || x.includes("Rechnungen".replace(/ /g, "%20")))).toBe(false);
  });
});
