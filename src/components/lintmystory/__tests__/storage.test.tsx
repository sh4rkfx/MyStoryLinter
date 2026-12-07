import { fireEvent, render, screen } from "@testing-library/react";
import { LintMyStory } from "../LintMyStory";

// Switch the constant on for this file only – the shipped default stays off (see LintMyStory.test.tsx).
vi.mock("../config", () => ({ REMEMBER_INPUT: true, STORAGE_KEY: "lintmystory:v1" }));

const STORY = "Als Kundin möchte ich Rechnungen als PDF laden, damit ich sie ablegen kann.";

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

function checkStory() {
  fireEvent.change(screen.getByLabelText("User Story"), { target: { value: STORY } });
  fireEvent.click(screen.getByRole("button", { name: "Prüfen" }));
}

describe("localStorage when switched on", () => {
  it("stores the input under „lintmystory:v1“ and restores it on the next visit", () => {
    const first = render(<LintMyStory />);
    checkStory();
    expect(JSON.parse(window.localStorage.getItem("lintmystory:v1")!)).toEqual({ story: STORY, crit: "" });
    first.unmount();
    render(<LintMyStory />);
    expect((screen.getByLabelText("User Story") as HTMLTextAreaElement).value).toBe(STORY);
  });

  it("does not break when storage throws (try/catch)", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    render(<LintMyStory />);
    expect(() => checkStory()).not.toThrow();
    expect(screen.getByTestId("summary")).toBeInTheDocument();
  });

  it("ignores corrupt stored data", () => {
    window.localStorage.setItem("lintmystory:v1", "{kaputt");
    render(<LintMyStory />);
    expect((screen.getByLabelText("User Story") as HTMLTextAreaElement).value).toBe("");
  });
});
