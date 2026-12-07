import { render, screen, within } from "@testing-library/react";
import { analyze } from "@/lib/lintmystory";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { LintMyStoryTeaser } from "../Teaser";
import { EXCERPT, TEASER } from "../texts";

describe("teaser – content (DE)", () => {
  beforeEach(() => { render(<LintMyStoryTeaser lang="de" />); });

  it("eyebrow, name, core sentence and the sentence on the principles", () => {
    expect(screen.getByText("Werkzeug · kostenlos · ohne Anmeldung")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "LintMyStory" })).toBeInTheDocument();
    expect(screen.getByText("Die zweite Meinung zu deiner User Story.")).toBeInTheDocument();
    const p = screen.getByText(/INVEST/);
    expect(p.textContent).toMatch(/ISO\s29148/);
    expect(p.textContent).toMatch(/Gegeben\/Wenn\/Dann/);
  });

  it("three promises, each with a decorative symbol", () => {
    const list = screen.getByRole("list", { name: "Versprechen" });
    const items = within(list).getAllByRole("listitem");
    expect(items.map((li) => li.querySelector("strong")!.textContent)).toEqual(["Nachvollziehbar", "Verlässlich", "Privat"]);
    for (const li of items) expect(li.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
  });

  it("button „Story prüfen“ → /lintmystory/ and link „Die Prinzipien ansehen“ → #prinzipien", () => {
    expect(screen.getByRole("link", { name: "Story prüfen" })).toHaveAttribute("href", "/lintmystory/");
    expect(screen.getByRole("link", { name: "Die Prinzipien ansehen" })).toHaveAttribute("href", "/lintmystory/#prinzipien");
  });

  it("excerpt of a real check: story with markings and „4 von 6 Hinweisen“", () => {
    const fig = screen.getByRole("figure");
    expect(within(fig).getByText("4 von 6 Hinweisen")).toBeInTheDocument();
    expect(fig.querySelectorAll("mark")).toHaveLength(3);
    expect(within(fig).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "SZu groß", "TKeine Akzeptanzkriterien", "VNutzen ist leer", "Story-VorlageRolle zu allgemein",
    ]);
    expect(within(fig).getByText("+ 2 weitere")).toBeInTheDocument();
  });
});

describe("teaser – EN and options", () => {
  it("English texts", () => {
    render(<LintMyStoryTeaser lang="en" />);
    expect(screen.getByText("Tool · free · no sign-in")).toBeInTheDocument();
    expect(screen.getByText("A second opinion on your user story.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Check a story" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See the principles" })).toBeInTheDocument();
    expect(screen.getByText("4 of 6 findings")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Promises" })).toBeInTheDocument();
  });

  it("href is configurable for the website", () => {
    render(<LintMyStoryTeaser lang="de" href="/werkzeuge/lintmystory" />);
    expect(screen.getByRole("link", { name: "Story prüfen" })).toHaveAttribute("href", "/werkzeuge/lintmystory");
    expect(screen.getByRole("link", { name: "Die Prinzipien ansehen" })).toHaveAttribute("href", "/werkzeuge/lintmystory#prinzipien");
  });

  it("the section is labelled by its heading and carries its language", () => {
    const { container } = render(<LintMyStoryTeaser lang="en" />);
    const section = container.querySelector("section")!;
    expect(section).toHaveAttribute("lang", "en");
    expect(screen.getByRole("region", { name: "LintMyStory" })).toBe(section);
  });
});

describe("teaser – the excerpt stays a real check", () => {
  for (const lang of ["de", "en"] as const) {
    it(`${lang}: count, order, titles, principles and marked text equal analyze()`, () => {
      const ex = EXCERPT[lang];
      const r = analyze(ex.story, "");
      expect(r.lang).toBe(lang);
      expect(r.findings).toHaveLength(ex.total);
      expect(ex.total).toBe(6);
      const shown = r.findings.slice(0, ex.findings.length);
      expect(ex.findings.map((f) => [f.principle, f.title])).toEqual(shown.map((f) => [f.principle, f.title]));
      const marked = shown.flatMap((f) => f.spans.map((s) => ex.story.slice(s.start, s.end)));
      expect(ex.findings.flatMap((f) => f.marks)).toEqual(marked);
      expect(TEASER[lang].count(ex.findings.length, ex.total)).toMatch(/^4 /);
    });
  }
});

describe("teaser – self-contained", () => {
  it("imports nothing outside its own folder", () => {
    const dir = resolve(process.cwd(), "src/components/lintmystory-teaser");
    for (const f of readdirSync(dir).filter((n) => /\.(ts|tsx)$/.test(n))) {
      const imports = [...readFileSync(resolve(dir, f), "utf8").matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
      for (const i of imports) expect(i === "react" || i.startsWith("./"), `${f}: ${i}`).toBe(true);
    }
  });
});
