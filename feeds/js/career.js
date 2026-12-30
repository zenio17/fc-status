function careerData(profile,id){
 if(profile._id!==id||!Array.isArray(profile.career?.teams))return null;
 const stats=row=>['squads','goals','assists'].map(key=>Number.isInteger(row[key])?row[key]:null);
 const teams=profile.career.teams.filter(t=>t.team?.name).map(t=>({
  name:t.team.name.trim(),stats:stats(t),
  cups:(t.tournaments||[]).map(c=>({name:c.tournament?.name?.trim()||'Турнир',date:c.linked||'',stats:stats(c)})).sort((a,b)=>b.date.localeCompare(a.date))
 })).sort((a,b)=>(b.cups[0]?.date||'').localeCompare(a.cups[0]?.date||''));
 return teams.length?{total:stats(profile.career.career||{}),teams}:null;
}
if(typeof module!=='undefined')module.exports=careerData;

const refreshedCareers=new Map();
async function showCareer(panel,id,signal){
 const current=()=>!signal.aborted&&panel.isConnected&&panel.closest('dialog')?.open;
 panel.setAttribute('aria-busy','true');
 panel.textContent='Загружаем статистику РФС…';
 function add(parent,tag,text,cls){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  node.textContent=text??'—';
  parent.append(node);
  return node;
 }
 function draw(data,saved){
  if(!current())return;
  panel.setAttribute('aria-busy','false');
  panel.replaceChildren();
  if(saved)add(panel,'small','Нет связи с РФС. Архивная копия, показатели могли измениться.');
  add(panel,'h3','Карьера по данным РФС');
  if(!data){add(panel,'p','РФС пока не опубликовал статистику по командам.');return}
  const total=add(panel,'div','','career-total');
  ['Матчи','Голы','Передачи'].forEach((label,i)=>{
   const item=add(total,'div','');
   add(item,'b',data.total[i]);add(item,'span',label);
  });
  function row(parent,tag,label,values){
   const el=add(parent,tag,'','career-line');
   add(el,'span',label);
   for(const n of values)add(el,'span',n);
   return el;
  }
  row(panel,'div','Команда',['Игры','Голы','Пасы']).classList.add('career-head');
  for(const team of data.teams){
   const block=add(panel,team.cups.length?'details':'div','','career-team');
   const header=row(block,team.cups.length?'summary':'div',team.name,team.stats);
   const years=[...new Set(team.cups.map(c=>c.date).filter(d=>/^\d{2}-/.test(d)).map(d=>'20'+d.slice(0,2)))].reverse();
   if(team.cups.length){
    const when=years.length>1?years[0]+'–'+years.at(-1):years[0];
    const cup=team.cups[0].name;
    const label=team.cups.length===1?cup:cup+' и ещё '+(team.cups.length-1);
    add(header.firstChild,'small',[when&&!label.includes(when)&&when,label].filter(Boolean).join(' · '));
   }
   for(const cup of team.cups){
    const line=row(block,'div',cup.name,cup.stats);
    if(/^\d{2}-\d{2}-\d{2}$/.test(cup.date))add(line.firstChild,'small','Заявка от '+cup.date.split('-').reverse().join('.'));
   }
  }
 }
 return loadClubCareer(id,data=>draw(data,false),()=>{
  if(!current())return;
  if(clubCareers[id])draw(clubCareers[id],true);
  else{panel.setAttribute('aria-busy','false');panel.textContent='Не удалось получить статистику РФС.'}
 },signal);
}

async function loadClubCareer(id,draw,offline,signal){
 const cached=refreshedCareers.get(id);
 const saved=cached?.data||clubCareers[id];
 if(cached&&Date.now()-cached.time<900000){draw(cached.data);return}
 // The birthday widget retains its own saved-data display.
 if(!signal)draw(saved);
 let data;
 try{
  const res=await fetch('https://api-mf.rfs.ru/client/playerCareer/'+id,{signal:signal?AbortSignal.any([signal,AbortSignal.timeout(8000)]):AbortSignal.timeout(8000),cache:'no-store'});
  if(!res.ok)throw Error();
  data=careerData(await res.json(),id);
  if(!data)throw Error();
 }catch{if(!signal?.aborted)offline?.();return}
 if(signal?.aborted)return;
 refreshedCareers.set(id,{data,time:Date.now()});
 if(signal||JSON.stringify(data)!==JSON.stringify(saved))draw(data);
}
