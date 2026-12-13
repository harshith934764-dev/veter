"use client";
import {useEffect, useState} from "react";
import {ArrowUpRight,Bookmark,BriefcaseBusiness,MapPin,Search,RefreshCw} from "lucide-react";
import ResumeReview from "./ResumeReview";
import skillRules from "./skills.json";
import boards from "./boards.json";
import s from "./jobs.module.css";

type Posting = {
  id:number; title:string; location:{name:string}; absolute_url:string;
  skills?:string[]; first_published?:string; application_deadline?:string;
};
type Job = {tags:string[];key:string; title:string; place:string; company:string; url:string; posted:number; cached:boolean};
const software=/\b(software|developers?|sde\d*|sdet|swe|devops|devsecops|cloud engineer|platform engineer|infrastructure engineer|security engineer|site reliability|sre|qa|quality assurance|test automation|automation engineer|front[ -]?end|back[ -]?end|full[ -]?stack|android|ios|mobile engineer|web engineer|data (engineer\w*|scien\w*|analy\w*)|machine learning|ai|ml|mlops|database|distributed systems|engineering (manager|intern)|java|python|react|golang)\b/i;
const categories=["Python","Java","Data Science","IT"] as const;
const patterns=[
  ...categories.slice(0,3).map(name=>new RegExp(skillRules[name as keyof typeof skillRules],"i")),
  /\b(information technology|it (?:support|service\w*|operations|systems?|infrastructure|engineer\w*|administrator|specialist|manager|analyst|security|helpdesk)|help desk|service desk|technical support|desktop support|systems? (?:administrator|engineer)|network (?:administrator|engineer)|cybersecurity|cloud engineer|security engineer|devops|sysadmin)\b/i
];
function tagsFor(title:string,skills:string[]){
  return categories.filter((name,i)=>patterns[i].test(title)||skills.includes(name)||(name==="IT"&&/\bIT\b/.test(title)));
}
const sources=Object.entries(boards);
const storageKey="veter-bookmarks-v1";
const india=/\b(India|Hyderabad|Bengaluru|Bangalore|Pune|Mumbai|Delhi|Gurgaon|Gurugram|Chennai|Noida|Kolkata|Kochi|Coimbatore|Ahmedabad|Jaipur|Thiruvananthapuram|Trivandrum|Chandigarh|Indore|Bhubaneswar|Nagpur|Lucknow|Visakhapatnam|Mysuru|Mysore|Vadodara|Mohali|Surat|Madurai|Karnataka|Telangana|Maharashtra|Tamil Nadu|Kerala|Gujarat|Uttar Pradesh)\b/i;
const early=/\b(intern|internship|graduate|new grad|junior|entry[ -]level|fresher|trainee|apprentice|associate)\b/i;
const cities=(str:string)=>str.toLowerCase().replaceAll("bangalore","bengaluru").replaceAll("gurgaon","gurugram");
function parse(list:Posting[],board:string,company:string,cached:boolean):Job[]{
  return list.flatMap(j=>{
    const place=j.location?.name;
    if(!place || !india.test(place) || !j.title || !j.id || !/^https:\/\//i.test(j.absolute_url)) return [];
    if(j.application_deadline && Date.parse(j.application_deadline)<Date.now()) return [];
    return [{tags:tagsFor(j.title,j.skills||[]),key:board+"-"+j.id,company,place,title:j.title.trim(),url:j.absolute_url,
      posted:Date.parse(j.first_published||"")||0,cached}];
  });
}

export default function JobSearch(){
  const [selected,select]=useState<Job|null>(null);
  const [track,setTrack]=useState("");
  const [tech,setTech]=useState(true);
  const [jobs,setJobs]=useState<Job[]>([]);
  const [keyword,setKeyword]=useState(""), [city,setCity]=useState("");
  const [saved,setSaved]=useState<string[]>([]), [temporary,setTemporary]=useState(false);
  const [bookmarks,setBookmarks]=useState(false), [remote,setRemote]=useState(false), [junior,setJunior]=useState(false);
  const [count,setCount]=useState(12),[revision,setRevision]=useState(0);
  const [status,setStatus]=useState({loading:true,live:0,at:0});
  useEffect(()=>{
    try{
      const ids=JSON.parse(localStorage.getItem(storageKey)||"[]");
      if(Array.isArray(ids)) setSaved(ids.filter(id=>typeof id==="string"));
    }catch{setTemporary(true)}
  },[]);
  useEffect(()=>{
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),60000);
    let active=true;
    async function get(url:string){
      const res=await fetch(url,{signal:controller.signal,cache:"no-store"});
      if(!res.ok) throw Error("Unavailable");
      return res.json();
    }
    async function sync(){
      const backup=get("/jobs-snapshot.json").catch(()=>null);
      let finished=false;
      backup.then(data=>{
        if(active&&!finished&&data?.boards&&Date.now()-data.at<7*86400000){
          const initial=sources.flatMap(([key,name])=>parse(data.boards[key]||[],key,name,true));
          if(initial.length){
            setJobs(initial.sort((a,b)=>b.posted-a.posted));
            setStatus({loading:true,live:0,at:data.at});
          }
        }
      });
      const feed=await get("https://veter-ai-api.onrender.com/v1/jobs/india").catch(()=>null);
      finished=true;
      const results=sources.map(([board,company])=>{
        const list=feed?.boards?.[board];
        return Array.isArray(list)?parse(list,board,company,false):null;
      });
      const snapshot=results.includes(null)?await backup:null;
      if(!active)return;
      const at=snapshot && Date.now()-snapshot.at<7*86400000?snapshot.at:0;
      const combined=results.flatMap((list,i)=>{
        const [board,company]=sources[i];
        return list??(at?parse(snapshot.boards[board]||[],board,company,true):[]);
      });
      setJobs([...new Map(combined.map(j=>[j.key,j])).values()].sort((a,b)=>b.posted-a.posted));
      setStatus({loading:false,live:results.filter(Boolean).length,at});
    }
    sync();
    return ()=>{active=false;clearTimeout(timer);controller.abort()};
  },[revision]);

  function save(key:string){
    const next=saved.includes(key)?saved.filter(k=>k!==key):[...saved,key];
    setSaved(next);
    try{localStorage.setItem(storageKey,JSON.stringify(next))}catch{setTemporary(true)}
  }
  function reset(){
    setTrack(""); setTech(false); setCity(""); setKeyword(""); setJunior(false); setRemote(false); setBookmarks(false); setCount(12);
  }
  const terms=keyword.toLowerCase().trim().split(/\s+/);
  const matches=jobs.filter(j=>
    (track?j.tags.includes(track):!tech||software.test(j.title)||j.tags.length>0) && (!bookmarks||saved.includes(j.key)) && (!remote||/\bremote\b/i.test(j.place)) &&
    (!junior||early.test(j.title)) && cities(j.place).includes(cities(city.trim())) &&
    terms.every(t=>(j.title+" "+j.company+" "+j.tags.join(" ")).toLowerCase().includes(t)));
  const available=jobs.filter(j=>saved.includes(j.key)).length;
  const date=(ms:number)=>new Date(ms).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
  return <div className={s.board}>
    {selected&&<ResumeReview job={selected} close={()=>select(null)}/>}
    <section className={s.hero}>
      <div className={s.label}><BriefcaseBusiness size={17}/> VETER JOBS</div>
      <h1>Software jobs <em>across India.</em></h1>
      <p>Find a role, check your résumé and apply on the employer’s site.</p>
      <form className={s.bar} onSubmit={e=>{e.preventDefault();document.getElementById("results")?.focus()}}>
        <label><Search size={21}/><input type="search" aria-label="Job title or company" placeholder="Job title or company" value={keyword} onChange={e=>{setKeyword(e.target.value);setCount(12)}}/></label>
        <label><MapPin size={21}/><input type="search" placeholder="All India · city or region" aria-label="City or region" value={city} onChange={e=>{setCity(e.target.value);setCount(12)}}/></label>
        <button>Search jobs</button>
      </form>
      <div className={s.filters}>
        <button aria-pressed={!track&&tech} onClick={()=>{setTrack("");setTech(true);setCount(12)}}>Software &amp; tech</button>
        <button aria-pressed={!track&&!tech} onClick={()=>{setTrack("");setTech(false);setCount(12)}}>All jobs</button>
        </div>
      <div className={s.filters} style={{marginTop:10}} role="group" aria-label="Job categories">
        {categories.map(name=><button key={name} aria-pressed={track===name} onClick={()=>{setTech(true);setTrack(track===name?"":name);setCount(12)}}>{name}</button>)}
      </div>
      <div className={s.filters} style={{marginTop:10}}>
        <button aria-pressed={city==="Hyderabad"} onClick={()=>{setCity(city==="Hyderabad"?"":"Hyderabad");setCount(12)}}>Hyderabad</button>
        <button aria-pressed={remote} onClick={()=>{setRemote(!remote);setCount(12)}}>Remote</button>
        <button aria-pressed={junior} onClick={()=>{setJunior(!junior);setCount(12)}}>Early career</button>
        <button onClick={reset}>Clear all</button>
      </div>
    </section>
    <section id="results" tabIndex={-1} className={s.results}>
      <div className={s.heading}>
        <h2 aria-live="polite">{status.loading&&!jobs.length?"Finding jobs…":matches.length+(bookmarks?" saved":"")+" opening"+(matches.length===1?"":"s")}</h2>
        <div>
          <button aria-pressed={bookmarks} onClick={()=>{setBookmarks(!bookmarks);setCount(12)}}><Bookmark size={16}/>Saved ({available})</button>
          <button aria-label="Refresh listings" title="Refresh listings" disabled={status.loading} onClick={()=>{setStatus({...status,loading:true});setRevision(revision+1)}}><RefreshCw size={16}/></button>
        </div>
      </div>
      <div className={s.meta} role="status">
        {status.loading?"Checking employer boards…":status.live+" of "+sources.length+" employer boards reached · Newest first"}
        {jobs.some(j=>j.cached)&&" · Backup listings from "+date(status.at)}
        {track&&<div>{track} matches use job titles{track!=="IT"?" and related terms in descriptions":""}. Check the employer’s requirements.</div>}
        {junior&&<div>Matched by title, including internships and associate roles. Check experience requirements before applying.</div>}
        {bookmarks&&<div>Saved in this browser. Only available listings appear here. Clear filters to see all saved openings.</div>}
        {temporary&&<div>Storage unavailable. Bookmarks last only until you reload.</div>}
      </div>
      {!status.loading&&!matches.length&&<div className={s.empty}>
        <h3>{!jobs.length?"No listings available right now":bookmarks&&!available?"No saved openings yet":"No matching jobs"}</h3>
        <p>{!jobs.length?"Refresh or try the employer boards below.":bookmarks&&!available?"Use the bookmark button beside a job to save it.":"Try a broader title or remove a location filter."}</p>
        <button onClick={reset}>Browse all jobs</button>
        <a href={"https://www.linkedin.com/jobs/search/?"+new URLSearchParams({keywords:[track,keyword].filter(Boolean).join(" "),location:city?city+", India":"India"})} target="_blank" rel="noopener noreferrer">Search LinkedIn <ArrowUpRight size={15}/></a>
      </div>}
      {matches.slice(0,count).map(j=>{
        const chosen=saved.includes(j.key);
        return <article key={j.key} className={s.job}>
          <div aria-hidden className={s.icon} style={{background:"hsl("+j.company.charCodeAt(1)*37+" 43% 29%)"}}>{j.company.slice(0,2)}</div>
          <div className={s.details}>
            <div>{j.company}</div>
            <h3><a href={j.url} target="_blank" rel="noopener noreferrer">{j.title}</a></h3>
            {!!j.tags.length&&<div className={s.tags}>{j.tags.map(tag=><span key={tag}>{tag}</span>)}</div>}
            <div className={s.location}><MapPin size={14}/>{j.place}{j.posted>0&&<span> · Posted {date(j.posted)}</span>}{j.cached&&" · Backup"}</div>
          </div>
          <button aria-pressed={chosen} aria-label={(chosen?"Unsave ":"Save ")+j.title+" at "+j.company} onClick={()=>save(j.key)}><Bookmark size={18} fill={chosen?"currentColor":"none"}/></button>
          <button className={s.apply} onClick={()=>select(j)}>Apply <ArrowUpRight size={16}/></button>
        </article>
      })}
      {matches.length>count&&<button className={s.more} onClick={()=>setCount(count+12)}>Show more jobs</button>}
      <details className={s.sources} open={!status.loading&&!jobs.length}>
        <summary>Employer boards and coverage</summary>
        <p>Selected public Greenhouse listings for India. Employer feeds are cached for up to 15 minutes. Employers manage deadlines and applications. Confirm availability on the original posting.</p>
        {sources.map(([key,name])=><a key={key} target="_blank" rel="noopener noreferrer" href={"https://job-boards."+(key==="groww"?"eu.":"")+"greenhouse.io/"+key}>{name} ↗</a>)}
      </details>
    </section>
  </div>
}
