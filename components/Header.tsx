"use client";
import { ArrowUpRight, Moon, Sun, Search, ChevronDown } from "lucide-react";
import {useEffect, useRef, useState} from "react";

const links = [
  ["VETER AI", "/veter-ai.html"], ["Find jobs", "/jobs.html"], ["Language", "/veter-programming-language.html"],
  ["VETER OS", "/veteros.html"], ["Games", "/play.html"], ["Social", "/social.html"],
  ["Docs", "/docs.html"], ["Classic", "/classic.html"], ["Downloads", "/downloads.html"]
];

export default function Header() {
  const [open,setOpen]=useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    if(!open) return;
    function dismiss(event:Event){
      if(event.target instanceof Element && !event.target.closest("#destinations,.site-nav .menu")) setOpen(false);
    }
    document.addEventListener("pointerdown",dismiss);
    document.addEventListener("focusin",dismiss);
    return ()=>{
      document.removeEventListener("pointerdown",dismiss);
      document.removeEventListener("focusin",dismiss);
    };
  },[open]);
  function toggle(){
    const root=document.documentElement;
    root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";
    try{localStorage.setItem("veter-theme",root.dataset.theme)}catch{}
  }
  return <header className="site-header" onKeyDown={e=>{if(e.key==="Escape" && open){setOpen(false);menu.current?.focus()}}}>
    <nav className="site-nav" aria-label="Main navigation">
      <a href="/" className="brand v-logo" aria-label="VETER AI home">VETER AI</a>
      <div className="actions">
        <button aria-label="Switch light or dark appearance" onClick={toggle}><Sun/><Moon/></button>
        <button aria-label="Search VETER" data-directory="" onClick={()=>setOpen(false)}><Search/></button>
        <button ref={menu} className="menu" aria-controls="destinations" aria-expanded={open} onClick={()=>setOpen(!open)}>More <ChevronDown size={15}/></button>
        <div id="destinations" className="nav-links" onClick={()=>setOpen(false)} data-open={open}>
          {links.map(([label, href])=><a key={href} href={href}>{label}</a>)}
        </div>
        <a href="/veter-ai.html" className="nav-cta">Open chat <ArrowUpRight size={15}/></a>
      </div>
    </nav>
  </header>
}
