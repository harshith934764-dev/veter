"use client";
import { useRef } from "react";
import { ArrowRight, Code2, GraduationCap, Lightbulb } from "lucide-react";

export default function Ask(){
  const field = useRef<HTMLTextAreaElement>(null);
  function pick(text:string){
    if(field.current){field.current.value=text;field.current.focus()}
  }
  return <section className="launch">
    <small>VETER AI</small>
    <h1>What will you <em>create?</em></h1>
    <p>Work through a problem, write code or explore a new idea.</p>
    <form onSubmit={e=>{
      e.preventDefault();
      try{sessionStorage.setItem("veter-first",field.current?.value.trim()||"")}
      catch{if(field.current?.value){window.alert("Copy your question and open AI from the menu. Browser storage is disabled.");return}}
      location.assign("/veter-ai.html")
    }}>
      <textarea ref={field} aria-label="Draft a question for VETER AI" placeholder="Ask VETER AI anything…" maxLength={12000} rows={2}/>
      <div><span>Review in chat · Sign-in required</span><button>Open chat <ArrowRight size={16}/></button></div>
    </form>
    <div className="ideas">
      <button onClick={()=>pick("Help me build a Python expense tracker. Start with a simple version.")}><Code2/>Write code</button>
      <button onClick={()=>pick("Explain SQL joins using a small example and quiz me afterwards.")}><GraduationCap/>Learn SQL</button>
      <button onClick={()=>pick("Suggest three original ideas for a weekend web project.")}><Lightbulb/>Brainstorm</button>
    </div>
  </section>
}
