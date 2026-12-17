import { useEffect, useRef } from "react";
import "./MagneticCursor.css";

const native = "input, textarea, select, [contenteditable=true], .terminal-game, :disabled, iframe";
const controls = "a[href], button, summary, .atlas-view canvas";
const icons = {
  drag: "M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5",
  hold: "M3 8l4 4-4 4M21 8l-4 4 4 4M10 12h4",
  spin: "M20 10a8 8 0 1 0-1 6M20 4v6h-6",
  insert: "M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5",
  link: "M5 19 19 5M6 5h13v13",
  light: "M12 3a9 9 0 0 1 0 18V3M12 3a9 9 0 0 0 0 18",
};

function shape(control, pressed) {
  if (!control) return "idle";
  if (control.matches(".atlas-view canvas")) return pressed ? "hold" : "drag";
  if (control.matches(".skill-pin,.console-stage")) return "spin";
  if (control.matches(".mini-cart")) return "insert";
  if (control.matches(".workstation")) return "light";
  if (control.matches("a[target=_blank]")) return "link";
  return "focus";
}

export default function MagneticCursor() {
  const pointer = useRef(null);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    const root = document.documentElement;
    const dot = pointer.current;
    const ring = dot.firstElementChild;
    let x, y, left, top, last, frame, target, pressed = false;

    function reset() {
      root.classList.remove("magnetic-on");
      cancelAnimationFrame(frame);
      frame = last = target = null;
      pressed = false;
    }

    function draw(now) {
      frame = null;
      let tx = x, ty = y, w = 30, h = 30;
      const control = target.closest(controls);
      const mode = shape(control, pressed);
      if (mode === "focus") {
        const rect = control.getBoundingClientRect();
        // Pull the outline towards the control while the dot stays pixel accurate.
        const dx = rect.left + rect.width / 2 - x;
        const dy = rect.top + rect.height / 2 - y;
        if (rect.width <= 235 && rect.height <= 85) {
          tx += dx * .92;
          ty += dy * .92;
          w = rect.width + 10;
          h = rect.height + 8;
        } else {
          tx += Math.max(-7, Math.min(7, dx));
          ty += Math.max(-7, Math.min(7, dy));
          w = h = 42;
        }
      } else if (mode !== "idle") {
        w = h = 34;
        tx += x > window.innerWidth - 52 ? -27 : 27;
        ty += y < 50 ? 26 : -26;
      }
      if (!last) { left = tx; top = ty; }
      const ease = 1 - Math.exp(-(last ? Math.min(32, now - last) : 16) / 46);
      left += (tx - left) * ease;
      top += (ty - top) * ease;
      dot.dataset.mode = mode;
      dot.classList.toggle("is-down", pressed);
      ring.style.width = w + "px";
      ring.style.height = h + "px";
      ring.style.transform = "translate3d(" + (left-x) + "px," + (top-y) + "px,0) translate(-50%,-50%)";
      root.classList.add("magnetic-on");
      last = now;
      if (Math.abs(tx-left) + Math.abs(ty-top) > .2) schedule();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function aim(event) {
      if (media.matches || event.pointerType !== "mouse" || !event.target.closest || event.target.closest(native)) {
        if (target) reset();
        return;
      }
      target = event.target;
      pressed = Boolean(event.buttons & 1);
      x = event.clientX;
      y = event.clientY;
      dot.style.transform = "translate3d(" + x + "px," + y + "px,0)";
      schedule();
    }
    function refresh() {
      if (!target || pressed) return;
      target = document.elementFromPoint(x, y);
      if (!target || target.closest(native)) reset();
      else schedule();
    }
    const events = { pointermove:aim, pointerdown:aim, pointerup:aim, pointercancel:reset,
      blur:reset, resize:reset, keydown:reset, dragstart:reset };
    Object.entries(events).forEach(([name, fn]) => window.addEventListener(name, fn));
    document.addEventListener("scroll", refresh, true);
    document.addEventListener("pointerleave", reset);
    media.addEventListener("change", reset);
    return () => {
      reset();
      Object.entries(events).forEach(([name, fn]) => window.removeEventListener(name, fn));
      document.removeEventListener("scroll", refresh, true);
      document.removeEventListener("pointerleave", reset);
      media.removeEventListener("change", reset);
    };
  }, []);

  return <div ref={pointer} className="magnetic-cursor" aria-hidden="true">
    <div className="magnetic-ring">
      {Object.entries(icons).map(([name, path]) => (
        <svg key={name} className={"cursor-" + name} viewBox="0 0 24 24">
          <path d={path} />
        </svg>
      ))}
    </div>
  </div>;
}
