import type { Page } from "@playwright/test";

export const BEISPIEL = {
  story: "Als User möchte ich Rechnungen schnell als PDF und Excel exportieren und per Mail versenden, damit es einfacher ist.",
  crit: "Export funktioniert\nEs soll intuitiv sein\nExcel-Export mit Dropdown für das Format, falls nötig auch CSV usw.",
};

export async function open(page: Page) {
  await page.goto("/lintmystory/");
  await page.getByRole("textbox", { name: "User Story", exact: true }).waitFor();
}

export async function check(page: Page, story = BEISPIEL.story, crit = BEISPIEL.crit) {
  await page.getByRole("textbox", { name: "User Story", exact: true }).fill(story);
  await page.getByRole("textbox", { name: "Akzeptanzkriterien", exact: true }).fill(crit);
  await page.getByRole("button", { name: "Prüfen", exact: true }).click();
  await page.getByTestId("summary").waitFor();
}
