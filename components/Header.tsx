"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";

const links = [
  { label: "Explore", href: "/#explore" },
  { label: "Language", href: "/veter-programming-language.html" },
  { label: "AI", href: "/veter-ai.html" },
  { label: "VETER OS", href: "/veteros.html" },
  { label: "Arcade", href: "/games.html" },
  { label: "Docs", href: "/docs.html" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Main navigation">
        <Link href="/" className="brand" aria-label="VETER home" onClick={() => setMenuOpen(false)}>
          VETER<span>.</span>
        </Link>
        <div id="primary-navigation" className={`nav-links ${menuOpen ? "is-open" : ""}`}>
          {links.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </Link>
          ))}
        </div>
        <button
          type="button"
          className="mobile-menu-toggle"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <Link href="/downloads.html" className="nav-cta" onClick={() => setMenuOpen(false)}>
          Get VETER <ArrowUpRight size={15} />
        </Link>
      </nav>
    </header>
  );
}
