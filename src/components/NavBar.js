import React, { useState } from "react";

function NavBar({ brand = "", links = [], scheme, toggleScheme }) {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleToggle = (key) => {
    setOpenDropdown((prev) => (prev === key ? null : key));
  };

  const handleClose = () => {
    setOpenDropdown(null);
    setMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <a className="nav-brand" href="#accueil" onClick={handleClose} aria-label={`${brand} — accueil`}>
        <span className="nav-brand__mark">JP<span>.</span></span>
        <span className="nav-brand__name">{brand}</span>
      </a>
      <button type="button" className="scheme-toggle" onClick={toggleScheme}
        aria-label={scheme === "dark" ? "Activer le mode clair" : "Activer le mode sombre"}>
        <svg key={scheme} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          {scheme === "dark" ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></> : <path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>}
        </svg>
        {scheme === "dark" ? "Clair" : "Sombre"}
      </button>
      <button
        className="nav-menu-toggle"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="site-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? "Fermer" : "Menu"}<span aria-hidden="true">{menuOpen ? "×" : "+"}</span>
      </button>
      <div className={`nav-links ${menuOpen ? "nav-links--open" : ""}`} id="site-navigation">
        {links.map((link) => {
          if (link.children && link.children.length) {
            return (
              <div
                key={link.label}
                className="nav-dropdown"
              >
                <button
                  className="nav-button"
                  onClick={() => handleToggle(link.label)}
                  aria-haspopup="true"
                  aria-expanded={openDropdown === link.label}
                >
                  {link.label}
                </button>
                {openDropdown === link.label && (
                  <div className="dropdown-menu">
                    {link.children.map((child) => (
                      <a
                        key={child.href}
                        href={child.href}
                        target={child.target || "_self"}
                        rel={child.rel || undefined}
                        onClick={handleClose}
                      >
                        {child.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <a key={link.href} href={link.href} className="nav-link" onClick={handleClose}>
              {link.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}

export default NavBar;
