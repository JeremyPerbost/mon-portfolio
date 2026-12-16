import { fireEvent, render, screen } from "@testing-library/react";
import PixelPortrait from "./PixelPortrait";
import AnimatedTitle from "./AnimatedTitle";

test("the accessible heading remains readable throughout decoding", () => {
  render(<AnimatedTitle>À propos</AnimatedTitle>);
  const heading = screen.getByRole("heading", { name: "À propos" });
  expect(heading).toHaveTextContent("À propos.");
  expect(heading.querySelectorAll(".glyph")).toHaveLength(7);
});

test("rebuilds the portrait once loaded and restores the original when motion is reduced", () => {
  const change = new EventTarget();
  change.matches = false;
  const original = window.matchMedia;
  window.matchMedia = () => change;
  const context = { drawImage: jest.fn(), fillRect: jest.fn(), clearRect: jest.fn() };
  jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context);
  const { unmount } = render(<section className="section on-stage"><PixelPortrait /></section>);
  try {
    const photo = screen.getByRole("img", { name: "Jérémy Perbost" });
    Object.defineProperties(photo, {
      naturalWidth: {value:400}, naturalHeight: {value:500},
      clientWidth: {value:200}, clientHeight: {value:250}
    });
    const overlay = photo.nextElementSibling;
    expect(overlay.hidden).toBe(true);
    fireEvent.load(photo);
    expect(overlay.hidden).toBe(false);
    expect(context.drawImage).toHaveBeenCalledTimes(3);
    change.matches = true;
    change.dispatchEvent(new Event("change"));
    expect(overlay.hidden).toBe(true);
    fireEvent.load(photo);
    expect(overlay.hidden).toBe(true);
  } finally {
    unmount();
    jest.restoreAllMocks();
    window.matchMedia = original;
  }
});
