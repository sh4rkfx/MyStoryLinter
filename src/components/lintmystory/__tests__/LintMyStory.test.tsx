import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LintMyStory } from "../LintMyStory";
import { PRESETS } from "@/lib/lintmystory/__tests__/oracle";
import { REMEMBER_INPUT, STORAGE_KEY } from "../config";

const B = PRESETS.beispiel;

function setup() {
  const user = userEvent.setup();
  const utils = render(<LintMyStory />);
  const story = screen.getByLabelText("User Story") as HTMLTextAreaElement;
  const crit = screen.getByLabelText("Akzeptanzkriterien") as HTMLTextAreaElement;
  const check = screen.getByRole("button", { name: "Prüfen" });
  return { user, story, crit, check, ...utils };
}

function fill(el: HTMLTextAreaElement, v: string) {
  fireEvent.change(el, { target: { value: v } });
}

describe("page /lintmystory – input", () => {
  it("starts empty, without example and without example buttons", () => {
    const { story, crit } = setup();
    expect(story.value).toBe("");
    expect(crit.value).toBe("");
    expect(screen.queryByRole("button", { name: /Beispiel/ })).toBeNull();
    expect(screen.getByText("Noch nichts zu prüfen.")).toBeInTheDocument();
  });

  it("text fields have labels", () => {
    const { story, crit } = setup();
    expect(story.id).toBe("lms-story");
    expect(crit.id).toBe("lms-crit");
  });

  it("„Prüfen“ is disabled for an empty story and there is no live check", () => {
    const { story, check } = setup();
    expect(check).toBeDisabled();
    fill(story, B.story);
    expect(check).toBeEnabled();
    expect(screen.getByText("Bereit zur Prüfung.")).toBeInTheDocument();
    expect(screen.queryByTestId("summary")).toBeNull();
  });

  it("counter „n Kriterien · n Zeichen“", () => {
    const { story, crit } = setup();
    fill(story, "Als A möchte ich B");
    fill(crit, "eins\n\nzwei");
    expect(screen.getByTestId("counter")).toHaveTextContent("2 Kriterien · 18 Zeichen");
  });

  it("checks with Ctrl+Enter and ⌘+Enter in both fields", () => {
    const { story, crit } = setup();
    fill(story, B.story);
    fill(crit, B.crit);
    fireEvent.keyDown(crit, { key: "Enter", ctrlKey: true });
    expect(screen.getByTestId("summary")).toHaveTextContent("12 Hinweise, keine Fragen zur Selbstprüfung");
    fill(story, PRESETS.gut.story);
    fill(crit, PRESETS.gut.crit);
    fireEvent.keyDown(story, { key: "Enter", metaKey: true });
    expect(screen.getByTestId("summary")).toHaveTextContent("Keine Hinweise, 1 Frage zur Selbstprüfung");
  });

  it("story overlay marks findings solid and questions dotted; criteria lines are numbered", () => {
    const { story, crit, check } = setup();
    fill(story, PRESETS.ohneKriterien.story);
    fireEvent.click(check);
    const overlay = screen.getByTestId("story-overlay");
    expect(overlay.querySelector('[data-mark="fra"]')).toHaveTextContent("ich sie dem Kunden bei Rückfragen ohne Umweg weiterleiten kann");
    fill(story, B.story);
    fill(crit, B.crit);
    fireEvent.click(check);
    expect(screen.getByTestId("story-overlay").querySelector('[data-mark="hin"]')).toHaveTextContent("User");
    expect(screen.getByTestId("crit-overlay")).toHaveTextContent(/^1Export funktioniert/);
  });

  it("pasting a block splits it into story and criteria; „Rückgängig“ restores", () => {
    const { story, crit } = setup();
    const block = "Als Kundin möchte ich bezahlen, damit ich bestelle.\nAkzeptanzkriterien:\n- eins\n- zwei";
    fireEvent.paste(story, { clipboardData: { getData: () => block } });
    expect(story.value).toBe("Als Kundin möchte ich bezahlen, damit ich bestelle.");
    expect(crit.value).toBe("eins\nzwei");
    expect(screen.getByRole("status")).toHaveTextContent("2 Akzeptanzkriterien aus dem eingefügten Text übernommen.");
    fireEvent.click(screen.getByRole("button", { name: "Rückgängig" }));
    expect(story.value).toBe(block);
    expect(crit.value).toBe("");
  });
});

describe("page /lintmystory – result", () => {
  function checked(s = B.story, c = B.crit) {
    const u = setup();
    fill(u.story, s);
    fill(u.crit, c);
    fireEvent.click(u.check);
    return u;
  }

  it("summary has aria-live=polite", () => {
    checked();
    expect(screen.getByTestId("summary").closest("[aria-live]")).toHaveAttribute("aria-live", "polite");
  });

  it("chips with distinct shapes per status; tapping filters (aria-pressed)", () => {
    checked();
    const group = screen.getByRole("group", { name: /Prinzipien/ });
    const chips = within(group).getAllByRole("button").filter((b) => b.hasAttribute("aria-pressed"));
    expect(chips).toHaveLength(10);
    const shapes = new Set(chips.map((c) => c.querySelector("svg")!.getAttribute("data-shape")));
    expect(shapes).toEqual(new Set(["square", "tick"]));
    const s = chips.find((c) => c.textContent === "S")!;
    fireEvent.click(s);
    expect(s).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("article").map((a) => a.getAttribute("data-rule"))).toEqual(["big"]);
    expect(screen.getByText(/Gefiltert nach/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "alle zeigen" }));
    expect(screen.getAllByRole("article")).toHaveLength(12);
  });

  it("> 3 findings start collapsed; ≤ 3 start open; cards toggle individually and together", () => {
    checked();
    expect(screen.queryByText("WARUM")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Details zu „Zu groß“ zeigen" }));
    expect(screen.getAllByText("WARUM")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Alle aufklappen" }));
    expect(screen.getAllByText("WARUM")).toHaveLength(12);
    cleanupAndCheckGood();
  });

  function cleanupAndCheckGood() {
    document.body.innerHTML = "";
    checked(PRESETS.ohneKriterien.story, "");
    expect(screen.getAllByText("WARUM")).toHaveLength(2);
  }

  it("finding card: kind, code, title, principle with source, location, why, suggestion; question dashed", () => {
    checked(PRESETS.ohneKriterien.story, "");
    const [hint, question] = screen.getAllByRole("article");
    expect(hint).toHaveAttribute("data-kind", "hinweis");
    expect(question).toHaveAttribute("data-kind", "frage");
    expect(hint).toHaveTextContent("Hinweis");
    expect(hint).toHaveTextContent("INVEST · T");
    expect(hint).toHaveTextContent("Keine Akzeptanzkriterien");
    expect(hint).toHaveTextContent("INVEST: Testable – Bill Wake, 2003");
    expect(hint).toHaveTextContent("Akzeptanzkriterien in den Kriterien");
    expect(hint).toHaveTextContent("Ohne Kriterien weiß niemand");
    expect(hint).toHaveTextContent("Ergänze zwei bis vier Kriterien");
  });

  it("click on a card jumps to the location: focus and selection in the field", () => {
    const { story } = checked();
    fireEvent.click(screen.getByRole("button", { name: "Hinweis: Rolle zu allgemein. Stelle im Text zeigen." }));
    expect(document.activeElement).toBe(story);
    expect(story.value.slice(story.selectionStart, story.selectionEnd)).toBe("User");
    expect(screen.getByTestId("story-overlay").querySelector('[data-mark="act"]')).toHaveTextContent("User");
  });

  it("click on a card opens a collapsed input first", () => {
    checked();
    fireEvent.click(screen.getByRole("button", { name: "Eingabe" }));
    expect(screen.queryByLabelText("User Story")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Hinweis: Rolle zu allgemein. Stelle im Text zeigen." }));
    expect(document.activeElement).toBe(screen.getByLabelText("User Story"));
  });

  it("changed input: banner + „Erneut prüfen“, markings in the changed field hidden", () => {
    const { story } = checked();
    fill(story, B.story + " ");
    expect(screen.getByText(/Die Eingabe wurde seit der letzten Prüfung geändert/)).toBeInTheDocument();
    expect(screen.getByTestId("story-overlay").querySelector("[data-mark]")).toBeNull();
    expect(screen.getByTestId("crit-overlay").querySelector("[data-mark]")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Erneut prüfen" }));
    expect(screen.queryByText(/seit der letzten Prüfung geändert/)).toBeNull();
  });

  it("empty story = everything „nicht prüfbar“, even after a check", () => {
    const { story } = checked();
    fill(story, "");
    expect(screen.getByTestId("empty-state")).toBeInTheDocument();
    const items = within(screen.getByTestId("empty-state")).getAllByRole("listitem");
    expect(items).toHaveLength(10);
    for (const i of items) expect(i).toHaveAttribute("data-status", "na");
  });

  it("non-story: block with signal, checklist and „Trotzdem als Story prüfen“", () => {
    checked(PRESETS.keineStory.story, "");
    const box = screen.getByTestId("non-story");
    expect(box).toHaveTextContent("Erkannt an: „Fehler“");
    expect(within(box).getAllByRole("listitem")).toHaveLength(5);
    expect(screen.getByTestId("summary")).toHaveTextContent("Keine User Story – eher eine Fehlermeldung");
    fireEvent.click(screen.getByRole("button", { name: "Trotzdem als Story prüfen" }));
    expect(screen.queryByTestId("non-story")).toBeNull();
    expect(screen.getAllByRole("article").length).toBeGreaterThan(0);
  });

  it("SPIDR panel: collapsed with signals, expands to slices", () => {
    checked();
    expect(screen.getByText("Signale für Paths, Interfaces, Data. Aufklappen für Schnittvorschläge aus deiner Story.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Schneiden mit SPIDR" }));
    expect(screen.getByText("„PDF, Excel, CSV“ → Data")).toBeInTheDocument();
    expect(screen.getAllByText("Schnittvorschlag aus deiner Story")).toHaveLength(3);
  });

  it("no network request with user text during the check", () => {
    const spy = vi.spyOn(globalThis, "fetch");
    checked();
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe("page /lintmystory – collapsing, language, improved version, principles", () => {
  it("input and result collapse with a summary line; the other takes full width", () => {
    const { story, check } = setup();
    fill(story, B.story);
    fireEvent.click(check);
    const inputBtn = screen.getByRole("button", { name: "Eingabe" });
    fireEvent.click(inputBtn);
    expect(inputBtn).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText(/^„Als User möchte ich Rechnungen.*“ · 0 Kriterien$/)).toBeInTheDocument();
    const result = screen.getByRole("region", { name: "Ergebnis" });
    expect(result.className).toMatch(/colFull/);
    fireEvent.click(screen.getByRole("button", { name: "Ergebnis" }));
    expect(screen.getByText("6 Hinweise, keine Fragen zur Selbstprüfung", { selector: "p" })).toBeInTheDocument();
  });

  it("language switch Auto · DE · EN; Auto follows the language of the checked story", () => {
    const { story, check } = setup();
    expect(screen.getByRole("button", { name: "Auto" })).toHaveAttribute("aria-pressed", "true");
    fill(story, PRESETS.gutEn.story);
    fireEvent.click(check);
    expect(screen.getByRole("heading", { level: 2, name: "Result" })).toBeInTheDocument();
    expect(screen.getByText("Result").closest("[lang]")).toHaveAttribute("lang", "en");
    fireEvent.click(screen.getByRole("button", { name: "DE" }));
    expect(screen.getByRole("heading", { level: 2, name: "Ergebnis" })).toBeInTheDocument();
  });

  it("improved version: before = checked state, placeholders, derived block, copy with feedback", async () => {
    const { story, check } = setup();
    /* after setup(): user-event installs its own clipboard stub */
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    fill(story, PRESETS.ohneKriterien.story);
    fireEvent.click(check);
    fill(story, "geändert");
    const after = screen.getByTestId("improved-after");
    expect(within(after).getByText("AUS DER STORY ABGELEITET")).toBeInTheDocument();
    expect(within(after).getByText("abgeleitet aus „PDF“")).toBeInTheDocument();
    expect(within(after).getAllByText("[Ausgangslage]")[0].tagName).toBe("SPAN");
    /* before = checked state (not the changed input) – here identical to the improved story */
    expect(screen.getAllByText(PRESETS.ohneKriterien.story, { selector: "p" })).toHaveLength(2);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Verbesserte Fassung kopieren" })); });
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Aus der Story abgeleitet:"));
    expect(screen.getByRole("button", { name: "Kopiert" })).toBeInTheDocument();
  });

  it("good story: „Keine sichere Umformulierung nötig“", () => {
    const { story, crit, check } = setup();
    fill(story, PRESETS.gut.story);
    fill(crit, PRESETS.gut.crit);
    fireEvent.click(check);
    expect(screen.getByText(/Keine sichere Umformulierung nötig/)).toBeInTheDocument();
  });

  it("link with #prinzipien (from the teaser) opens the principles", () => {
    window.history.replaceState(null, "", "#prinzipien");
    try {
      setup();
      expect(screen.getByRole("button", { name: "Die Prinzipien" })).toHaveAttribute("aria-expanded", "true");
    } finally {
      window.history.replaceState(null, "", window.location.pathname);
    }
  });

  it("principles: collapsed by default, 12 cards with checks, self-assessment, source and link", () => {
    setup();
    const btn = screen.getByRole("button", { name: "Die Prinzipien" });
    expect(btn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(btn);
    const list = document.getElementById("prinz-liste")!;
    const cards = within(list).getAllByRole("article");
    expect(cards).toHaveLength(12);
    expect(within(list).getAllByText("PRÜFT DIE WERKSTATT")).toHaveLength(12);
    expect(within(list).getAllByText("BEURTEILST DU SELBST")).toHaveLength(12);
    expect(within(cards[2]).getByRole("link", { name: "Zur Quelle" })).toHaveAttribute("href", "https://xp123.com/invest-in-good-stories-and-smart-tasks/");
  });

  it("localStorage is off by default and nothing is stored", () => {
    expect(REMEMBER_INPUT).toBe(false);
    const { story } = setup();
    fill(story, "Als A möchte ich B");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
