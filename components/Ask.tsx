"use client";
import { useRef } from "react";
import { Sparkles, ArrowUp, ImagePlus, MessageCircle, Terminal, Code2, GraduationCap, Lightbulb } from "lucide-react";

export default function Ask(){
  const field = useRef<HTMLTextAreaElement>(null);
  function pick(text:string){
    if(field.current){field.current.value=text;field.current.focus()}
  }
  return <section className="launch">
    <i className="sky" aria-hidden="true"/><small><Sparkles size={18}/> VETER AI</small>
    <h1>What will you <em>create?</em></h1>
    <p>Ask a question, write code or explore a new idea.</p>
    <form onSubmit={e=>{
      e.preventDefault();
      try{sessionStorage.setItem("veter-first",field.current?.value.trim()||"")}
      catch{if(field.current?.value){window.alert("Copy your question and open AI from the menu. Browser storage is disabled.");return}}
      location.assign("/veter-ai.html")
    }}>
      <textarea ref={field} aria-label="Draft a question for VETER AI" placeholder="Ask VETER AI anything…" maxLength={12000} rows={2} onKeyDown={e=>{
        if(e.key==="Enter" && !e.shiftKey && !e.nativeEvent.isComposing && matchMedia("(pointer:fine)").matches){
          e.preventDefault();e.currentTarget.form?.requestSubmit()
        }
      }}/>
      <div><span><MessageCircle size={13}/> Guest chat</span><button aria-label="Open chat"><ArrowUp size={21}/></button></div>
    </form>
    <div className="ideas">
      <button onClick={()=>{try{sessionStorage.setItem("veter-first",field.current?.value.trim()||"")}catch{return window.alert("Enable browser storage to transfer your draft.")}location.assign("/veter-ai.html#photo")}}><ImagePlus/>Create photo</button>
      <button onClick={()=>{
        try { sessionStorage.setItem("veter-first",field.current?.value.trim() || "") } catch { return window.alert("Enable browser storage to transfer your draft.") }
        location.assign("/veter-ai.html#build")
      }}><Code2/>Build an app</button>
      <button onClick={()=>{
        try { sessionStorage.setItem("veter-first",field.current?.value.trim() || "") } catch { return window.alert("Enable browser storage to transfer your draft.") }
        location.assign("/veter-ai.html#complex")
      }}><Terminal/>Write code</button>
      <button onClick={()=>pick("Explain SQL joins using a small example and quiz me afterwards.")}><GraduationCap/>Learn SQL</button>
      <button onClick={()=>pick("Suggest three original ideas for a weekend web project.")}><Lightbulb/>Brainstorm</button>
    </div>
  </section>
}
