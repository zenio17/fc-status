'use strict';
// A single match-day watcher. Never change results, ballots or predictions.
const minute=60000, channel=77177846;
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const kickoff=g=>Date.parse(g.date+'T'+g.time+':00+03:00');
function key(s){
 const k=s.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]/g,'');
 return ({химикну:'химик',фкрускон:'рускон',ведуганижняяведуга:'ведуга'})[k]||k;
}
function findStream(g,items) {
 const found=items.filter(v=>{
  if(v.author?.id!==channel || !/^[0-9a-f]{32}$/.test(v.id) || v.is_hidden || v.is_deleted ||
     !v.is_livestream || !v.is_on_air || !v.publication_ts?.startsWith(g.date))return false;
  const [pair,...details]=v.title.split(/\.\s+/);
  const teams=pair.split(/\s*[×хxХX—–-]\s+|\s*×\s*/).map(key).sort();
  return details.some(s=>key(s)===key(g.title)) && teams.length===2 &&
   teams.join('|')===[key(g.home),key(g.away)].sort().join('|');
 });
 return found.length===1 ? found[0].id : null;
}
function candidates(calendar,existing,now) {
 return Object.values(calendar).filter(g=>{
  const team=['Статус','Статус-2'][g.team],delta=kickoff(g)-now;
  return !!team && [g.home,g.away].includes(team) && !g.score && /^[a-f0-9]{24}$/.test(g.id) &&
   delta<=205*minute && delta>=-130*minute && existing[g.id]?.date!==g.date;
 }).sort((a,b)=>kickoff(a)-kickoff(b));
}
async function request(url,opts={}) {
 const r=await fetch(url,{...opts,signal:AbortSignal.timeout(15000),redirect:'error'});
 if(!r.ok)throw Error(new URL(url).hostname+' HTTP '+r.status);
 return r.json();
}
async function file(name,body) {
 const r=await request('https://api.github.com/repos/zenio17/fc-status/contents/feeds/'+name,{
  headers:{Authorization:'Bearer '+process.env.GH_TOKEN,'Content-Type':'application/json'},
  ...(body?{method:'PUT',body:JSON.stringify(body)}:{})
 });
 if(!body)return {sha:r.sha,data:JSON.parse(Buffer.from(r.content,'base64').toString('utf8'))};
}
async function watch() {
 if(!process.env.GH_TOKEN || process.env.GITHUB_REPOSITORY!=='zenio17/fc-status' || process.env.GITHUB_REF!=='refs/heads/main')throw Error('Requires the main branch workflow');
 if(process.env.GITHUB_EVENT_NAME==='push'||process.env.GITHUB_EVENT_NAME==='workflow_dispatch'){
  try{
   const page=await request('https://rutube.ru/api/video/person/'+channel+'/?page=1');
   const [calendar,current]=await Promise.all([file('calendar.json'),file('video/broadcasts.json')]);
   const live=Object.values(calendar.data).filter(g=>[0,1].includes(g.team)&&[g.home,g.away].includes(['Статус','Статус-2'][g.team])&&findStream(g,page.results));
   console.log('Official LFL feed:',page.results.length,'videos. Matched live fixtures:',live.length,'verified existing links:',live.filter(g=>current.data[g.id]?.video===findStream(g,page.results)).length);
  }catch(e){console.warn('::warning::Broadcast preflight: '+e.message)}
 }
 const start=Date.now(),path='video/broadcasts.json';
 let lastOK=start;
 while(Date.now()-start<330*minute){
  try{
   const [calendar,current]=await Promise.all([file('calendar.json'),file(path)]);
   const now=Date.now(),pending=candidates(calendar.data,current.data,now);
   if(!pending.length){console.log('No unlinked matches in the broadcast window');return}
   const delay=kickoff(pending[0])-now-12*minute;
   if(delay>0){
    console.log('Waiting for '+pending[0].home+' — '+pending[0].away+' at '+pending[0].time+' MSK');
    await sleep(Math.min(delay,10*minute));lastOK=Date.now();continue;
   }
   const page=await request('https://rutube.ru/api/video/person/'+channel+'/?page=1');
   if(!Array.isArray(page.results))throw Error('Invalid RUTUBE response');
   const additions=[];
   for(const g of pending){
    if(kickoff(g)-now>12*minute)continue;
    const video=findStream(g,page.results);
    if(!video)continue;
    current.data[g.id]={video,date:g.date,home:g.home,away:g.away};
    additions.push(g.id);
   }
   if(additions.length){
    await file(path,{sha:current.sha,branch:'main',message:'Link verified LFL match broadcast',
     content:Buffer.from(JSON.stringify(current.data,null,2)+'\n').toString('base64')});
    console.log('Published broadcasts for '+additions.join(', '));
    if(pending.length===additions.length)return;
   }
   lastOK=Date.now();
  }catch(e){
   console.warn('Broadcast check: '+e.message);
   if(Date.now()-lastOK>6*minute)throw e;
  }
  await sleep(45*1000);
 }
}
module.exports={findStream,candidates};
if(require.main===module)watch().catch(e=>{console.error(e.message);process.exitCode=1});
