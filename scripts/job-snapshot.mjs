// Keep a dated fallback when a visitor cannot reach a particular board.
import {readFile,writeFile} from "node:fs/promises";
const boards = JSON.parse(await readFile("app/jobs/boards.json","utf8"));
const snapshot = {at: Date.now(), boards:{}};
await Promise.all(Object.keys(boards).map(async key=>{
  try {
    const res = await fetch("https://boards-api.greenhouse.io/v1/boards/"+key+"/jobs",
      {signal:AbortSignal.timeout(8000)});
    if(!res.ok) throw Error(String(res.status));
    const {jobs} = await res.json();
    snapshot.boards[key] = jobs.filter(j=>/\b(India|Hyderabad|Bengaluru|Bangalore|Pune|Mumbai|Delhi|Gurgaon|Gurugram|Chennai|Noida|Kolkata|Kochi|Coimbatore|Ahmedabad|Jaipur|Thiruvananthapuram|Trivandrum|Chandigarh|Indore|Bhubaneswar|Nagpur|Lucknow|Visakhapatnam|Mysuru|Mysore|Vadodara|Mohali|Surat|Madurai|Karnataka|Telangana|Maharashtra|Tamil Nadu|Kerala|Gujarat|Uttar Pradesh)\b/i.test(j.location?.name))
      .map(({id,title,location,absolute_url,first_published,application_deadline})=>
        ({id,title,location,absolute_url,first_published,application_deadline}));
  } catch { console.warn("No jobs snapshot for",key); }
}));
await writeFile("out/jobs-snapshot.json",JSON.stringify(snapshot));
