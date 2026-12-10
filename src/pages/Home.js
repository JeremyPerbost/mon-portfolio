import React, { useEffect, useState } from "react";
import ProjectGallery from "../components/ProjectGallery";
import ExperienceGallery from "../components/ExperienceGallery";
import AboutShield from "../components/AboutShield";
import TerminalGame from "../games/terminal/TerminalGame";
import emailjs from "@emailjs/browser";
import { motion } from "framer-motion";

const skills = [
  { src: "/ressources/icones_competences/javascript.webp", alt: "JavaScript" },
  { src: "/ressources/icones_competences/Typescript.png", alt: "TypeScript" },
  { src: "/ressources/icones_competences/python.png", alt: "Python" },
  { src: "/ressources/icones_competences/java.png", alt: "Java" },
  { src: "/ressources/icones_competences/C.png", alt: "C" },
  { src: "/ressources/icones_competences/Cpp.png", alt: "C++" },
  { src: "/ressources/icones_competences/R.png", alt: "R" },
  { src: "/ressources/icones_competences/Angular.png", alt: "Angular" },
  { src: "/ressources/icones_competences/html.png", alt: "HTML" },
  { src: "/ressources/icones_competences/CSS.png", alt: "CSS" },
  { src: "/ressources/icones_competences/linux.png", alt: "Linux" },
  { src: "/ressources/icones_competences/cisco.png", alt: "Cisco" },
  { src: "/ressources/icones_competences/prolog.svg", alt: "Prolog" },
  { src: "/ressources/icones_competences/Amazon_Web_Services_Logo.svg.png", alt: "AWS" },
  { src: "/ressources/icones_competences/chat_gpt.png", alt: "ChatGPT" },
  { src: "/ressources/icones_competences/firebase.png", alt: "Firebase" },
  { src: "/ressources/icones_competences/godot.svg", alt: "Godot" },
  { src: "/ressources/icones_competences/docker.png", alt: "Docker" },
  { src: "/ressources/icones_competences/Git.png", alt: "Git" },
];

const skillGroups = [
  { title: "Langages", items: [skills[0], skills[1], skills[2], skills[3], skills[4], skills[5], skills[6], skills[12]] },
  { title: "Web & plateformes", items: [skills[7], skills[8], skills[9], skills[13], skills[15]] },
  { title: "Systèmes & outils", items: [skills[10], skills[11], skills[14], skills[16], skills[17], skills[18]] },
];

const projects = [
  {
    title: "Pebble Beach Golf Links",
    category: "Rétro-ingénierie · Mega Drive",
    visual: "retro",
    href: "https://github.com/JeremyPerbost/pebble-beach-golf-links-md-disasm",
    tagline: "Reconstruire un jeu Mega Drive, octet par octet.",
    stack: ["Assembleur 68000", "Z80", "C", "Python", "Ghidra"],
    description: "Désassemblage non officiel de Pebble Beach Golf Links : code documenté, reconstruction identique à l’original et outils pour modifier les ressources et étendre le jeu. La ROM originale n’est pas incluse.",
  },
  {
    title: "MEMORY (Android)",
    image: "/ressources/projets_image/memory_logo.png",
    category: "Jeu mobile",
    symbol: "2 × 2",
    href: "https://play.google.com/store/apps/details?id=com.jeremyperbost.memory&hl=fr",
    tagline: "Un jeu de mémoire à emporter partout.",
    stack: ["Godot", "GDScript", "Firebase", "Android"],
    description: "Jeu MEMORY mobile développé avec Godot, publié sur Android, avec sauvegarde des scores sur Firebase et publicités intégrées.",
  },
  {
    title: "Critical System Verification",
    category: "Systèmes distribués",
    visual: "network",
    symbol: "↔",
    href: "https://github.com/misterjc1/critical-system-verification-prf-26",
    tagline: "Modéliser et vérifier la sécurité d’un réseau ferroviaire.",
    stack: ["Scala 3", "Akka Typed", "Réseaux de Pétri"],
    description: "Simulateur ferroviaire où trains, cantons, horloge et gares sont des acteurs autonomes. La sécurité des cantons est modélisée par un réseau de Pétri à jetons, avec une communication par messages sans état mutable partagé.",
  },
  {
    title: "Carnet de santé virtuel",
    category: "Application web · Full-stack",
    symbol: "+",
    href: "https://github.com/AssilM/CarnetDeSante",
    tagline: "Dossier médical numérique full-stack (patients, médecins, admins).",
    stack: ["React 19 + Vite", "Tailwind", "Node/Express", "PostgreSQL", "JWT", "Socket.IO", "Multer"],
    description:
      "Gestion complète des rendez-vous, documents et messagerie temps réel avec rôles patients/médecins/admins et uploads sécurisés.",
  },
  {
    title: "Démineur en C",
    category: "Jeu · Programmation C",
    symbol: "",
    href: "https://github.com/JeremyPerbost/demineur",
    tagline: "Implémentation d'un démineur en C avec interface graphique simple.",
    stack: ["C", "Makefile", "SDL (affichage)"],
    description:
      "Reproduction du gameplay du Démineur avec gestion des mines, comptage adjacent et contrôles clavier/souris.",
    image: "/ressources/projets_image/demineur_C.png",
  },
  {
    title: "CY2PIE",
    category: "Game jam · Multijoueur",
    symbol: "×",
    href: "https://github.com/JeremyPerbost/gamejame-cytech",
    tagline: "Jeu Godot 2D multi toupies créé pour la game jam CYTech 2024/2025.",
    stack: ["Godot", "GDScript", "2D physics", "Boosts & power-ups", "Export Linux"],
    description:
      "Brawler multijoueur où chaque joueur contrôle une toupie : arène top-down, manches en 3 points, boosts (speed, durabilité, attaques, téléportation, invincibilité, pièges) et builds livrés pour Linux.",
  },
  {
    title: "Maison intelligente (Angular)",
    category: "Application web · Domotique",
    symbol: "⌂",
    href: "https://github.com/JeremyPerbost/ing1devweb",
    tagline: "Site web domotique (dashboard) en Angular avec backend Firebase.",
    stack: ["Angular", "Firebase", "EmailJS", "UUID tokens", "jsPDF", "Chart.js"],
    description:
      "Application front Angular de maison connectée : gestion des pages via routing, services Firebase pour données, envoi d'emails (EmailJS), génération de PDF (jsPDF) et visualisations (Chart.js).",
  },
  {
    title: "CYnapse",
    category: "Algorithmes · Graphes",
    symbol: "↳",
    href: "https://github.com/Abde2lah/ProjetJAVA",
    tagline: "Éditeur/solveur de labyrinthes en JavaFX avec algorithmes de graphes.",
    stack: ["Java", "JavaFX", "Algorithmes de graphes (BFS/DFS)", "Maven"],
    description:
      "Création, modification et résolution de labyrinthes avec interface JavaFX et plusieurs stratégies de parcours.",
  },
  {
    title: "SAF (Spring Actor Framework)",
    category: "Architecture · Microservices",
    symbol: "{ }",
    href: "https://github.com/JeremyPerbost/JEE-Groupe3",
    tagline: "Plateforme tournois multi-agents inspirée d'Akka sur microservices Spring.",
    stack: ["Java 21", "Spring Boot 3", "Spring Cloud Eureka", "RabbitMQ", "Resilience4j", "MySQL", "Docker Compose", "Thymeleaf"],
    description:
      "Framework d'acteurs distribué (User/Tournament services) avec communication RabbitMQ, découverte Eureka, résilience (circuit breaker, retry) et interface orchestrateur.",
  },
];

const experiences = [
  {
    title: "Arizona State University (ASU)",
    date: "Mai → Août 2026 · 4 mois",
    supervisorName: "Jedidiah Crandall",
    supervisorHref: "mailto:jedimaestro@asu.edu",
    supervisorLabel: "jedimaestro@asu.edu",
    project: "Assistance aux étudiants diplômés sur NetworkGenie, une application Android permettant à des appareils non rootés de manipuler leur trafic sortant. Intégration avec OONI pour mesurer la censure réseau, mise en place d’un environnement de test Android et étude de comportements réseau bas niveau.",
    tools: ["Android", "NetworkGenie", "OONI", "Analyse réseau", "Censure Internet"],
    logo: "/ressources/icones/logo-asu.png",
    logoAlt: "Arizona State University",
  },
  {
    title: "AJVDEC (Togo)",
    date: "Juin → Août 2025",
    supervisorName: "Julien Esso",
    supervisorHref: "https://www.youtube.com/@codeurauchapeau",
    supervisorLabel: "YouTube : @codeurauchapeau",
    project: "Création d’un carnet de santé numérique pour l’association AJVDEC au Togo, avec un travail centré sur la structuration des dossiers patients et la facilité d’accès aux informations médicales.",
    tools: ["Conception applicative", "Données de santé", "Organisation des dossiers"],
  },
];

const sectionNav = [
  { id: "accueil", label: "Accueil" },
  { id: "about", label: "À propos" },
  { id: "competences", label: "Compétences" },
  { id: "experiences", label: "Expériences" },
  { id: "projets", label: "Projets" },
  { id: "contact", label: "Contact" },
  { id: "terminal", label: "Terminal" },
];

function Home() {
  const [activeSection, setActiveSection] = useState("accueil");
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  const handleHeroPointerMove = (event) => {
    if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const horizontal = (event.clientX - rect.left) / rect.width - 0.5;
    const vertical = (event.clientY - rect.top) / rect.height - 0.5;
    event.currentTarget.style.setProperty("--hero-rotate-x", `${(-vertical * 5).toFixed(2)}deg`);
    event.currentTarget.style.setProperty("--hero-rotate-y", `${(horizontal * 5).toFixed(2)}deg`);
  };

  const resetHeroPointer = (event) => {
    event.currentTarget.style.setProperty("--hero-rotate-x", "0deg");
    event.currentTarget.style.setProperty("--hero-rotate-y", "0deg");
  };

  useEffect(() => {
    const targetId = decodeURIComponent(window.location.hash.slice(1));
    if (!targetId) return undefined;

    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(targetId);
      const scroller = document.querySelector(".content");
      if (!target || !scroller) return;

      const previousBehavior = scroller.style.scrollBehavior;
      const previousSnap = scroller.style.scrollSnapType;
      scroller.style.scrollBehavior = "auto";
      scroller.style.scrollSnapType = "none";
      scroller.scrollTop = target.offsetTop;
      window.requestAnimationFrame(() => {
        scroller.style.scrollBehavior = previousBehavior;
        scroller.style.scrollSnapType = previousSnap;
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const sections = document.querySelectorAll("[data-theme-section]");
    const themeObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.intersectionRatio - b.intersectionRatio);

        const active = visible[visible.length - 1];
        if (active?.target?.dataset?.themeSection) {
          document.body.setAttribute("data-theme", active.target.dataset.themeSection);
          setActiveSection(active.target.id || active.target.dataset.themeSection);
        }
      },
      { threshold: 0.55 }
    );

    sections.forEach((section) => themeObserver.observe(section));

    if (sections[0]?.dataset?.themeSection) {
      document.body.setAttribute("data-theme", sections[0].dataset.themeSection);
      setActiveSection(sections[0].id || sections[0].dataset.themeSection);
    }

    return () => {
      themeObserver.disconnect();
      document.body.removeAttribute("data-theme");
    };
  }, []);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll("[data-theme-section]"));
    sections.forEach((section) => {
      const id = section.id || section.dataset.themeSection;
      const isActive = id === activeSection;
      section.classList.toggle("section--focused", isActive);
      section.classList.toggle("section--muted", !isActive);
    });
    document.body.setAttribute("data-active-section", activeSection);
    return () => document.body.removeAttribute("data-active-section");
  }, [activeSection]);

    useEffect(() => {
      const sections = Array.from(document.querySelectorAll("[data-theme-section]"));
      const scroller = document.querySelector(".content");
      if (!sections.length || !scroller) return undefined;

      let locked = false;

      const handleWheel = (event) => {
        // Let horizontal swipes and the gallery's native vertical overflow scroll freely.
        if (event.target.closest(".project-gallery, .experience-gallery, .terminal-game")) return;
        if (locked) return;
        const delta = event.deltaY;
        if (Math.abs(delta) < 24) return;

        const current = sections.findIndex(
          (section) => (section.id || section.dataset.themeSection) === activeSection
        );

        if (delta > 0 && current < sections.length - 1) {
          event.preventDefault();
          locked = true;
          sections[current + 1].scrollIntoView({ behavior: "smooth", block: "start" });
          setTimeout(() => {
            locked = false;
          }, 850);
        } else if (delta < 0 && current > 0) {
          event.preventDefault();
          locked = true;
          sections[current - 1].scrollIntoView({ behavior: "smooth", block: "start" });
          setTimeout(() => {
            locked = false;
          }, 850);
        }
      };

      scroller.addEventListener("wheel", handleWheel, { passive: false });
      return () => scroller.removeEventListener("wheel", handleWheel, { passive: false });
    }, [activeSection]);

  const sectionVariants = {
    hidden: { opacity: 0, y: 140, scale: 0.93, rotateX: -2.5 },
    visible: (i = 0) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      rotateX: 0,
      transition: {
        type: "spring",
        stiffness: 210,
        damping: 20,
        mass: 0.9,
        bounce: 0.35,
        delay: 0.07 * i,
      },
    }),
  };

  const handleContactChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;

    const payload = {
      user_name: formData.name.trim().slice(0, 80),
      user_email: formData.email.trim().slice(0, 120),
      message: formData.message.trim().slice(0, 1000),
    };

    if (!payload.user_name || !payload.user_email || !payload.message) return;

    setSending(true);
    try {
      await emailjs.send("service_70wrt0p", "template_dzzwdeo", payload, "OmCmTfBC2x21RmMh6");
      alert("Merci ! Votre message a bien été envoyé.");
      setFormData({ name: "", email: "", message: "" });
    } catch (err) {
      console.error(err);
      alert("Une erreur est survenue. Réessayez plus tard.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div className="section-rail" aria-label="Navigation des sections">
        <span className="section-rail__index">{String(sectionNav.findIndex((item) => item.id === activeSection) + 1).padStart(2, "0")}</span>
        <span className="section-rail__line" aria-hidden="true" />
        <span className="section-rail__total">07</span>
      </div>

      <motion.section
        id="accueil"
        className="section section-hero"
        data-theme-section="hero"
        data-index="01"
        data-label="INTRODUCTION"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.35 }}
        variants={sectionVariants}
        custom={0}
      >
        <div className="section-content hero">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow"><span className="status-dot" /> PORTFOLIO / 2026 <span>—</span> CY TECH</p>
            <h1 className="hero-title">Jérémy<span>Perbost<span className="hero-title__period">.</span></span></h1>
            <div className="hero-intro">
              <p>Étudiant ingénieur en informatique. Je conçois des projets où se rencontrent systèmes, logiciel et cybersécurité.</p>
              <div className="hero-actions">
                <a className="action-link action-link--primary" href="#projets">Explorer les projets <span aria-hidden="true">↗</span></a>
                <a className="action-link" href="#contact">Me contacter <span aria-hidden="true">↗</span></a>
              </div>
            </div>
            <p className="hero-scroll">DÉFILER POUR EXPLORER <span aria-hidden="true">↓</span></p>
          </div>
          <div className="hero-object" aria-label="Bouclier 3D" onPointerMove={handleHeroPointerMove} onPointerLeave={resetHeroPointer}>
            <div className="hero-object__top"><span>OBJET / 001</span><span>PROTECTION NUMÉRIQUE</span></div>
            <div className="hero-object__stage"><AboutShield /></div>
            <div className="hero-object__bottom"><span>CONSTRUIRE / COMPRENDRE / PROTÉGER</span><span>JP — 26</span></div>
          </div>
        </div>
      </motion.section>

      <motion.section
        id="about"
        className="section section-about"
        data-theme-section="about"
        data-index="02"
        data-label="PROFIL"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.35 }}
        variants={sectionVariants}
        custom={1}
      >
        <div className="section-content about">
          <div className="about-media">
            <img src="/ressources/photo.jpg" alt="Jérémy Perbost" loading="lazy" />
          </div>
          <div className="about-text">
            <h2 className="section-heading">À propos<span aria-hidden="true">.</span></h2>
            <p className="section-body">
              Je suis Jérémy Perbost, étudiant en deuxième année d’école d’ingénieur informatique à CY Tech. Je m’intéresse à la cybersécurité, aux systèmes et à la façon dont les logiciels fonctionnent en profondeur.
            </p>
            <p className="about-note">J’aime apprendre en construisant : du code bas niveau aux applications web, chaque projet est une occasion de comprendre un peu mieux le système derrière l’interface.</p>
            <div className="about-badges">
              <img src="/ressources/cytech-logo.png" alt="CY Tech" loading="lazy" />
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section
        id="competences"
        className="section section-skills"
        data-theme-section="skills"
        data-index="03"
        data-label="SAVOIR-FAIRE"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.35 }}
        variants={sectionVariants}
        custom={2}
      >
        <div className="section-content skills">
          <div className="skills-header">
            <h2 className="section-heading">Compétences<span aria-hidden="true">.</span></h2>
            <p className="section-body">
              Je suis organisé et rigoureux dans mon travail, habitué à collaborer efficacement en équipe. J’aime apprendre de nouvelles technologies et relever des défis techniques. Toujours force de proposition, je cherche à créer des solutions propres et efficaces.
            </p>
          </div>

          <div className="skill-groups">
            {skillGroups.map((group, index) => (
              <div className="skill-group" key={group.title}>
                <div className="skill-group__heading"><span>0{index + 1}</span><h3>{group.title}</h3></div>
                <div className="skill-group__items">
                  {group.items.map((skill) => (
                    <div className="skill-item" key={skill.alt}>
                      <img src={skill.src} alt="" loading="lazy" />
                      <span>{skill.alt}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      <section
        id="experiences"
        className="section section-experiences"
        data-theme-section="experiences"
        data-index="04"
        data-label="PARCOURS"
      >
        <div className="section-content experiences">
          <ExperienceGallery experiences={experiences} />
        </div>
      </section>

      <section
        id="projets"
        className="section section-projects"
        data-theme-section="projects"
        data-index="05"
        data-label="SÉLECTION"
      >
        <div className="section-content projects">
          <ProjectGallery projects={projects} />
        </div>
      </section>

      <motion.section
        id="contact"
        className="section section-contact"
        data-theme-section="contact"
        data-index="06"
        data-label="ÉCHANGEONS"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.35 }}
        variants={sectionVariants}
        custom={5}
      >
        <div className="section-content contact">
          <div className="contact-header">
            <h2 className="section-heading">Me contacter<span aria-hidden="true">.</span></h2>
          </div>

          <div className="contact-grid">
            <aside className="contact-info">
              <div className="contact-availability"><i aria-hidden="true" />Disponible pour échanger</div>
              <p className="contact-pitch">Une idée, une opportunité<br />ou un projet&nbsp;?</p>
              <a className="contact-email" href="mailto:Jeremy1perbost@gmail.com">
                Jeremy1perbost@gmail.com <span aria-hidden="true">↗</span>
              </a>
              <a className="contact-phone" href="tel:+33636100731">+33 6 36 10 07 31</a>

              <nav className="contact-links" aria-label="Réseaux professionnels">
                <a href="https://www.linkedin.com/in/jeremy-perbost-54ba96192/" target="_blank" rel="noreferrer" className="contact-link">
                  <img src="/ressources/contact_images/LinkedIn_icon.svg.png" alt="" loading="lazy" />
                  <span>LinkedIn</span><b aria-hidden="true">↗</b>
                </a>
                <a href="https://github.com/JeremyPerbost" target="_blank" rel="noreferrer" className="contact-link">
                  <img src="/ressources/contact_images/github_icone.svg" alt="" loading="lazy" />
                  <span>GitHub</span><b aria-hidden="true">↗</b>
                </a>
                <a href="https://jeremy-perbost.itch.io/" target="_blank" rel="noreferrer" className="contact-link">
                  <img src="/ressources/contact_images/itchio_icone.webp" alt="" loading="lazy" />
                  <span>itch.io</span><b aria-hidden="true">↗</b>
                </a>
              </nav>
            </aside>

            <form className="contact-form" onSubmit={handleContactSubmit} autoComplete="on">
              <div className="contact-form__topline"><span>Écrivez-moi</span><span aria-hidden="true">01 — 03</span></div>
              <div className="contact-form__row">
                <label className="contact-field">
                  <span>Nom</span>
                  <input type="text" name="name" value={formData.name} onChange={handleContactChange} required minLength={2} maxLength={80} placeholder="Votre nom" autoComplete="name" />
                </label>
                <label className="contact-field">
                  <span>Email</span>
                  <input type="email" name="email" value={formData.email} onChange={handleContactChange} required maxLength={120} placeholder="vous@example.com" inputMode="email" autoComplete="email" />
                </label>
              </div>
              <label className="contact-field contact-field--message">
                <span>Message</span>
                <textarea name="message" value={formData.message} onChange={handleContactChange} required minLength={10} maxLength={1000} placeholder="Parlez-moi de votre projet…" rows={5} />
              </label>
              <button type="submit" className="contact-submit" disabled={sending}>
                <span>{sending ? "Envoi…" : "Envoyer le message"}</span>
                <span aria-hidden="true">↗</span>
              </button>
            </form>
          </div>
        </div>
      </motion.section>

      <motion.section
        id="terminal"
        className="section section-terminal"
        data-theme-section="terminal"
        data-index="07"
        data-label="EXPÉRIMENTATION"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.35 }}
        variants={sectionVariants}
        custom={6}
      >
        <div className="section-content terminal-section">
          <div className="terminal-section__header">
            <h2 className="section-heading">Terminal<span aria-hidden="true">.</span></h2>
          </div>
          <TerminalGame />
        </div>
      </motion.section>
    </>
  );
}

export default Home;
