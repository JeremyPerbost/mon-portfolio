import { fireEvent, render, screen } from "@testing-library/react";
import ExperienceGallery from "./ExperienceGallery";

test("navigation circulaire et fiches accessibles avant le chargement du globe", () => {
  const saved = window.IntersectionObserver;
  window.IntersectionObserver = class { observe() {} disconnect() {} };
  try {
    const stops = ["États-Unis", "Togo", "France"].map((country, i) => ({
      country, title: ["ASU", "AJVDEC", "CY Tech"][i], lat: 10, lon: 5, summary: country,
      project: i < 2 ? "Mission" : null, supervisorHref: "mailto:test@example.org", supervisorName: "Contact",
    }));
    const { unmount } = render(<ExperienceGallery experiences={stops} />);
    const next = screen.getByRole("button", { name: "Expérience suivante" });
    fireEvent.click(next);
    expect(screen.getByText("AJVDEC")).toBeTruthy();
    fireEvent.keyDown(next, { key: "ArrowRight" });
    expect(screen.getByText("CY Tech")).toBeTruthy();
    expect(screen.queryByText("Voir la mission")).toBeNull();
    fireEvent.click(next);
    expect(screen.getByText("ASU")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Togo" }));
    expect(screen.getByRole("button", { name: "Togo" }).getAttribute("aria-pressed")).toBe("true");
    unmount();
  } finally {
    window.IntersectionObserver = saved;
  }
});
