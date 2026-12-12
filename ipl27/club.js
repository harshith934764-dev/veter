function addStats(list,a,b,players){
 for(const [i,j] of [[a,b],[b,a]])players(i.team).slice(0,11).forEach((p,k)=>{
  let v=list[p.id]??={name:p.name,age:p.age,r:0,b:0,w:0,six:0,high:0,best:0,games:0}
  let x=i.bat[k],y=j.bowl[k];v.r+=x.r;v.b+=x.b;v.w+=y.w;v.six+=x.six
  v.high=Math.max(v.high,x.r);v.best=Math.max(v.best,y.w);v.games++
 })
}
function record(m){
 let [a,b]=m.done
 s.history.unshift({me:m.me,win:m.win,label:m.mode,score:m.done.map(score).join(' / '),runs:(a.team===m.me?a:b).r,w:(a.team===m.me?b:a).w})
 addStats(s.stats,a,b,squad)
 if(m.mode==='Tournament')advance(a,b,m.win,squad)
 if(m.mode==='Career')s.pro.xp+=10+(s.history[0].win===m.me?15:0)+squad(m.me).slice(0,11).reduce((r,p,k)=>r+(p.id===999?(a.team===m.me?a:b).bat[k].r:0),0)
}
function season(){
 let fixtures=[]
 for(let a=0;a<10;a++)for(let b=a+1;b<10;b++)fixtures.push([a,b,'League'])
 for(let j=44;j>0;j--){let k=rand(j+1);[fixtures[k],fixtures[j]]=[fixtures[j],fixtures[k]]}
 if(s.double)fixtures.push(...fixtures.map(([a,b])=>[b,a,'Return']))
 s.league={fixtures,me:s.me,len:s.length,n:0,count:fixtures.length,stats:{},table:names.map((_,id)=>({id,p:0,win:0,r:0,b:0,ag:0,ab:0,nrr:0}))}
 show('Tournament')
}
function ranking(){return [...s.league.table].sort((a,b)=>b.win-a.win||b.nrr-a.nrr)}
function advance(a,b,winner,players){
 let l=s.league,f=l.fixtures,n=l.n++,k=l.count
 f[n].push(winner,score(a)+' / '+score(b))
 addStats(l.stats,a,b,players)
 if(n<k)ledger(l.table,a,b,winner)
 if(l.n===k){
  let [x,y,z,w]=ranking().map(v=>v.id)
  f.push([x,y,'Qualifier 1'],[z,w,'Eliminator'])
 }else if(n===k+1)f.push([f[k].slice(0,2).find(x=>x!==f[k][3]),winner,'Qualifier 2'])
 else if(n===k+2)f.push([f[k][3],winner,'Grand Final'])
 else if(n===k+3){l.champ=winner;s.cups.unshift({winner,me:l.me})}
}
function simSeason(){
 let l=s.league
 do{
  let [x,y]=l.fixtures[l.n],a=innings(x,l.len*6),b=innings(y,l.len*6)
  for(let i of [a,b])while(!ended(i,i===b?a.r+1:Infinity))play(i,aiEvent(i,xi(i.team),xi(i===a?y:x),x),armIndex(i))
  let winner=result(a,b)
  while(winner===null){
   let u=innings(x,6,2),v=innings(y,6,2)
   for(let i of [u,v])while(!ended(i,i===v?u.r+1:Infinity))play(i,aiEvent(i,xi(i.team),xi(i===u?y:x),x),armIndex(i))
   winner=result(u,v)
  }
  advance(a,b,winner,team)
 }while(l.champ===undefined&&!l.fixtures[l.n].slice(0,2).includes(l.me))
 show('Tournament')
}
function leaguePage(id){
 let l=s.league
 if(!l||l.champ!==undefined&&id==='Tournament'){
 if(l)main.innerHTML+=go('Final standings','Points Table')+go('Results','Fixtures')+'<h2>🏆 '+names[l.champ]+' champions</h2>'+awards(l.stats)
 main.innerHTML+='<section><p>Generated schedule · '+names[s.me]+' · '+s.length+' overs. Change franchise and length in Quick Match.</p>'+opt('League format','double',['Single round robin','Home & away'])+'<br>'+btn('Start season','season()','cta')+'</section>';return
 }
 let f=l.fixtures[l.n],busy=s.m?.mode==='Tournament'&&!s.m.finished
 if(id==='Fixtures')main.innerHTML+=table('Stage|Home|Away|Winner|Scores',l.fixtures.map(([x,y,k,w,r])=>[k,names[x],names[y],names[w]||'—',r||'Upcoming']))
 else if(id==='Points Table')main.innerHTML+=table('Team|Played|Won|Lost|Points|NRR',ranking().map(t=>[names[t.id],t.p,t.win,t.p-t.win,t.win*2,t.nrr.toFixed(3)]))
 else main.innerHTML+='<section><small>'+f[2]+' · Game '+(l.n+1)+' · '+l.len+' overs</small><h2>'+names[f[0]]+' vs '+names[f[1]]+'</h2><div class="row">'+(busy?go('Resume','Live'):((f.slice(0,2).includes(l.me)?btn('Play fixture',"start('Tournament',s.league.me,"+(f[0]===l.me?f[1]:f[0])+","+l.len+","+f[0]+")",'cta'):'')+btn('Sim to next fixture','simSeason()')))+go('Fixtures')+go('Points Table')+'</div></section>'+awards(l.stats)
}
function awards(stats){
 let a=Object.values(stats)
 if(!a.length)return ''
 return '<div class="grid">'+[['Orange Cap','r'],['Purple Cap','w'],['Most sixes','six'],['Highest score','high'],['Best wickets','best'],['MVP','value'],['Under 23','value']].map(([title,k])=>{
 let p=a.filter(x=>title!=='Under 23'||x.age<23).map(x=>({...x,value:x.r+20*x.w})).sort((x,y)=>y[k]-x[k])[0]
 return p?'<article><small>'+title+'</small><h3>'+p.name+' · '+p[k]+'</h3></article>':''
 }).join('')+'</div>'
}
function valid(a){return a.filter(p=>p.country!=='India').length<=4&&a.some(p=>p.role==='Keeper')&&a.filter(p=>p.bowl>=50).length>=5}
function updateXI(a){
 if(!valid(a.slice(0,11)))return alert('Select a keeper, five bowling options and at most four overseas players.')
 let t=s.teams[s.me];t.players=a
 for(let k of ['c','v','k','impact']){
  let pool=k==='impact'?a.slice(11):a.slice(0,11).filter(p=>k==='k'?p.role==='Keeper':p.id!==t[k==='v'?'c':'v'])
  if(!pool.some(p=>p.id===t[k]))t[k]=pool[0].id
 }
 show(page)
}
function swap(j,k){let a=team(s.me).slice();if(!a[j]||!a[k])return;[a[j],a[k]]=[a[k],a[j]];updateXI(a)}
function best(){
 let a=team(s.me).slice().sort((a,b)=>b.bat+b.bowl-a.bat-a.bowl),b=[]
 for(let test of [p=>p.role==='Keeper',p=>p.bowl>=50,p=>true]){
  for(let p of a)if(!b.includes(p)&&test(p)&&(p.country==='India'||b.filter(x=>x.country!=='India').length<4)){
   b.push(p);if(b.length===11||b.length===1||b.length===6)break
  }
 }
 if(b.length===11)updateXI([...b.sort((a,b)=>b.bat-a.bat),...a.filter(p=>!b.includes(p))])
}
function lineup(){
 let t=s.teams[s.me],a=t.players
 main.innerHTML+='<div class="row">'+select('Team',names,s.me,'choose(n)')+btn('Auto XI','best()','cta')+go('Quick Match')+'</div><div class="grid">'+[['c','Captain'],['v','Vice-captain'],['k','Keeper'],['impact','Impact reserve']].map(([key,label])=>{
 let pool=key==='impact'?a.slice(11):a.slice(0,11).filter(p=>key==='k'?p.role==='Keeper':p.id!==t[key==='c'?'v':'c'])
 return select(label,pool.map(p=>p.name),pool.findIndex(p=>p.id===t[key]),'s.teams[s.me].'+key+'=['+pool.map(p=>p.id)+'][n];show(page)')
 }).join('')+'</div><p>Drag to swap or use the arrows. Positions 1 and 2 open. Slots 11 through 7 bowl in rotation. Slots 12+ are reserves.</p><div class="grid">'+a.map((p,j)=>'<article draggable="true" ondragstart="drag='+j+'" ondragover="event.preventDefault()" ondrop="swap(drag,'+j+')"><small>'+(j+1)+' · '+(j>10?'Reserve':p.role)+'</small><h3>'+p.name+'</h3>'+p.country+' · '+p.age+' · '+p.role+'<p>Bat '+p.bat+' · Bowl '+p.bowl+' · Field '+p.field+'<br>Power '+p.power+' · Pace '+p.speed+'<br>Form '+p.form+' · Fitness '+p.fit+'<br>'+(s.stats[p.id]?.r||0)+' runs · '+(s.stats[p.id]?.w||0)+' wickets</p>'+btn('↑','swap('+j+','+(j-1)+')','',!j)+btn('↓','swap('+j+','+(j+1)+')','',j===a.length-1)+select('Swap with',a.map(x=>x.name),j,'swap('+j+',n)')+'</article>').join('')+'</div>'
}
function auction(){
 let l=s.auction
 if(!l){
 main.innerHTML+='<p>Eight-lot supplemental auction · All existing squads retained. Winning bids add reserves to '+names[s.me]+'. Maximum 18 players and 8 overseas.</p>'+opt('Purse per franchise','purse',['10 Cr','20 Cr','30 Cr'])+'<br>'+btn('Open bidding','openAuction()','cta');return
 }
 let p=l.lots[0]
 main.innerHTML+='<section><h3>'+names[l.me]+' · ₹'+l.cash[l.me]+' Cr left</h3>'+(p?'<small>'+(l.log.length?'Open lot':'Marquee lot')+' · '+p.country+'</small><h2>'+p.name+'</h2><p>'+p.role+' · Bat '+p.bat+' · Bowl '+p.bowl+' · Base ₹'+p.base+' Cr</p><h3>'+(l.lead===null?'Opening bid':names[l.lead]+' leads at ₹'+l.price+' Cr')+'</h3>'+btn('Bid ₹'+(l.price+.5)+' Cr','bid(true)','cta',!eligible(l.me))+btn('Pass','bid(false)'):btn('Close & review squads',"delete s.auction;show('Team Management')"))+'</section>'+table('Player|Sold to|Cr',l.log)+table('Team|Purse|Squad',names.map((x,j)=>[x,l.cash[j],team(j).length]))
}
function openAuction(){
 let first=s.next||1000;s.next=first+8
 s.auction={me:s.me,cash:names.map(()=>10*((s.purse||0)+1)),lots:Array.from({length:8},(_,j)=>({...player(first+j,[3,7,0,6,5,9,1,4][j]),id:first+j,base:j?.5:2})),price:1.5,lead:null,log:[]};show(page)
}
function eligible(t){
 let l=s.auction,p=l.lots[0]
 return l.cash[t]>=l.price+.5&&team(t).length<18&&(p.country==='India'||team(t).filter(x=>x.country!=='India').length<8)
}
function bid(yes){
 let l=s.auction,p=l.lots[0]
 if(yes){l.lead=l.me;l.price+=.5}
 let rivals=names.map((_,j)=>j).filter(j=>j!==l.me&&eligible(j)&&l.price+.5<Math.max(p.bat,p.bowl)/16+2-team(j).filter(x=>x.role===p.role).length+Math.random())
 if(rivals.length){l.lead=pick(rivals);l.price+=.5;if(yes)return show(page)}
 if(l.lead!==null){l.cash[l.lead]-=l.price;team(l.lead).push(p)}
 l.log.unshift([p.name,names[l.lead]||'Unsold',l.lead===null?0:l.price]);l.lots.shift();l.price=0;l.lead=null;show(page)
}
function career(){
 let p=s.pro
 if(!p){
 main.innerHTML+='<section><p>Create a custom opener for career matches. Choose your franchise in Team Management.</p><div class="grid"><label>Name<input id="pro" maxlength="24" value="Harshith"></label><label>Jersey<input id="jersey" type="number" min="1" max="99" value="18"></label>'+opt('Batting','style',['Right handed','Left handed'])+opt('Role','role',['Batter','All-rounder','Keeper'])+'</div>'+btn('Sign for '+names[s.me],'createPro()','cta')+'</section>';return
 }
 let a=s.stats[999]
 main.innerHTML+='<section><small>'+names[p.team]+' · #'+p.no+' · '+(p.retired?'Retired':p.xp>=100?'Captain':'Opener')+'</small><h2>'+p.name+'</h2><p>'+p.xp+' XP · Bat '+p.bat+' · '+p.role+' · '+(a?.games||0)+' games · '+(a?.r||0)+' runs · High '+(a?.high||0)+'</p>'+(p.retired?'Career complete':btn('Play career match','careerMatch()','cta')+btn('Train +2 bat · 10 XP','s.pro.xp-=10;s.pro.bat+=2;show(page)','',p.xp<10||p.bat>=98)+select('Transfer',names,p.team,'s.pro.team=n;show(page)')+btn('Retire',"if(confirm('End this career?')){s.pro.retired=true;show(page)}"))+'</section>'
}
function createPro(){
 let name=$('#pro').value.trim(),no=+$('#jersey').value
 if(!/^[\p{L}\p{M} .'-]{1,24}$/u.test(name)||no<1||no>99||!Number.isInteger(no))return alert('Enter a name and jersey 1–99.')
 s.pro={...player(0,1),name,no,id:999,team:s.me,xp:0,bat:60,role:['Batter','All-rounder','Keeper'][s.role||0]};show(page)
}
function careerMatch(){
 let old=s.m;start('Career',s.pro.team,(s.pro.team+1+rand(9))%10,s.length,s.pro.team)
 if(s.m!==old){let a=s.m.squads[0],k=a.slice(0,11).findIndex(p=>p.role==='Batter');a.splice(k<0?1:k,1);a.unshift(structuredClone(s.pro));save()}
}
function club(id){
 if(['Fixtures','Points Table','Tournament'].includes(id))return leaguePage(id)
 if(['Player Selection','Team Management'].includes(id))return lineup()
 if(id==='Mega Auction')return auction()
 if(id==='Career')return career()
 if(id==='Settings'){
 main.innerHTML+='<div class="grid">'+opt('Graphics','quality',['Low','Medium','High','Ultra'])+opt('Commentary','lang',['English','हिन्दी','తెలుగు'])+opt('Device speech','voice',['Off','On'])+'<label>Volume<input type="range" value="'+s.volume+'" onchange="s.volume=+this.value;save()"></label></div><p>Voice availability depends on your browser. Saves use local storage.</p>';return
 }
 let h=s.history,w=h.filter(x=>x.me===x.win).length,r=h.reduce((a,x)=>a+x.runs,0),wk=h.reduce((a,x)=>a+x.w,0),cups=s.cups.filter(x=>x.winner===x.me).length
 main.innerHTML+='<section><small>Local profile · '+(s.pro?.name||'Guest')+' / '+names[s.me]+'</small><h3>'+h.length+' matches · '+w+' wins · '+(h.length-w)+' losses · '+Math.round(w*100/(h.length||1))+'%</h3>'+r+' runs · '+wk+' wickets · '+cups+' titles · High '+Math.max(0,...h.map(x=>x.runs))+'</section>'
 if(id==='History')main.innerHTML+=table('Format|Result|Scores',h.map(x=>[x.label,x.me===x.win?'Won':'Lost',x.score]))+table('Season|Champion',s.cups.map((x,j)=>[s.cups.length-j,names[x.winner]]))
 if(id==='Statistics')main.innerHTML+=awards(s.stats)+table('Player|Games|Runs|Balls|Wickets',Object.values(s.stats).map(x=>[x.name,x.games,x.r,x.b,x.w]))
 if(id==='Leaderboard')main.innerHTML+=table('Local team|Wins',names.map((n,j)=>[n,h.filter(x=>x.win===j).length]).sort((a,b)=>b[1]-a[1]))
 if(id==='Achievements')main.innerHTML+=[['First win',w],['Century club',r>=100],['Five wickets',wk>=5],['Season champion',cups]].map(([x,y])=>'<article>'+x+' · '+(y?'Unlocked':'Locked')+'</article>').join('')
}
