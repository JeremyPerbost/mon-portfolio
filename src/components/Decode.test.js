import { act, fireEvent, render, screen } from "@testing-library/react";
import Decode from "./Decode";

function animate(element, phase) {
  const event = new Event("animation" + phase, { bubbles: true });
  Object.defineProperty(event, "animationName", { value: "decode-copy" });
  fireEvent(element, event);
}

test("decodes accented letters and numbers without changing the accessible name", () => {
  const label = "Équipe 42";
  render(<button><Decode>{label}</Decode></button>);
  const copy = screen.getByText(label);
  animate(copy, "start");
  expect(copy.querySelectorAll("[data-a]")).toHaveLength(8);
  expect(screen.getByRole("button", { name: label })).toBeVisible();
  animate(copy, "end");
  expect(copy.childElementCount).toBe(0);
  expect(copy.textContent).toBe(label);
});

test("cleans up temporary glyphs after an interrupted transition", () => {
  jest.useFakeTimers();
  try {
    render(<Decode>Projets</Decode>);
    const copy = screen.getByText("Projets");
    animate(copy, "start");
    expect(copy.querySelector("[data-a]")).toBeTruthy();
    act(() => jest.advanceTimersByTime(1000));
    expect(copy.childElementCount).toBe(0);
  } finally {
    jest.useRealTimers();
  }
});
