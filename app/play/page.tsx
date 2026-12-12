import { ArrowUpRight } from "lucide-react";
import Sports from "@/components/Sports";

export const metadata = { title: "Games — 2D Worlds, Arcade & Sports" };

export default function GamesPage() {
  return (
    <div className="v-hub v-play">
      <small>VETER / Arcade</small>
      <h1>Games<em>.</em></h1>
      <p>Race coastal circuits, explore a platform adventure or survive a space battle. Play on mobile or desktop.</p>
      <div className="v-heading"><h2>2D Worlds</h2><a href="/worlds/index.html">Explore all stages <ArrowUpRight size={16} /></a></div>
      <section className="v-projects">
        <a href="/worlds/index.html#apex"><small>Racing · 350 circuits</small><h3>Apex Coast</h3><p>Drift past four AI rivals and race for the podium. →</p></a>
        <a href="/worlds/index.html#ember"><small>Platformer · 350 trails</small><h3>Emberbound</h3><p>Double jump and dash to recover the sunstones. →</p></a>
        <a href="/worlds/index.html#nova"><small>Survival · 300 arenas</small><h3>Nova Wake</h3><p>Upgrade your ship and challenge the Warden. →</p></a>
      </section>
      <div className="v-heading"><h2>Arcade &amp; sports</h2></div>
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
