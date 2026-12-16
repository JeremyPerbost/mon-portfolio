import Decode from "./Decode";
import AnimatedTitle from "./AnimatedTitle";
import React, { useRef, useState } from "react";


export default function ExperienceGallery({ experiences }) {
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);

  const goTo = (index) => {
    const track = trackRef.current;
    const next = Math.max(0, Math.min(experiences.length - 1, index));
    track.scrollTo({
      left: next * track.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    const destinations = {
      ArrowRight: active + 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: experiences.length - 1,
    };

    if (event.key in destinations) {
      event.preventDefault();
      goTo(destinations[event.key]);
    }
  };

  return (
    <div className="experience-gallery" role="region" aria-roledescription="carrousel" aria-label="Expériences professionnelles">
      <header className="experience-header">
        <AnimatedTitle>Expériences</AnimatedTitle>
      </header>

      <div
        className="experience-track"
        ref={trackRef}
        tabIndex={0}
        aria-label="Expériences : utilisez les flèches gauche et droite pour parcourir"
        onKeyDown={handleKeyDown}
        onScroll={() => {
          const track = trackRef.current;
          if (track?.clientWidth) setActive(Math.round(track.scrollLeft / track.clientWidth));
        }}
      >
        {experiences.map((experience, index) => (
          <article
            className="experience-slide"
            key={experience.title}
            role="group"
            aria-roledescription="diapositive"
            aria-label={`${index + 1} sur ${experiences.length} : ${experience.title}`}
            inert={index !== active ? true : undefined}
          >
            <div className="experience-card">
              <div className="experience-summary">
                <p className="experience-kicker"><Decode>Stage international</Decode></p>
                <h3><Decode>{experience.title}</Decode></h3>
                <p className="experience-date"><Decode>{experience.date}</Decode></p>
                {experience.logo && <img src={experience.logo} alt={experience.logoAlt} loading="lazy" />}
              </div>

              <div className="experience-details">
                <div className="experience-details__copy">
                  <div>
                    <p className="experience-label"><Decode>Mission</Decode></p>
                    <p className="experience-description"><Decode>{experience.summary}</Decode></p>
                  </div>
                  <details className="experience-more"><summary><Decode>Voir la mission</Decode></summary><p><Decode>{experience.project}</Decode></p><a href={experience.supervisorHref} target={experience.supervisorHref.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"><Decode>{experience.supervisorName}</Decode> ↗</a></details>
                </div>

              </div>
            </div>
          </article>
        ))}
      </div>

      <footer className="experience-navigation">
        <div className="experience-position" aria-live="polite" aria-atomic="true">
          <strong><Decode>{String(active + 1).padStart(2, "0")}</Decode></strong><span> <Decode>{"/ " + String(experiences.length).padStart(2, "0")}</Decode></span>
        </div>
        <div className="experience-arrows">
          <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Expérience précédente">←</button>
          <button type="button" onClick={() => goTo(active + 1)} disabled={active === experiences.length - 1} aria-label="Expérience suivante">→</button>
        </div>
      </footer>
    </div>
  );
}
