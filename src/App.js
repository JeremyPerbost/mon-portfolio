import Decode from "./components/Decode";
import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import NavBar from "./components/NavBar";
import MagneticCursor from "./components/MagneticCursor";
import InteractiveBackground from "./components/InteractiveBackground";
import './App.css';
import './ArtDirection.css';
import './Studio.css';
import './Paging.css';
import './Motion.css';
import './Library.css';

function App() {
  const [scheme, setScheme] = useState(document.documentElement.dataset.scheme || "dark");
  useEffect(() => {
    document.documentElement.dataset.scheme = scheme;
    const background = scheme === "light" ? "#fff6e8" : "#100f19";
    document.documentElement.style.backgroundColor = background;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", background);
  }, [scheme]);

  function toggleScheme() {
    const next = scheme === "dark" ? "light" : "dark";
    const apply = () => {
      document.documentElement.dataset.scheme = next;
      setScheme(next);
      try { localStorage.setItem("jp-scheme", next); } catch {}
    };
    if (document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.startViewTransition(apply);
    } else apply();
  }

  const navLinks = [
    { href: "#accueil", label: "Accueil" },
    { href: "#about", label: "À propos" },
    { href: "#competences", label: "Compétences" },
    { href: "#experiences", label: "Expériences" },
    { href: "#projets", label: "Projets" },
    { href: "#contact", label: "Contact" },
    { href: "#terminal", label: "Terminal" },
    {
      label: "CV",
      children: [
        {
          href: "/ressources/cv-jeremy-perbost-fr.pdf",
          label: "CV Français",
          target: "_blank",
          rel: "noopener noreferrer",
        },
        {
          href: "/ressources/cv-jeremy-perbost-en.pdf",
          label: "CV Anglais",
          target: "_blank",
          rel: "noopener noreferrer",
        },
      ],
    },
  ];

  return (
    <Router>
      <div className="app-shell">
        <MagneticCursor />
        <InteractiveBackground />
        <NavBar scheme={scheme} toggleScheme={toggleScheme} brand="Jérémy Perbost" links={navLinks} />

        <main className="content">
          <Routes>
            <Route path="/" element={<Home scheme={scheme} toggleScheme={toggleScheme} />} />
          </Routes>
        </main>

        <footer className="footer">
          <span><Decode>© 2026 Jérémy Perbost</Decode></span>
        </footer>
      </div>
    </Router>
  );
}

export default App;
