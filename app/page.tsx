import { ArrowUpRight } from "lucide-react";
import Sports from "@/components/Sports";

export default function HomePage() {
  return (
    <div className="v-hub">
      <section className="v-hero">
        <div>
          <small>VETER / Independent technology</small>
          <h1>Build with code.<br/><em>Play for fun.</em></h1>
          <p>Write your first VETER program, ask VETER AI a question or take a break with a quick match.</p>
          <div className="v-actions">
            <a href="#explore">Explore projects ↓</a>
            <a href="/play.html">Play games <ArrowUpRight size={16} className="v-arrow" /></a>
          </div>
        </div>
        <div className="v-orbit" aria-hidden="true"></div>
      </section>
      <section id="explore">
        <div className="v-heading"><h2>Explore VETER</h2><a href="/docs.html">Read the docs <ArrowUpRight size={16} className="v-arrow" /></a></div>
        <div className="v-projects">
          <a href="/veter-programming-language.html"><b>&lt;/&gt;</b><h3>VETER Language</h3><p>Start coding with the language and compiler.</p></a>
          <a href="/veter-ai.html"><b>✧</b><h3>VETER AI</h3><p>Ask questions and work through code in chat.</p></a>
          <a href="/veteros.html"><b>▱</b><h3>VETER OS</h3><p>Follow the operating system project.</p></a>
        </div>
      </section>
      <div className="v-heading"><h2>Quick matches</h2><a href="/play.html">All games <ArrowUpRight size={16} className="v-arrow" /></a></div>
      <Sports />
    </div>
  );
}
