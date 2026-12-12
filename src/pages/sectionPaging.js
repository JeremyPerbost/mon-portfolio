// The outer scroller owns the page positions. Only oversized content can
// consume a vertical gesture before it reaches the next page.
export default function sectionPaging(scroller, sections) {
  let lastWheel = -Infinity;
  let lockedUntil = 0;
  let distance = 0;
  let direction = 0;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  function move(step) {
    const index = Math.round(scroller.scrollTop / scroller.clientHeight);
    const target = sections[index + step];
    if (!target) return;
    scroller.scrollTo({
      top: target.offsetTop,
      behavior: reduced.matches ? "instant" : "smooth",
    });
  }

  function canScroll(target, step) {
    const panel = target.closest("textarea, .section");
    return panel && (step < 0 ? panel.scrollTop > 1 :
      panel.scrollHeight - panel.clientHeight - panel.scrollTop > 1);
  }

  function wheel(event) {
    if (event.ctrlKey || event.shiftKey || event.defaultPrevented ||
        !event.deltaY || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const step = Math.sign(event.deltaY);
    const now = performance.now();
    const continuing = now - lastWheel < 155 && step === direction;
    lastWheel = now;
    direction = step;
    if (!continuing) distance = 0;
    if (now < lockedUntil || (continuing && distance === Infinity)) {
      event.preventDefault();
      return;
    }
    if (canScroll(event.target, step)) return;
    event.preventDefault();
    distance += Math.abs(event.deltaY) * (event.deltaMode ? 16 : 1);
    if (distance < 5) return;
    distance = Infinity;
    lockedUntil = now + (reduced.matches ? 100 : 480);
    move(step);
  }

  function keydown(event) {
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey ||
        event.target.closest("input,textarea,select,[contenteditable=true],.terminal-game")) return;
    const step = {ArrowDown:1, PageDown:1, ArrowUp:-1, PageUp:-1}[event.key];
    if (!step || canScroll(event.target, step)) return;
    event.preventDefault();
    if (!event.repeat) move(step);
  }

  window.addEventListener("wheel", wheel, {passive:false});
  window.addEventListener("keydown", keydown);
  return () => {
    window.removeEventListener("wheel", wheel);
    window.removeEventListener("keydown", keydown);
  };
}
