import { projectDownload } from "./veter-project.js?v=1";
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
const firebaseConfig={apiKey:"AIzaSyB6ky_ETioOqiONq9T4uousDRpOzOMRRn0",authDomain:"veter-social.firebaseapp.com",projectId:"veter-social",storageBucket:"veter-social.firebasestorage.app",messagingSenderId:"504664421504",appId:"1:504664421504:web:a1f681566757c31b69a265"};
const SUPABASE_URL="https://qqvfphefusvbveucqbrj.supabase.co";
const SUPABASE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxdmZwaGVmdXN2YnZldWNxYnJqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQwNzA0MTYsImV4cCI6MjEwOTY0NjQxNn0.1C8kEAnmc7vLpF1bGiSsVVkm8egVsaPqsW7mGfApPJA";
const API=(document.querySelector('meta[name="veter-ai-api"]')?.content||"https://veter-ai-api.onrender.com").replace(/\/$/,"");
const app=initializeApp(firebaseConfig);const auth=getAuth(app);const provider=new GoogleAuthProvider();
const $=id=>document.getElementById(id);let db=null,user=null,threadId=null,busy=false,installPrompt=null;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function status(s,error=false){$("status").textContent=s;$("status").style.background=error?"#3b1d29":""}
async function token(){if(!user)throw new Error("Please sign in first.");return user.getIdToken()}
async function api(path,options={}){const t=await token();const r=await fetch(API+path,{...options,headers:{"Content-Type":"application/json","Authorization":"Bearer "+t,...options.headers}});const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.detail||"Veter AI request failed.");return data}
function showAuth(){ $("sign-out").hidden=true; $("auth-panel").hidden=false;$("workspace").hidden=true;$("composer-wrap").hidden=true;$("user-label").textContent="Not signed in"}
const draft=$("draft");
const build=$("build-app");
const mode=$("ai-mode");
const isCoding=()=>["code","complex"].includes(mode.value);
const normalLabel=()=>mode.value==="complex"?"Complex coding":isCoding()?"Coding":"＋ Tools";
function setBuilder(active,coding=false,deep=mode.value==="complex"){
  if(coding && deep) $("code-hint").textContent="Complex coding uses an extra AI request for review. Python and JSON get syntax checks. Sign in to continue.";
  if(active || isCoding()) mode.value="standard";
  if(coding) mode.value=deep?"complex":"code";
  document.querySelector(".ai-tool-menu summary").textContent=normalLabel();
  $("code-hint").hidden=!coding;
  build.setAttribute("aria-pressed",String(active));
  build.textContent=active?"✓ Build app":"Build app";
  $("build-hint").hidden=!active;
  $("prompt").placeholder=active?"Describe your app or request a change…":"Ask VETER anything…";
  draft.placeholder=active?"Try an expense tracker with categories and monthly totals…":"Ask about code, maths or a new idea…";
  if(coding){
    $("prompt").placeholder="Describe a project, paste an error or add source files…";
    draft.placeholder="Try a Django task manager with SQLite and tests…";
  }
  $("ai-mode").disabled=active;
  $("use-memory").disabled=active||coding;
  if(active||coding) $("use-memory").checked=false;
}
setBuilder(location.hash==="#build",["#code","#complex"].includes(location.hash),location.hash==="#complex");
mode.onchange=()=>{setBuilder(false,isCoding());mode.closest("details").open=false;status(mode.value==="complex"?"Complex coding can use a second AI request for review.":"");$("prompt").focus()};
$("source-files").onchange=async e=>{
  const files=Array.from(e.target.files);
  e.target.value="";
  if(!files.length)return;
  try{
    if(files.length>12 || files.some(f=>f.size>48000 || !/^[\w-][\w.-]*\.(py|js|ts|tsx|jsx|html|css|java|c|cpp|h|cs|go|rs|rb|php|sql|json|md|txt|xml|yaml|yml|kt|swift|vue|sh|dart)$/i.test(f.name)))
      throw Error("Choose up to 12 small text source files. Exclude credentials and secrets.");
    const parts=await Promise.all(files.map(async f=>{
      const body=await f.text();
      if(body.includes("\0"))throw Error("Binary files are unsupported.");
      return "\n\nFILE: "+f.name+"\n```\n"+body+"\n```";
    }));
    const field=$("prompt"),next=field.value+parts.join("");
    if(next.length>field.maxLength)throw Error("Draft exceeds 12,000 characters. Select fewer files.");
    field.value=next;
    setBuilder(false,true);
    mode.closest("details").open=false;
    resizePrompt();field.focus();
    status("Review your draft and remove secrets before sending it to the AI provider.");
  }catch(err){status(err.message,true)}
};
build.onclick=()=>{setBuilder(build.getAttribute("aria-pressed")!=="true");$("prompt").focus()};

try {draft.value=sessionStorage.getItem("veter-first")||"";sessionStorage.removeItem("veter-first")} catch {}
$("sign-in").addEventListener("click",()=>{try{sessionStorage.setItem("veter-first",draft.value)}catch{}},true);
function resizePrompt(){
 const input=$("prompt");
 input.style.height="auto";
 input.style.height=Math.min(200,input.scrollHeight)+"px";
}
$("prompt").addEventListener("input",resizePrompt);
async function showWorkspace(){ $("sign-out").hidden=false; $("auth-panel").hidden=true;$("workspace").hidden=false;$("composer-wrap").hidden=false;$("user-label").textContent=user.displayName||user.email||"Signed in";$("sidebar-account-name").textContent=user.displayName||user.email||"Your account";if(draft.value){
 $("prompt").value=draft.value;draft.value="";resizePrompt();
 try{sessionStorage.removeItem("veter-first")}catch{}
}
try{const {createClient}=await import("https://esm.sh/@supabase/supabase-js@2.119.0");db=createClient(SUPABASE_URL,SUPABASE_KEY,{accessToken:()=>user.getIdToken(),auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})}catch(e){status("Signed in, but chat storage could not load: "+e.message,true)}await loadThreads();renderWelcome()}
function renderWelcome(){ $("messages").innerHTML='<div class="ai-empty"><div class="ai-orb">✦</div><h2>How can I help?</h2><p>Choose a starting point, then make it your own.</p><div class="ai-suggestions"><button data-build data-prompt="Build an expense tracker in ₹ with categories, monthly totals and delete buttons.">Build an app</button><button data-prompt="Plot a bar chart of illustrative monthly expenses in Indian rupees">📊 Create a graph</button><button data-prompt="Explain integration with mathematical symbols and examples">∑ Solve mathematics</button><button data-prompt="Explain a difficult topic in simple words">Learn something</button><button data-prompt="Help me plan my week">Plan my week</button><button data-code data-deep data-prompt="Create a Django task manager with SQLite, CRUD operations and tests.">Complex coding</button><button data-code data-prompt="Review this code and find bugs">Debug code</button></div></div>'; }
function renderChart(node,raw){
const d=JSON.parse(raw);if(!["bar","line"].includes(d.type)||!Array.isArray(d.labels)||!Array.isArray(d.values)||d.labels.length!==d.values.length||!d.values.length||d.values.length>20||!d.values.every(v=>typeof v==="number"&&Number.isFinite(v)))throw Error("Invalid chart");
const fig=document.createElement("figure");fig.className="ai-chart";const cap=document.createElement("figcaption");cap.textContent=String(d.title||"Data visualization")+" "+String(d.unit||"");fig.append(cap);
const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 640 320");svg.setAttribute("role","img");svg.setAttribute("aria-label",cap.textContent);
const el=(tag,attrs,txt)=>{const e=document.createElementNS(svg.namespaceURI,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(v)));if(txt!==undefined)e.textContent=txt;svg.append(e);return e};
const scale=Math.max(1,...d.values.map(Math.abs)),vals=d.values.map(v=>v/scale),lo=Math.min(0,...vals),hi=Math.max(0,...vals),span=hi-lo||1,y=v=>250-(v-lo)/span*210,step=540/d.values.length,x=i=>70+step*(i+.5);
for(let i=0;i<=4;i++){const v=lo+span*i/4;el("line",{x1:65,x2:610,y1:y(v),y2:y(v),stroke:"#426342"});el("text",{x:58,y:y(v)+4,"text-anchor":"end",fill:"#e4f5df","font-size":11},Number((v*scale).toPrecision(3)).toString())}
if(d.type==="line")el("polyline",{points:vals.map((v,i)=>x(i)+","+y(v)).join(" "),fill:"none",stroke:"#39ff14","stroke-width":3});
vals.forEach((v,i)=>{if(d.type==="bar")el("rect",{x:x(i)-step*.32,y:Math.min(y(0),y(v)),width:step*.64,height:Math.abs(y(v)-y(0)),fill:"#39ff14",rx:3});else el("circle",{cx:x(i),cy:y(v),r:4,fill:"#39ff14"});el("text",{x:x(i),y:270,"text-anchor":"end",transform:"rotate(-35 "+x(i)+" 270)",fill:"#e4f5df","font-size":11},String(d.labels[i]).slice(0,18))});
fig.append(svg);const details=document.createElement("details"),summary=document.createElement("summary");summary.textContent="View chart data";details.append(summary);const table=document.createElement("table");d.labels.forEach((label,i)=>{const tr=table.insertRow();tr.insertCell().textContent=String(label);tr.insertCell().textContent=String(d.values[i])+" "+String(d.unit||"")});details.append(table);fig.append(details);node.append(fig);
}
function renderContent(node,content){
 node.replaceChildren();
 if(node.closest(".assistant")){
   const project=projectDownload(String(content));
   if(project)node.append(project);
   else if(!isCoding() && !/^FILE:/im.test(content) && appCard(node,String(content)))return;
 }
 String(content??"").split(/(```[\s\S]*?```)/g).forEach(part=>{if(part.startsWith("```")&&part.endsWith("```")){const raw=part.slice(3,-3);if(/^chart\s*\n/i.test(raw)){try{renderChart(node,raw.replace(/^chart\s*\n/i,""));return}catch{}}const pre=document.createElement("pre");const code=document.createElement("code");code.textContent=part.slice(3,-3).replace(/^[\w+#.-]*\r?\n/,"");pre.append(code);const block=document.createElement("div");block.className="ai-code-block";const bar=document.createElement("div");bar.className="ai-code-header";const language=document.createElement("span");language.textContent=raw.match(/^([\w+#.-]+)\r?\n/)?.[1]||"Code";const copy=document.createElement("button");copy.type="button";copy.className="ai-code-copy";copy.textContent="Copy code";copy.onclick=async()=>{try{await navigator.clipboard.writeText(code.textContent);copy.textContent="✓ Copied";setTimeout(()=>copy.textContent="Copy code",1800)}catch{copy.textContent="Copy unavailable"}};bar.append(language,copy);block.append(bar,pre);node.append(block)}else renderFriendlyText(node,part)})}
function addMessage(role,content){const empty=$("messages").querySelector(".ai-empty");if(empty)empty.remove();const div=document.createElement("article");div.className="ai-message "+role;div.innerHTML='<div class="ai-avatar">'+(role==="user"?"Y":"V")+'</div><div class="ai-message-body"><div class="ai-message-label">'+(role==="user"?"You":"Veter AI")+'</div><div class="ai-message-content"></div></div>';renderContent(div.querySelector(".ai-message-content"),content);if(role==="assistant"){const copy=document.createElement("button");copy.className="ai-copy";copy.textContent="Copy answer";copy.onclick=async()=>{try{await navigator.clipboard.writeText(div.querySelector(".app-card code")?.textContent ?? div.querySelector(".ai-message-content").innerText);copy.textContent="Copied"}catch{copy.textContent="Copy unavailable"}};div.querySelector(".ai-message-body").append(copy)}$("messages").append(div);$("messages").scrollTo({top:$("messages").scrollHeight,behavior:"smooth"});return div}
async function loadThreads(){try{const threads=await api("/v1/threads");$("thread-list").innerHTML="";let pinned=[];try{pinned=JSON.parse(localStorage.getItem("veter-pinned-"+user.uid)||"[]")}catch{};threads.sort((a,b)=>Number(pinned.includes(b.id))-Number(pinned.includes(a.id)));threads.forEach(t=>{const b=document.createElement("button");b.className="ai-thread"+(t.id===threadId?" active":"");b.textContent=(pinned.includes(t.id)?"◇ ":"")+(t.title||"New conversation");b.title=t.title||"";b.onclick=()=>{if(!busy)openThread(t.id)};const row=document.createElement("div");row.className="ai-thread-row";const rename=document.createElement("button");rename.textContent="⋯";rename.title="Rename conversation";rename.setAttribute("aria-label","Conversation options");rename.setAttribute("aria-haspopup","menu");rename.onclick=e=>{e.stopPropagation();openChatMenu(rename,t)};row.append(b,rename);$("thread-list").append(row)})}catch(e){status(e.message,true)}}
async function openThread(id){if(busy)return;setBuilder(false);threadId=id;$("messages").innerHTML="";try{const rows=await api("/v1/threads/"+encodeURIComponent(id)+"/messages");if(threadId!==id)return;rows.forEach(m=>addMessage(m.role,m.content));const latest=$("messages").querySelectorAll(".app-card,.code-project");
const last=latest[latest.length-1];
if(last){
  const project=last.classList.contains("code-project");
  setBuilder(!project,project,project && last.closest(".ai-message-content").textContent.includes("Code review"));
}await loadThreads()}catch(e){status(e.message,true)}}
function newChat(){if(busy)return;threadId=null;setBuilder(false);renderWelcome();$("prompt").focus();loadThreads()}
let pending=null;
const stop=document.createElement("button");
stop.type="button";stop.className="ai-send";stop.textContent="■";
stop.setAttribute("aria-label","Stop waiting for response");stop.hidden=true;
stop.onclick=()=>pending?.abort();
$("send").after(stop);
async function sendMessage(text){if(busy||!text.trim())return;if(!user){status("Please sign in to chat.",true);return}let attachment={};const file=$("ai-file").files[0];if(file&&isCoding()){status("Remove the photo/PDF or switch out of Coding mode.",true);return}if(file){if(file.size>5000000){status("Maximum file size is 5 MB.",true);return}if(!confirm("Send this file to the AI provider for analysis?"))return;try{attachment={filename:file.name,attachment:await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)})}}catch{status("Could not read file.",true);return}}if(busy)return;busy=true;pending=new AbortController();stop.hidden=false;$("send").hidden=true;$("prompt").value="";resizePrompt();addMessage("user",text);const building=build.getAttribute("aria-pressed")==="true";const waiting=addMessage("assistant",building?"Building your web app…":mode.value==="complex"?"Writing and reviewing code…":isCoding()?"Writing code…":"Thinking…");waiting.classList.add("working");try{const result=await api("/v1/chat",{signal:pending.signal,method:"POST",body:JSON.stringify({content:text,build_app:building,thread_id:threadId,model:$("model-select").value||null,use_memory:$("use-memory").checked,mode:$("ai-mode").value,...attachment})});threadId=result.thread_id;$("ai-file").value="";if($("ai-speak").checked&&window.speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(result.answer.slice(0,4000)))}renderContent(waiting.querySelector(".ai-message-content"),result.answer);if(building&&!waiting.querySelector(".app-card"))waiting.querySelector(".ai-message-content").prepend("No complete HTML app received. Ask for a smaller version or a complete HTML file. ");status("");await loadThreads()}catch(e){renderContent(waiting.querySelector(".ai-message-content"),pending.signal.aborted?"Stopped waiting.": "Unable to answer. "+e.message);if(!$("prompt").value)$("prompt").value=text;resizePrompt();status(pending.signal.aborted?"":e.message,true)}finally{waiting.classList.remove("working");pending=null;stop.hidden=true;$("send").hidden=false;busy=false;$("send").disabled=false;$("prompt").focus()}}
$("sign-out").addEventListener("click",()=>signOut(auth));
$("sign-in").addEventListener("click",async()=>{try{await signInWithPopup(auth,provider)}catch(e){if(e.code==="auth/popup-blocked"||e.code==="auth/operation-not-supported-in-this-environment")await signInWithRedirect(auth,provider);else $("auth-status").textContent=e.message}});
$("new-chat").addEventListener("click",newChat);$("composer").addEventListener("submit",e=>{e.preventDefault();sendMessage($("prompt").value)});$("prompt").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();$("composer").requestSubmit()}});
$("messages").addEventListener("click",e=>{const b=e.target.closest("[data-prompt]");if(b){setBuilder(b.hasAttribute("data-build"),b.hasAttribute("data-code"),b.hasAttribute("data-deep"));$("prompt").value=b.dataset.prompt;resizePrompt();$("prompt").focus()}});
onAuthStateChanged(auth,async u=>{user=u;$("use-memory").checked=false;if(!u){showAuth();return}try{await showWorkspace()}catch(e){status(e.message,true)}});
getRedirectResult(auth).catch(e=>$("auth-status").textContent=e.message);
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("install-app").hidden=false});$("install-app").addEventListener("click",async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("install-app").hidden=true}});

if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});

function renderMathText(node,text){const pieces=text.split(/(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\))/g);for(const p of pieces){if(window.katex&&(p.startsWith("\\[")||p.startsWith("\\("))){const span=document.createElement("span");try{katex.render(p.slice(2,-2),span,{displayMode:p.startsWith("\\["),throwOnError:false,trust:false});node.append(span);continue}catch{}}node.append(document.createTextNode(p))}}
$("thread-search").addEventListener("input",()=>{const q=$("thread-search").value.toLowerCase();document.querySelectorAll(".ai-thread-row").forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(q))});
$("ai-mic").onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){status("Speech recognition is unavailable in this browser.",true);return}const r=new SR();r.lang=navigator.language;r.onresult=e=>{$("prompt").value+=e.results[0][0].transcript};r.onerror=()=>status("Microphone recognition failed.",true);try{r.start()}catch{status("Microphone unavailable.",true)}};

$("sidebar-toggle").onclick=()=>{const closed=document.body.classList.toggle("ai-sidebar-closed");$("sidebar-toggle").setAttribute("aria-expanded",String(!closed))};
if(matchMedia("(max-width: 760px)").matches){document.body.classList.add("ai-sidebar-closed");$("sidebar-toggle").setAttribute("aria-expanded","false")}

let chatMenu=null;
function closeChatMenu(){if(chatMenu){chatMenu.remove();chatMenu=null}}
function openChatMenu(anchor,t){
 const wasOpen=chatMenu?.dataset.thread===String(t.id);closeChatMenu();if(wasOpen)return;
 const menu=document.createElement("div");menu.className="ai-chat-menu";menu.dataset.thread=String(t.id);menu.setAttribute("role","menu");
 const item=(icon,label,action)=>{const button=document.createElement("button");button.type="button";button.setAttribute("role","menuitem");const symbol=document.createElement("span");symbol.textContent=icon;symbol.setAttribute("aria-hidden","true");button.append(symbol,document.createTextNode(label));button.onclick=async()=>{closeChatMenu();try{await action()}catch(e){status(e.message,true)}};menu.append(button)};
 const key=()=> "veter-pinned-"+user.uid;
 const pins=()=>{try{return JSON.parse(localStorage.getItem(key())||"[]")}catch{return []}};
 item("◇",pins().includes(t.id)?"Unpin":"Pin",async()=>{const p=pins();localStorage.setItem(key(),JSON.stringify(p.includes(t.id)?p.filter(x=>x!==t.id):[t.id,...p]));await loadThreads()});
 item("✎","Rename",async()=>{const title=prompt("Conversation title",t.title||"");if(title&&title.trim()){await api("/v1/threads/"+encodeURIComponent(t.id),{method:"PATCH",body:JSON.stringify({title:title.trim().slice(0,120)})});await loadThreads()}});
 item("▤","Copy conversation",async()=>{const rows=await api("/v1/threads/"+encodeURIComponent(t.id)+"/messages");await navigator.clipboard.writeText(rows.map(m=>m.role+": "+m.content).join("\n\n"));status("Conversation copied.")});
 document.body.append(menu);chatMenu=menu;const r=anchor.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(r.right+6,innerWidth-menu.offsetWidth-8))+"px";menu.style.top=Math.max(8,Math.min(r.top,innerHeight-menu.offsetHeight-8))+"px";menu.querySelector("button").focus();
}
document.addEventListener("click",e=>{if(chatMenu&&!chatMenu.contains(e.target))closeChatMenu()});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeChatMenu()});window.addEventListener("resize",closeChatMenu);$("thread-list").addEventListener("scroll",closeChatMenu);

function renderFriendlyText(node,text){
 let list=null, paragraph=null;
 function inline(target,value){
  for(const piece of value.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/g)){
   if(piece.startsWith("**")&&piece.endsWith("**")){const b=document.createElement("strong");b.textContent=piece.slice(2,-2);target.append(b)}
   else if(piece.startsWith("`")&&piece.endsWith("`")){const code=document.createElement("code");code.textContent=piece.slice(1,-1);target.append(code)}
   else renderMathText(target,piece)
  }
 }
 for(const line of text.split("\n")){
  if(!line.trim()){list=null;paragraph=null;continue}
  const h=line.match(/^#{1,6}\s+(.+)$/), b=line.match(/^\s*([-*]|\d+\.)\s+(.+)$/);
  if(h){list=null;paragraph=null;const el=document.createElement("h3");inline(el,h[1]);node.append(el)}
  else if(b){paragraph=null;const tag=/\d/.test(b[1])?"OL":"UL";if(!list||list.tagName!==tag){list=document.createElement(tag);node.append(list)}const li=document.createElement("li");inline(li,b[2]);list.append(li)}
  else{list=null;if(!paragraph){paragraph=document.createElement("p");node.append(paragraph)}else paragraph.append(document.createTextNode("\n"));inline(paragraph,line)}
 }
}
const themeButton=document.getElementById("theme-toggle");
function syncTheme(){const light=document.documentElement.dataset.theme==="light";themeButton.textContent=light?"☾ Dark":"☀ Light";themeButton.setAttribute("aria-label",light?"Switch to dark theme":"Switch to light theme")}
if(themeButton){syncTheme();themeButton.addEventListener("click",()=>{const next=document.documentElement.dataset.theme==="light"?"dark":"light";document.documentElement.dataset.theme=next;try{localStorage.setItem("veter-theme",next)}catch{}syncTheme()})}


function appCard(node, reply) {
  const match = /(?:^```(?:html)?[ \t]*\r?\n|^)(\s*(?:<!doctype html>\s*)?<html\b[\s\S]*?<\/html>)[ \t]*(?:\r?\n```)?/im.exec(reply);
  if (!match) return false;
  const source = match[1].trim();
  const card = document.createElement("section");
  card.className = "app-card";
  card.innerHTML = '<strong>Web app</strong><small>Preview data resets on close. Review the code before opening a download.</small><div><button type="button">Run preview</button><button type="button">Download HTML</button><button type="button">Revise</button></div><details><summary>View source</summary><button type="button">Copy HTML</button><pre><code></code></pre></details>';
  const [run,download,revise,copy] = card.querySelectorAll("button");
  card.querySelector("code").textContent = source;
  const title = source.match(/<title>([^<]{1,80})<\/title>/i)?.[1];
  if (title) card.querySelector("strong").textContent = title;
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(source); copy.textContent="Copied" }
    catch { copy.textContent="Select source to copy" }
  };
  revise.onclick = () => { setBuilder(true); $("prompt").focus(); };
  download.onclick = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([source],{type:"text/html;charset=utf-8"}));
    link.download = "veter-app.html";
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
  run.onclick = () => {
    const dialog = document.createElement("dialog");
    dialog.className = "app-preview";
    dialog.innerHTML = '<div><strong>App preview</strong><button>Restart</button><button>Close</button></div>';
    const frame = document.createElement("iframe");
    frame.title = "Generated app preview";
    frame.sandbox = "allow-scripts";
    frame.referrerPolicy = "no-referrer";
    const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; form-action 'none'; base-uri 'none'";
    const restart = () => {
      frame.srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy" content="${policy}">` + source.replace(/^<!doctype html>/i,"");
    };
    const [reset,close] = dialog.querySelectorAll("button");
    reset.onclick = restart;
    close.onclick = () => dialog.close();
    dialog.onclose = () => dialog.remove();
    restart();
    dialog.append(frame);
    document.body.append(dialog);
    dialog.showModal();
  };
  renderFriendlyText(node,reply.slice(0,match.index));
  node.append(card);
  renderFriendlyText(node,reply.slice(match.index+match[0].length));
  return true;
}
