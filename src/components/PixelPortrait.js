import Decode from "./Decode";
import { useEffect, useRef } from "react";

// Match the photo's object-fit: cover at each resolution.
function mosaic(image, width, height, block) {
  const layer = document.createElement("canvas");
  layer.width = Math.ceil(width / block);
  layer.height = Math.ceil(height / block);
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const w = width / scale, h = height / scale;
  layer.getContext("2d").drawImage(image,
    (image.naturalWidth - w) / 2, (image.naturalHeight - h) / 2, w, h,
    0, 0, layer.width, layer.height);
  return layer;
}

export default function PixelPortrait() {
  const photo = useRef(null);
  const overlay = useRef(null);

  useEffect(() => {
    const image = photo.current;
    const canvas = overlay.current;
    const section = image.closest(".section");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    function stop() {
      cancelAnimationFrame(frame);
      canvas.hidden = true;
    }
    function play() {
      stop();
      if (reduced.matches || !section.classList.contains("on-stage") || !image.naturalWidth) return;
      const w = image.clientWidth, h = image.clientHeight;
      const ctx = canvas.getContext("2d");
      if (!w || !h || !ctx) return;
      canvas.width = w;
      canvas.height = h;
      ctx.imageSmoothingEnabled = false;
      const layers = [18, 8, 3].map(block => mosaic(image, w, h, block));
      const cols = layers[0].width, rows = layers[0].height;
      const reverse = section.dataset.direction === "up";
      const tiles = Array.from({ length: cols * rows }, (_, i) => {
        const x = i % cols, y = Math.floor(i / cols);
        const row = reverse ? rows - 1 - y : y;
        const delay = 540 * row / rows + 120 * x / cols + Math.random() * 175;
        return { x: Math.floor(x*w/cols), y: Math.floor(y*h/rows), delay };
      });
      const tw = Math.ceil(w/cols), th = Math.ceil(h/rows);
      const start = performance.now();
      let previous = -40;
      function paint(now) {
        const elapsed = now - start;
        if (elapsed >= 1410) return stop();
        frame = requestAnimationFrame(paint);
        if (elapsed - previous < 32) return;
        previous = elapsed;
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#19162b";
        ctx.fillRect(0, 0, w, h);
        for (const {x, y, delay} of tiles) {
          const age = elapsed - delay;
          if (age >= 560) {
            // Let the original full-resolution photo show through.
            ctx.clearRect(x, y, tw, th);
          } else if (age < 0) {
            ctx.fillStyle = "rgba(181,166,255,.13)";
            ctx.fillRect(x, y, tw-1, th-1);
          } else if (age < 55) {
            ctx.fillStyle = delay % 5 < 1 ? "#ff8659" : "#ac9ee5";
            ctx.fillRect(x, y, tw-1, th-1);
          } else {
            const layer = layers[age < 235 ? 0 : age < 405 ? 1 : 2];
            ctx.drawImage(layer, x*layer.width/w, y*layer.height/h,
              tw*layer.width/w, th*layer.height/h, x, y, tw, th);
          }
        }
      }
      paint(start);
      canvas.hidden = false;
    }
    const observer = new MutationObserver(play);
    observer.observe(section, { attributes:true, attributeFilter:["class"] });
    image.addEventListener("load", play);
    reduced.addEventListener("change", stop);
    window.addEventListener("resize", stop);
    play();
    return () => {
      stop();
      observer.disconnect();
      image.removeEventListener("load", play);
      reduced.removeEventListener("change", stop);
      window.removeEventListener("resize", stop);
    };
  }, []);

  return <div className="about-media">
    <div className="portrait-frame">
      <img ref={photo} src="/ressources/photo.jpg" alt="Jérémy Perbost" loading="lazy" />
      <canvas hidden ref={overlay} aria-hidden="true" />
    </div>
    <span className="portrait-caption"><Decode>JP / PORTRAIT 01</Decode></span>
  </div>;
}
