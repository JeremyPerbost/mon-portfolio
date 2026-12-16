import { memo, useEffect, useState } from "react";
import { symbol } from "./AnimatedTitle";

// Keep one ordinary text node at rest. Only the entering section needs glyphs.
function Decode({ children }) {
  const text = String(children);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    // A section can leave before animationend (rapid navigation, closed details).
    const timer = setTimeout(() => setPlaying(false), 950);
    return () => clearTimeout(timer);
  }, [playing]);

  const letters = playing ? Array.from(text) : [];
  const step = Math.min(20, 350 / Math.max(1, letters.length));
  return (
    <bdi key={text} className="decode"
      onAnimationStart={event => {
        if (event.animationName === "decode-copy") setPlaying(true);
      }}
      onAnimationEnd={event => {
        if (event.animationName === "decode-copy") setPlaying(false);
      }}>
      {playing ? <>
        <bdi className="sr-only">{text}</bdi>
        <bdi aria-hidden="true" className="decode-ink">
          {letters.map((letter, i) => /[\p{L}\p{N}]/u.test(letter) ?
            <bdi key={i} style={{ "--lag": Math.round(i * step) + "ms" }}
              data-a={symbol(i, 0)} data-b={symbol(i, 1)}
              data-c={symbol(i, 2)} data-d={symbol(i, 3)}>{letter}</bdi> : letter)}
        </bdi>
      </> : text}
    </bdi>
  );
}

export default memo(Decode);
