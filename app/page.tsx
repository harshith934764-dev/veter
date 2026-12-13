import Ask from "@/components/Ask";
import { ArrowUpRight } from "lucide-react";
import Sports from "@/components/Sports";

export default function HomePage() {
  return (
    <div className="v-hub">
      <Ask />
      <section id="explore">
        <div className="v-heading"><h2>Explore VETER</h2><a href="/docs.html">Read the docs <ArrowUpRight size={16} className="v-arrow" /></a></div>
        <div className="v-projects">
          <a href="/veter-programming-language.html"><b aria-hidden="true"/><h3>VETER Language</h3><p>Write and run your first program.</p></a>
          <a href="/veter-ai.html"><b aria-hidden="true"/><h3>VETER AI</h3><p>Chat, debug and build apps.</p></a>
          <a href="/veteros.html"><b aria-hidden="true"/><h3>VETER OS</h3><p>Explore the operating system.</p></a>
        </div>
      </section>
      <div className="v-heading"><h2>Quick matches</h2><a href="/play.html">All games <ArrowUpRight size={16} className="v-arrow" /></a></div>
      <Sports />
    </div>
  );
}
