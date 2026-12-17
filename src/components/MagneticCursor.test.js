import { fireEvent, render, waitFor } from "@testing-library/react";
import MagneticCursor from "./MagneticCursor";

test("the cursor adapts to its target and releases native input", async () => {
  const saved = window.matchMedia;
  const media = { matches:false, addEventListener:jest.fn(), removeEventListener:jest.fn() };
  window.matchMedia = () => media;
  try {
    const { container, unmount } = render(<>
      <MagneticCursor />
      <button><span>Go</span></button>
      <div className="atlas-view"><canvas /></div>
      <input />
    </>);
    const dot = container.querySelector(".magnetic-cursor");
    function move(selector, buttons = 0, pointerType = "mouse") {
      const event = new MouseEvent("pointermove", { bubbles:true, clientX:90, clientY:60, buttons });
      Object.defineProperty(event, "pointerType", { value:pointerType });
      fireEvent(container.querySelector(selector), event);
    }
    const enabled = () => document.documentElement.classList.contains("magnetic-on");
    move("span");
    await waitFor(() => expect(dot.dataset.mode).toBe("focus"));
    expect(enabled()).toBe(true);
    move("canvas");
    await waitFor(() => expect(dot.dataset.mode).toBe("drag"));
    move("canvas", 1);
    await waitFor(() => expect(dot.dataset.mode).toBe("hold"));
    move("input");
    expect(enabled()).toBe(false);
    move("button", 0, "touch");
    expect(enabled()).toBe(false);
    media.matches = true;
    move("button");
    expect(enabled()).toBe(false);
    unmount();
  } finally {
    window.matchMedia = saved;
  }
});
