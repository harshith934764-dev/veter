import { ArrowUpRight } from "lucide-react";
import Sports from "@/components/Sports";

export const metadata = { title: "Games — Arcade 1000, Cricket & Football" };

export default function GamesPage() {
  return (
    <div className="v-hub v-play">
      <small>VETER / Arcade</small>
      <h1>Games<em>.</em></h1>
      <p>Pick a mini-game or sport and play in your browser. Use touch, a mouse or a keyboard.</p>
      <section className="v-projects">
        <a href="/arcade1000/index.html"><small>VETER Originals · 1,000 mini-games</small><h3>Arcade 1000</h3><p>Explore 10 game families or play a random challenge. →</p></a>
        <a href="/ipl27/index.html"><small>Cricket · Fan edition</small><h3>VETER IPL 2027</h3><p>Own the Pitch. Rule the League. →</p></a></section>
      <Sports />
      <div className="v-heading"><h2>More to play</h2><a href="/games.html">Original arcade <ArrowUpRight size={16} className="v-arrow" /></a></div>
      <section className="v-projects">
        <a href="/games/ipl2026/index.html"><small>Cricket</small><h3>IPL 2026</h3><p>Build your XI and lead a season.</p></a>
        <a href="/ipl-super-over-3d.html"><small>Cricket</small><h3>Super Over 3D</h3><p>Step up for the deciding over.</p></a>
        <a href="/sports-games.html"><small>Sports</small><h3>Sports arcade</h3><p>Browse the original sports collection.</p></a>
      </section>
    </div>
  );
}
