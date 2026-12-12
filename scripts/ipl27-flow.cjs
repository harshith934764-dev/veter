// Exercise game state independently of the GPU and browser layout.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
let snapshot
function boot(width){
 const elements={}
 const sandbox={innerWidth:width,structuredClone,alert:m=>{throw Error(m)},confirm:()=>true,assert,console,clearTimeout,cancelAnimationFrame(){},stopScene(){},stadium(){return ()=>{}},document:{querySelector(k){return elements[k]??={value:k==='#pro'?'Amit':18}},body:{classList:{toggle(){},remove(){}}}},localStorage:{setItem(k,v){snapshot=v},getItem(){return snapshot||null}}}
 vm.createContext(sandbox)
 for(let file of ['rules','game','club'])vm.runInContext(fs.readFileSync('ipl27/'+file+'.js','utf8'),sandbox)
 return code=>vm.runInContext(code,sandbox)
}
boot(1280)(`
for(let id of modes){show(id);assert(main.innerHTML.length>20)}
start('Quick Match');toss(true);commit({runs:4},'Good');show('Live')
`)
boot(390)(`
assert.equal(s.m.i.r,4);show('Live')
start('Super Over');toss(true)
for(let n=0;n<12;n++)commit({runs:1},'',true)
assert(!s.m.finished);assert.equal(s.m.i.team,s.opp)
assert.equal(s.m.done.length,2)
commit({out:'Caught'},'',true);assert.equal(s.m.done.length,2);commit({out:'Bowled'},'',true);commit({runs:1},'',true)
assert.equal(s.m.win,s.me)
show('Live');show('Player Selection')
for(let j=0;j<10;j++){choose(j);best();assert(valid(xi(j)))}
s.double=1;s.length=20;season()
while(s.league.champ===undefined)simSeason()
assert.equal(s.league.n,94);assert(s.league.table.every(x=>x.p===18))
show('Fixtures');show('Points Table')
openAuction();bid(true);while(s.auction.lots.length)bid(false)
assert(s.auction.cash.every(x=>x>=0));show('Career');createPro();careerMatch()
assert.equal(s.m.squads[0][0].id,999)
toss(true);while(!s.m.finished)simulate()
for(let id of modes)show(id)
console.log('Game state checks passed')
`)
