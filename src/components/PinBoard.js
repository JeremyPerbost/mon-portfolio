import { useEffect, useRef } from "react";
import Decode from "./Decode";
import "./PinBoard.css";

const paths = [
  "M9 5 2 12l7 7M15 5l7 7-7 7M14 2l-4 20",
  "M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
  "M3 4h18v16H3zM7 9l3 3-3 3M13 15h4",
];

export default function PinBoard({ groups }) {
  const board = useRef(null);
  useEffect(() => {
    const root = board.current;
    if (!window.IntersectionObserver) return;
    let disposed = false, release;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("./pinRenderer").then(({ mountPins }) => {
        if (!disposed) release = mountPins(root);
      }).catch(() => { /* Keep the original illustrations available offline. */ });
    }, {rootMargin:"200px"});
    observer.observe(root);
    return () => {
      disposed = true;
      observer.disconnect();
      release?.();
    };
  }, []);
  return <div ref={board} className="pin-board">
    {groups.map(({title, items}, category) => (
      <div className="pin-tray" key={title} role="group" aria-label={title}>
        <h3>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d={paths[category]} /></svg>
          <Decode>{title}</Decode>
        </h3>
        <div className="pin-row" style={{"--count":items.length}}>
          {items.map(({src,alt},index) => (
            <button type="button" className="skill-pin" key={alt}
              style={{"--order":index+category*3}}
              aria-label={alt} title="Faire tourner le pin">
              <span className="pin-model" aria-hidden="true">
                <canvas width="224" height="224" />
                <img src={src} alt="" loading="lazy" />
              </span>
              <Decode>{alt}</Decode>
            </button>
          ))}
        </div>
      </div>
    ))}
  </div>;
}
