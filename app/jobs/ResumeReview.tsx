"use client";
import {useEffect,useRef,useState} from "react";
import s from "./jobs.module.css";

async function readResume(file:File){
  if(!file.size || file.size>5*1024*1024) throw Error("Choose a non-empty file up to 5 MB.");
  if(/\.txt$/i.test(file.name)) return file.text();
  const data=new Uint8Array(await file.arrayBuffer());
  if(/\.docx$/i.test(file.name)){
    const {unzipSync}=await import("fflate");
    const xml=unzipSync(data,{filter:f=>f.name==="word/document.xml" && f.originalSize<4000000})["word/document.xml"];
    if(!xml) throw Error();
    const doc=new DOMParser().parseFromString(new TextDecoder().decode(xml),"application/xml");
    return Array.from(doc.getElementsByTagNameNS("*","p"),p=>p.textContent).join(" ");
  }
  if(!/\.pdf$/i.test(file.name)) throw Error("Choose PDF, DOCX or TXT.");
  const path="/resume-pdf.mjs";
  const pdf=await import(/* webpackIgnore: true */ path);
  pdf.GlobalWorkerOptions.workerSrc="/resume-worker.mjs";
  const task=pdf.getDocument({data,isEvalSupported:false,stopAtErrors:true});
  try{
    const doc=await task.promise;
    if(doc.numPages>12) throw Error("Choose a PDF of 12 pages or fewer.");
    const parts:string[]=[];
    for(let i=1;i<=doc.numPages;i++){
      const page=await doc.getPage(i);
      const content=await page.getTextContent();
      parts.push(content.items.map((item:{str?:string})=>item.str||"").join(" "));
    }
    return parts.join(" ");
  }finally{await task.destroy()}
}

function review(text:string,title:string){
  const tokens=(v:string)=>v.toLowerCase().match(/[a-z0-9]+(?:\+\+|#)?/g)||[];
  const words=new Set(tokens(text));
  const ignore=new Set("the and for with india in of a i ii iii iv at to".split(" "));
  const terms=[...new Set(tokens(title))].filter(t=>!ignore.has(t)&&! /^\d+$/.test(t));
  const missing=terms.filter(t=>!words.has(t));
  return [
    /\S+@\S+\.\w+/.test(text)?"Email found":"Add a contact email.",
    /(?:\d[\s().+-]*){10}/.test(text)?"Phone number found":"Check your contact number.",
    /\b(projects?|experience|internships?|employment)\b/i.test(text)?"Project or experience section found":"Describe a project or internship and its outcome.",
    /\b(skills?|technologies|tech stack)\b/i.test(text)?"Skills section found":"List the technologies you have used.",
    missing.length?"Title words absent from your résumé — "+missing.join(", ")+". Include only relevant, accurate details.":"All checked title words appear in your résumé."
  ];
}

export default function ResumeReview({job,close}:{job:{title:string;company:string;url:string;place:string};close:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const [notes,setNotes]=useState<string[]>([]);
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  useEffect(()=>{dialog.current?.showModal()},[]);
  async function inspect(file?:File){
    setNotes([]);setMessage("");
    if(!file)return;
    setBusy(true);
    try{
      const text=await readResume(file);
      if(text.trim().length<40)throw Error();
      setNotes(review(text,job.title));
      setMessage("Check complete. These are text hints only. Review the full job requirements.");
    }catch(e){
      setMessage(e instanceof Error && e.message.startsWith("Choose ")?e.message:"Couldn’t read this file. Try a text-based PDF, DOCX or TXT without a password.");
    }finally{setBusy(false)}
  }
  return <dialog ref={dialog} onClose={close} className={s.review} aria-labelledby="apply-title">
    <button className={s.dismiss} onClick={()=>dialog.current?.close()} aria-label="Close">×</button>
    <small>{job.company} · {job.place}</small>
    <h2 id="apply-title">{job.title}</h2>
    <label>1. Check your résumé (optional)
      <input type="file" disabled={busy} accept=".pdf,.docx,.txt" onChange={e=>inspect(e.target.files?.[0])}/>
    </label>
    <p>PDF, DOCX or TXT up to 5 MB. VETER checks the file on your device without saving or sending it.</p>
    <div role="status">{busy?"Checking résumé…":message}</div>
    {!!notes.length&&<ul>{notes.map(note=><li key={note}>{note}</li>)}</ul>}
    <strong>2. Submit to {job.company}</strong>
    <p>Attach your résumé on the employer’s site and submit the form there to reach their hiring team. Your file won’t transfer automatically.</p>
    <a className={s.apply} href={job.url} target="_blank" rel="noopener noreferrer">Apply at {job.company} ↗</a>
  </dialog>
}
