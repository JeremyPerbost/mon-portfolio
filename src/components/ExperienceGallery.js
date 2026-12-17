import React, { useEffect, useRef, useState } from "react";
import Decode from "./Decode";
import AnimatedTitle from "./AnimatedTitle";
import "./Atlas.css";

export default function ExperienceGallery({ experiences }) {
  const globe = useRef(null);
  const scene = useRef(null);
  const [active, setActive] = useState(0);
  const current = useRef(0);
  const place = experiences[active];

  function visit(index) {
    current.current = index;
    setActive(index);
    scene.current?.fly(index);
  }

  useEffect(() => {
    let disposed = false;
    const canvas = globe.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("./atlas").then(({ createAtlas }) => {
        if (!disposed) scene.current = createAtlas(canvas, experiences, current.current, visit);
      }).catch(() => { canvas.hidden = true; });
    }, { rootMargin: "75% 0px" });
    observer.observe(canvas);
    return () => {
      disposed = true;
      observer.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, [experiences]);

  const step = delta => visit((active + delta + experiences.length) % experiences.length);
  return (
    <div className="experience-gallery atlas" role="region" aria-label="Parcours international"
      onKeyDown={event => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          step(event.key === "ArrowRight" ? 1 : -1);
        }
      }}>
      <header className="experience-header">
        <AnimatedTitle>Expériences</AnimatedTitle>
        <div className="experience-arrows">
          <button type="button" onClick={() => step(-1)} aria-label="Expérience précédente">←</button>
          <button type="button" onClick={() => step(1)} aria-label="Expérience suivante">→</button>
        </div>
      </header>
      <div className="atlas-stage">
        <div className="atlas-view">
          <canvas ref={globe} aria-label="Globe terrestre interactif" role="img"/>
          <span className="atlas-coords">{place.lat.toFixed(1)}° N &nbsp; {Math.abs(place.lon).toFixed(1)}° {place.lon < 0 ? "O" : "E"}</span>
          <span className="atlas-hint">↔ &nbsp; Glisser pour tourner</span>
        </div>
        <div className="atlas-panel">
          <div className="atlas-stops" role="group" aria-label="Destinations">
            {experiences.map(({ country }, i) => (
              <button type="button" key={country} aria-pressed={i === active}
                onClick={() => visit(i)}>{country}</button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <article key={place.title}>
              <div className="atlas-meta">
                <Decode>{place.project ? "Stage international" : "Formation"}</Decode>
                {place.logo && <img src={place.logo} alt={place.logoAlt} />}
              </div>
              <h3><Decode>{place.title}</Decode></h3>
              {place.project && <p className="atlas-date"><Decode>{place.date}</Decode></p>}
              <p className="atlas-copy"><Decode>{place.summary}</Decode></p>
              {place.project && <details className="experience-more">
                <summary><Decode>Voir la mission</Decode></summary>
                <p><Decode>{place.project}</Decode></p>
                <a href={place.supervisorHref} target={place.supervisorHref.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"><Decode>{place.supervisorName}</Decode> ↗</a>
              </details>}
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
