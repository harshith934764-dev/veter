import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const links = [
  { label: "Games", href: "/play.html" },
  { label: "Language", href: "/veter-programming-language.html" },
  { label: "VETER AI", href: "/veter-ai.html" },
  { label: "VETER OS", href: "/veteros.html" },
  { label: "Classic", href: "/classic.html" },
  { label: "Docs", href: "/docs.html" },
];

export default function Header() {
  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Main navigation">
        <Link href="/" className="brand v-logo" aria-label="VETER home">
          VETER<span>.</span>
        </Link>
        <div className="nav-links">
          {links.map((item) => (
            <a key={item.href} href={item.href}>{item.label}</a>
          ))}
        </div>
        <Link href="/downloads.html" className="nav-cta">
          Get VETER <ArrowUpRight size={15} />
        </Link>
      </nav>
    </header>
  );
}

