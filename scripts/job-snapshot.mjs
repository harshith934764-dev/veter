// Keep a dated fallback when a visitor cannot reach a particular board.
import {readFile,writeFile} from "node:fs/promises";
const boards = JSON.parse(await readFile("app/jobs/boards.json","utf8"));
const rules=Object.entries(JSON.parse(await readFile("app/jobs/skills.json","utf8"))).map(([label,re])=>[label,new RegExp(re,"i")]);
function extract(content=""){
  const text=(content||"").replaceAll("&lt;","<").replaceAll("&gt;",">").replace(/<[^>]*>|&(?:amp;)?nbsp;|\s+/g," ");
  return rules.filter(([,re])=>re.test(text)).map(([label])=>label);
}
const snapshot = {at: Date.now(), boards:{}};
await Promise.all(Object.keys(boards).map(async key=>{
  try {
    const res = await fetch("https://boards-api.greenhouse.io/v1/boards/"+key+"/jobs?content=true",
      {signal:AbortSignal.timeout(15000)});
    if(!res.ok) throw Error(String(res.status));
    const {jobs} = await res.json();
    snapshot.boards[key] = jobs.filter(j=>/\b(India|Hyderabad|Bengaluru|Bangalore|Pune|Mumbai|Delhi|Gurgaon|Gurugram|Chennai|Noida|Kolkata|Kochi|Coimbatore|Ahmedabad|Jaipur|Thiruvananthapuram|Trivandrum|Chandigarh|Indore|Bhubaneswar|Nagpur|Lucknow|Visakhapatnam|Mysuru|Mysore|Vadodara|Mohali|Surat|Madurai|Karnataka|Telangana|Maharashtra|Tamil Nadu|Kerala|Gujarat|Uttar Pradesh)\b/i.test(j.location?.name))
      .map(({content,id,title,location,absolute_url,first_published,application_deadline})=>
        ({skills:extract(content),id,title,location,absolute_url,first_published,application_deadline}));
  } catch { console.warn("No jobs snapshot for",key); }
}));
await writeFile("out/jobs-snapshot.json",JSON.stringify(snapshot));
