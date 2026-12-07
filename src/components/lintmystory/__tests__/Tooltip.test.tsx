import { fireEvent, render, screen } from "@testing-library/react";
import { Tooltip } from "../Tooltip";

describe("Tooltip (WCAG 1.4.13)", () => {
  const box = () => screen.getByRole("tooltip", { hidden: true });

  it("is a real button whose name is the help text", () => {
    render(<Tooltip label="Hilfetext" />);
    expect(screen.getByRole("button", { name: "Hilfetext" })).toBeInTheDocument();
    expect(box()).not.toBeVisible();
  });
  it("opens on hover and stays open while the pointer is over the box", () => {
    const { container } = render(<Tooltip label="Hilfetext" />);
    fireEvent.mouseEnter(container.firstChild as Element);
    expect(box()).toBeVisible();
    fireEvent.mouseEnter(box());
    expect(box()).toBeVisible();
    fireEvent.mouseLeave(container.firstChild as Element);
    expect(box()).not.toBeVisible();
  });
  it("opens on focus and closes with Escape", () => {
    render(<Tooltip label="Hilfetext" />);
    fireEvent.focus(screen.getByRole("button"));
    expect(box()).toBeVisible();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(box()).not.toBeVisible();
  });
  it("opens and closes on tap", () => {
    render(<Tooltip label="Hilfetext" />);
    fireEvent.click(screen.getByRole("button"));
    expect(box()).toBeVisible();
    fireEvent.click(screen.getByRole("button"));
    expect(box()).not.toBeVisible();
  });
  it("closes when tapping elsewhere", () => {
    render(<div><Tooltip label="Hilfetext" /><p>außen</p></div>);
    fireEvent.click(screen.getByRole("button"));
    fireEvent.pointerDown(screen.getByText("außen"));
    expect(box()).not.toBeVisible();
  });
});
