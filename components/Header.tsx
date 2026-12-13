"use client";
import { ArrowUpRight, Moon, Sun, Search, Menu, X } from "lucide-react";
import {useState} from "react";

const links = [
  ["VETER AI", "/veter-ai.html"], ["Language", "/veter-programming-language.html"],
  ["VETER OS", "/veteros.html"], ["Games", "/play.html"], ["Social", "/social.html"],
  ["Docs", "/docs.html"], ["Classic", "/classic.html"]
];

export default function Header() {
  const [open,setOpen]=useState(false);
  function toggle(){
    const root=document.documentElement;
    root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";
    try{localStorage.setItem("veter-theme",root.dataset.theme)}catch{}
  }
  return <header className="site-header" onKeyDown={e=>{if(e.key==="Escape")setOpen(false)}}>
    <nav className="site-nav" aria-label="Main navigation">
      <a href="/" className="brand v-logo" aria-label="VETER home">VETER</a>
      <div id="destinations" className="nav-links" data-open={open}>
        {links.map(([label, href])=><a key={href} href={href}>{label}</a>)}
      </div>
      <div className="actions">
        <button aria-label="Switch light or dark appearance" onClick={toggle}><Sun/><Moon/></button>
        <button aria-label="Search VETER" data-directory="" onClick={()=>setOpen(false)}><Search/></button>
        <a href="/downloads.html" className="nav-cta">Get VETER <ArrowUpRight size={15}/></a>
        <button className="menu" aria-label="Navigation menu" aria-controls="destinations" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
      </div>
    </nav>
  </header>
}
