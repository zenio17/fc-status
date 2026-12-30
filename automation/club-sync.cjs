'use strict';
// Run from the site root locally, or from feeds/ in the publishing workflow.
const fs=require('node:fs'),path=require('node:path');
const publicRoot=path.resolve(process.env.CLUB_PUBLIC_ROOT||'.');
const {load}=require(path.join(publicRoot,'js/league.js'));
const parse=require(path.join(publicRoot,'js/events.js'));
const {findStream}=require('./broadcasts.cjs');
const api='https://api-mf.rfs.ru/client/';
const read=f=>fs.readFileSync(f,'utf8');
const readData=(file,start,initial)=>{
 if(!fs.existsSync(file))return initial;
 const text=read(file).trim();
 if(!text.startsWith(start))throw Error(file);
 return JSON.parse(text.slice(start.length).replace(/;$/,''));
};
function save(f,out){
 if(fs.existsSync(f)&&read(f)===out)return;
 fs.mkdirSync(path.dirname(f),{recursive:true});
 fs.writeFileSync(f+'.next',out);
 fs.renameSync(f+'.next',f);
}
const json=async url=>{
 const result=await fetch(url,{signal:AbortSignal.timeout(15000)});
 if(!result.ok)throw Error('HTTP '+result.status);
 return result.json();
};
const warn=(name,e)=>console.warn('::warning::'+name+': '+e.message.slice(0,100));
const snapshots='js/snapshot.js',events='js/protocols.js',tv='video/broadcasts.json';
async function sync(get=json){
 const teams=readData(snapshots,'const snapshot=');
 const protocols=readData(events,'const winterEvents=',{});
 const broadcasts=JSON.parse(read(tv));
 const before=[teams,protocols,broadcasts].map(value=>JSON.stringify(value));
 const verified=new Set();
 await Promise.all(teams.map(async(old,i)=>{
  try{
   const fresh=await load(i,get,old);
   verified.add(old.id);
   console.log(old.team,'verified',new Date(fresh.updated).toISOString());
   if(JSON.stringify({...fresh,updated:old.updated})!==JSON.stringify(old))teams[i]=fresh;
  }catch(e){warn(old.team,e)}
 }));
 const pending=[];
 for(const t of teams){
  if(!verified.has(t.id))continue;
  for(const g of t.games){
   const elapsed=Date.now()-Date.parse(g.date+'T'+g.time+':00+03:00');
   if(!g.score&&elapsed>=-15*60000&&elapsed<=130*60000)pending.push({...g,title:t.title});
  }
 }
 if(pending.length){
  try{
   const page=await get('https://rutube.ru/api/video/person/77177846/?page=1');
   for(const g of pending){
    const video=findStream(g,page.results);
    if(video)broadcasts[g.id]={video,date:g.date,home:g.home,away:g.away};
   }
  }catch(e){warn('RUTUBE',e)}
 }
 const videos=JSON.parse(read('video/matches.json')).items;
 await Promise.all(teams.map(async t=>{
  if(!verified.has(t.id))return;
  const g=t.games.filter(g=>g.score).at(-1);
  if(!g)return;
  const item=videos.find(v=>v.match===g.id&&v.home===g.home&&v.away===g.away&&v.date===g.date&&/^[a-f0-9]{32}$/.test(v.video));
  if(item)broadcasts[g.id]={video:item.video,date:g.date,home:g.home,away:g.away};
  try{
   const p=await get(api+'matchinfo/'+g.id+'?full=true');
   if(!p.state?.finished||p.matchday?.matchId!==g.id||p.matchday.tournamentId!==t.id||
      p.home.name.trim()!==g.home||p.away.name.trim()!==g.away)throw Error('Protocol not confirmed');
   const list=parse(p,g),score=[0,0];
   if(!list)throw Error('No events');
   for(const e of list)if(e.type==='goal'||e.type==='own')score[e.type==='own'?1-e.side:e.side]++;
   if(score.join(':')!==g.score.join(':'))throw Error('Goals differ from result');
   protocols[g.id]=list;
   console.log(t.team,g.score.join(':'),list.length,'events');
  }catch(e){warn('Protocol '+t.team,e)}
 }));
 if(JSON.stringify(teams)!==before[0])save(snapshots,'const snapshot='+JSON.stringify(teams)+';\n');
 if(JSON.stringify(protocols)!==before[1])save(events,'const winterEvents='+JSON.stringify(protocols)+';\n');
 if(JSON.stringify(broadcasts)!==before[2])save(tv,JSON.stringify(broadcasts,null,2)+'\n');
}
module.exports=sync;
if(require.main===module)sync().catch(err=>{console.error(err.message);process.exitCode=1});
