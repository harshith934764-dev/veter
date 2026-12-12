function innings(team,limit,cap=10){
 return {team,limit,cap,r:0,w:0,b:0,x:0,pair:0,free:false,on:0,off:1,over:0,log:[],fall:[],
 bat:Array.from({length:11},()=>({r:0,b:0,six:0,out:''})),bowl:Array.from({length:11},()=>({r:0,b:0,w:0}))}
}
function play(i,{runs=0,extra='',out=''},bowler=0){
 const legal=!extra, striker=i.bat[i.on], arm=i.bowl[bowler], total=runs+Number(!legal)
 if((i.free||extra==='NB')&&out!=='Run out'||extra==='WD'&&!['Run out','Stumped'].includes(out))out=''
 if(extra==='WD')i.x+=total
 else {striker.b++;striker.r+=runs;if(runs===6)striker.six++;if(extra)i.x++}
 if(legal){i.b++;arm.b++}
 i.free=extra==='NB'||(i.free&&!legal)
 i.r+=total;arm.r+=total;i.pair+=total
 if(out){
  striker.out=out;i.w++;if(out!=='Run out')arm.w++
  i.fall.push(i.r+'–'+i.w+' ('+overs(i.b)+')');i.pair=0
  if(i.w<i.cap)i.on=i.w+1
 }
 if((runs%2===1)!==(legal&&i.b%6===0))[i.on,i.off]=[i.off,i.on]
 i.log.push((extra||'')+(runs||(!extra&&!out?'0':''))+(out?'W':''))
 return i.log.at(-1)
}
function overs(b){return Math.floor(b/6)+'.'+b%6}
function ended(i,target=Infinity){return i.b>=i.limit||i.w>=i.cap||i.r>=target}
function result(a,b){return b.r===a.r?null:b.r>a.r?b.team:a.team}
function ledger(table,a,b,winner){
 for(const [i,j] of [[a,b],[b,a]]){
  let t=table[i.team];t.p++;t.win+=Number(winner===i.team)
  t.r+=i.r;t.b+=i.w===i.cap?i.limit:i.b;t.ag+=j.r;t.ab+=j.w===j.cap?j.limit:j.b
  t.nrr=6*(t.r/Math.max(1,t.b)-t.ag/Math.max(1,t.ab))
 }
}
if(typeof module!=='undefined')module.exports={innings,play,overs,ended,result,ledger}
