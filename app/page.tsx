import Ask from "@/components/Ask";
import { ArrowUpRight, Code2, Monitor, Gamepad2, Sparkles } from "lucide-react";
import Sports from "@/components/Sports";

const products = [
  [Sparkles, "VETER AI", "Chat, code and create images", "/veter-ai.html"],
  [Code2, "Language", "Write your first program", "/veter-programming-language.html"],
  [Gamepad2, "Games", "Explore the arcade", "/play.html"],
  [Monitor, "VETER OS", "Discover the desktop", "/veteros.html"]
] as const;

export default function HomePage() {
  return (
    <div className="v-hub">
      <Ask />
      <section id="explore">
        <div className="v-heading"><h2>Explore VETER</h2><button data-directory="">View all <ArrowUpRight size={16}/></button></div>
        <div className="destinations">
          {products.map(([Icon,title,description,url])=>
            <a href={url} key={url}>
              <Icon size={25}/><ArrowUpRight size={19}/>
              <h3>{title}</h3><p>{description}</p>
            </a>)}
        </div>
      </section>
      <div className="v-heading"><h2>Quick matches</h2><a href="/play.html">All games <ArrowUpRight size={16} /></a></div>
      <Sports />
    </div>
  );
}
