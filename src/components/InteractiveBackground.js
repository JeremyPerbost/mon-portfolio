import { useEffect, useRef } from "react";
import { followLight, startLight } from "./studioLight";
import "./InteractiveBackground.css";

export default function InteractiveBackground() {
  const glow = useRef(null);
  useEffect(() => {
    const stop = startLight();
    const unfollow = followLight((x,y) => {
      glow.current.style.transform = "translate3d("+((1+x)*50)+"vw,"+((1-y)*50)+"vh,0)";
    });
    return () => { unfollow(); stop(); };
  }, []);
  return (
    <div className="ambient-background" aria-hidden="true">
      <div className="ambient-halo" />
      <div ref={glow} className="studio-glow" />
      <div className="ambient-grid" />
    </div>
  );
}
