import Decode from "./Decode";
import AnimatedTitle from "./AnimatedTitle";
import React, { useRef, useState, useEffect } from "react";
import CartridgeConsole from "./CartridgeConsole";
import { covers } from "./cartridgeArt";

export default function ProjectGallery({ projects }) {
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);

  const swipe = useRef(null);
  const selected = projects[active];
  const shelf = useRef(null);
  useEffect(() => {
    const row = shelf.current;
    if (!window.IntersectionObserver) return;
    let disposed = false, release;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("./cartridgeShelf").then(({mountShelf}) => {
        if (!disposed) release = mountShelf(row);
      }).catch(() => { /* Keep the illustrated buttons if the 3D chunk is offline. */ });
    }, { rootMargin:"200px" });
    observer.observe(row);
    return () => {
      disposed = true;
      observer.disconnect();
      release?.();
    };
  }, []);
  useEffect(() => {
    const row = shelf.current;
    const item = row.children[active];
    const center = () => {
      if (row.scrollWidth <= row.clientWidth) return;
      row.scrollTo({
        left: item.offsetLeft + (item.clientWidth - row.clientWidth) / 2,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    };
    center();
    window.addEventListener("resize", center);
    return () => window.removeEventListener("resize", center);
  }, [active]);

  const goTo = (index, direct = false) => {
    const track = trackRef.current;
    const next = Math.max(0, Math.min(projects.length - 1, index));
    track.scrollTo({
      left: next * track.clientWidth,
      behavior: direct || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    const destinations = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: projects.length - 1 };
    if (event.key in destinations) {
      event.preventDefault();
      goTo(destinations[event.key]);
    }
  };

  return (
    <div className="project-gallery library" style={{"--label-color": covers[active].accent}}
      onTouchStart={event => { swipe.current = event.touches.length === 1 ? event.touches[0] : null; }}
      onTouchEnd={event => {
        if (!swipe.current || event.target.closest(".projects-track, .cartridge-shelf")) return;
        const dx = event.changedTouches[0].clientX - swipe.current.clientX;
        const dy = event.changedTouches[0].clientY - swipe.current.clientY;
        swipe.current = null;
        if (Math.abs(dx) > Math.max(40, Math.abs(dy)*1.5)) goTo(active + (dx < 0 ? 1 : -1), true);
      }} role="region" aria-roledescription="carrousel" aria-label="Mes projets">
      <header className="projects-header">
        <div>
          <AnimatedTitle>Mes projets</AnimatedTitle>
        </div>
      </header>

      <footer className="projects-navigation">
        <div className="project-position" aria-live="polite" aria-atomic="true">
          <strong><Decode>{String(active + 1).padStart(2, "0")}</Decode></strong><span> <Decode>{"/ " + String(projects.length).padStart(2, "0")}</Decode></span>
        </div>
        <div className="project-arrows">
          <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Projet précédent">←</button>
          <button type="button" onClick={() => goTo(active + 1)} disabled={active === projects.length - 1} aria-label="Projet suivant">→</button>
        </div>
      </footer>
      <div className="library-display">
        <CartridgeConsole index={active} title={selected.title} />
      <div
        className="projects-track"
        ref={trackRef}
        tabIndex={0}
        aria-label="Projets : utilisez les flèches gauche et droite pour parcourir"
        onKeyDown={handleKeyDown}
        onScroll={() => {
          const track = trackRef.current;
          if (track.clientWidth) setActive(Math.max(0, Math.min(projects.length - 1, Math.round(track.scrollLeft / track.clientWidth))));
        }}
      >
        {projects.map((project, index) => (
          <article
            className="project-slide"
            key={project.href}
            role="group"
            aria-roledescription="diapositive"
            aria-label={`${index + 1} sur ${projects.length} : ${project.title}`}
            inert={index !== active ? true : undefined}
          >
            <div className="project-feature">
              <div className="project-feature__copy">
                <p className="project-category"><Decode>{project.category || "Développement logiciel"}</Decode></p>
                <h3><Decode>{project.title}</Decode></h3>
                <p className="project-tagline"><Decode>{project.tagline}</Decode></p>
                <ul className="project-stack" aria-label="Technologies utilisées">
                  {project.stack.slice(0, 3).map((tech) => <li key={tech}><Decode>{tech}</Decode></li>)}
                </ul>
                <details className="project-details"><summary><Decode>En savoir plus</Decode></summary><p><Decode>{project.description}</Decode></p></details>
                <a className="project-link" href={project.href} target="_blank" rel="noopener noreferrer">
                  <Decode>{project.href.includes("play.google.com") ? "Découvrir sur Google Play" : "Explorer sur GitHub"}</Decode>
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (nouvel onglet)</span>
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      </div>
      <div ref={shelf} className="cartridge-shelf" role="group" aria-label="Choisir une cartouche">
        {projects.map((project, index) => (
          <button type="button" className="mini-cart" key={project.href}
            aria-label={project.title} title={project.title} aria-pressed={active === index}
            style={{"--tint":covers[index].accent, "--position":index}} onClick={() => goTo(index, true)}>
            <span className="cart-object" aria-hidden="true">
              <canvas width="320" height="320" />
              <img src={covers[index].url} alt="" />
            </span>
            <span className="cart-caption"><Decode>{covers[index].name}</Decode></span>
          </button>
        ))}
      </div>
    </div>
  );
}
