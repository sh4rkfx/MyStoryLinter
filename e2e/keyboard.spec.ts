import { expect, test } from "@playwright/test";
import { BEISPIEL, open } from "./helpers";

test.describe("keyboard", () => {
  test.skip(({ isMobile }) => isMobile, "keyboard flow on desktop");

  test("enter story, check with Ctrl+Enter, open a finding, jump to its location", async ({ page }) => {
    await open(page);
    /* Tab from the language switch into the story field */
    await page.getByRole("button", { name: "EN", exact: true }).focus();
    await page.keyboard.press("Tab"); // h1 tooltip
    await page.keyboard.press("Tab"); // input section toggle
    await page.keyboard.press("Tab"); // story tooltip
    await page.keyboard.press("Tab"); // story field
    await expect(page.getByRole("textbox", { name: "User Story", exact: true })).toBeFocused();
    await page.keyboard.type(BEISPIEL.story);
    await page.keyboard.press("Control+Enter");
    await expect(page.getByTestId("summary")).toHaveText("6 Hinweise, keine Fragen zur Selbstprüfung");

    /* Card toggle and jump via keyboard */
    const toggle = page.getByRole("button", { name: "Details zu „Rolle zu allgemein“ zeigen" });
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Details zu „Rolle zu allgemein“ ausblenden" })).toBeVisible();
    await page.getByRole("button", { name: "Hinweis: Rolle zu allgemein. Stelle im Text zeigen." }).focus();
    await page.keyboard.press("Enter");
    const story = page.getByRole("textbox", { name: "User Story", exact: true });
    await expect(story).toBeFocused();
    expect(await story.evaluate((e: HTMLTextAreaElement) => e.value.slice(e.selectionStart, e.selectionEnd))).toBe("User");
  });

  test("chips filter with the keyboard (aria-pressed)", async ({ page }) => {
    await open(page);
    await page.getByRole("textbox", { name: "User Story", exact: true }).fill(BEISPIEL.story);
    await page.getByRole("textbox", { name: "User Story", exact: true }).press("Meta+Enter");
    const chip = page.getByRole("button", { name: /^INVEST Small/ });
    await chip.focus();
    await page.keyboard.press("Space");
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("article[data-kind]")).toHaveCount(1);
  });

  test("tooltip opens on focus and closes with Escape", async ({ page }) => {
    await open(page);
    const btn = page.getByRole("button", { name: /^Ein Kriterium pro Zeile/ });
    await btn.focus();
    const box = page.locator('[role="tooltip"]:visible');
    await expect(box).toHaveText(/Ein Kriterium pro Zeile/);
    await page.keyboard.press("Escape");
    await expect(box).toHaveCount(0);
  });

  test("focus is visible: 2 px petrol outline", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: "DE", exact: true }).focus();
    await page.keyboard.press("Tab");
    const outline = await page.evaluate(() => { const s = getComputedStyle(document.activeElement!); return [s.outlineStyle, s.outlineWidth, s.outlineColor]; });
    expect(outline).toEqual(["solid", "2px", "rgb(74, 107, 112)"]);
  });

  test("story field shows a visible focus ring on its editor frame", async ({ page }) => {
    await open(page);
    await page.getByRole("textbox", { name: "User Story", exact: true }).focus();
    const shadow = await page.getByRole("textbox", { name: "User Story", exact: true }).evaluate((e) => getComputedStyle(e.parentElement!).boxShadow);
    expect(shadow).toContain("rgb(74, 107, 112)");
  });
});
