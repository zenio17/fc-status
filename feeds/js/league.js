// Shared by the local snapshot generator and browser.
const leagueSource = (() => {
 const ids=['6afd935403721f19b2ba1c05','6afd935c03721f2f95ba1c08'];
 const root='https://api-mf.rfs.ru/client/';
 const names=['Статус','Статус-2'];
 const validDate=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
 const validTime=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
 // The two Voronezh winter divisions use local Moscow time at Metallist.
 // Never infer a timezone for another venue or competition.
 function kickoff(t,g){
  if(!ids.includes(t.id)||!g||g.venue!=='Металлист. Манеж'||!validDate(g.date)||!validTime(g.time)||
     !t.games.some(m=>m.id===g.id&&m.home===g.home&&m.away===g.away&&m.date===g.date&&m.time===g.time&&m.venue===g.venue))return NaN;
  return Date.parse(g.date+'T'+g.time+':00+03:00');
 }
 function validate(t,i,old){
  if(t.id!==ids[i]||t.team!==names[i]||!t.title||!Number.isFinite(t.updated)||
     !Array.isArray(t.rows)||!Array.isArray(t.games)||t.rows.length!==10||new Set(t.rows.map(r=>r.name)).size!==10||
     t.games.length!==18||new Set(t.games.map(g=>g.id)).size!==18||
     t.games.filter(g=>g.score).length!==t.rows.find(r=>r.name===t.team)?.stats[0]||
     t.rows.some(r=>typeof r.name!=='string'||!r.name.trim()||!Array.isArray(r.stats)||r.stats.length!==7||!r.stats.every(Number.isInteger)||
       !Array.isArray(r.form)||!r.form.every(x=>[-1,0,1].includes(x)))||
     t.games.some(g=>!/^[a-f0-9]{24}$/.test(g.id)||!g.home?.trim()||!g.away?.trim()||g.home===g.away||
       ![g.home,g.away].includes(t.team)||(g.date!==''&&!validDate(g.date))||(g.time!==''&&!validTime(g.time))||
       (g.score!==null&&(!validDate(g.date)||g.live||!Array.isArray(g.score)||g.score.length!==2||
         !g.score.every(n=>Number.isInteger(n)&&n>=0&&n<100))))||
     old?.games.some(g=>g.score&&!t.games.some(m=>m.id===g.id&&m.score&&m.home===g.home&&m.away===g.away)))
    throw Error('Неполные или противоречивые данные РФС');
  return t;
 }
 function normalize(i, stages, calendar){
  const stage=stages.find(s=>s.tournamentId===ids[i] && s.standings.some(r=>r.team.name===names[i]));
  if(!stage)throw Error('Нет таблицы дивизиона');
  const rows=stage.standings.map(({team,pld,w,d,l,gs,gc,pts})=>({
   name:team.name,emblem:team.emblem, stats:[pld,w,d,l,gs,gc,pts],form:[]
  }));
  const games=[];
  const seen=new Set();
  for(const kind of ['recent','live','upcoming','unscheduled']){
   for(const m of calendar[kind]){
    if(m.tournament?._id&&m.tournament._id!==ids[i])throw Error('Другой турнир');
    if(kind==='recent'&&m.live!==false)throw Error('Матч не завершён');
    if(seen.has(m._id))continue;
    seen.add(m._id);
    const home=m.home.name.trim(),away=m.away.name.trim();
    const score=kind==='recent'?[m.score.full.home,m.score.full.away]:null;
    if(score){
     if(!score.every(Number.isInteger))throw Error('Нет счёта');
     for(const [n,name] of [home,away].entries()){
      const r=rows.find(r=>r.name===name || r.name.startsWith(name+' ('));
      if(r)r.form.push([m.date,Math.sign(score[n]-score[1-n])]);
     }
    }
    if(![home,away].includes(names[i]))continue;
    if(!/^[a-f0-9]{24}$/.test(m._id))throw Error('Invalid match');
    games.push({id:m._id,home,away,score,round:m.matchday,date:m.date?'20'+m.date:'',time:m.time||'',venue:m.location?.name||'',live:kind==='live'});
    // Keep provisional scores out of the stored results and voting data.
    if(kind==='live'){
     const pair=[m.score?.full?.home,m.score?.full?.away];
     if(pair.every(n=>Number.isInteger(n)&&n>=0))
      Object.defineProperty(games.at(-1),'inPlay',{value:pair});
    }
   }
  }
  for(const row of rows){
   if(!row.stats.every(Number.isInteger))throw Error('Неполная таблица');
   row.form.sort((a,b)=>a[0].localeCompare(b[0]));
   row.form=row.form.slice(-5).map(x=>x[1]);
  }
  games.sort((a,b)=>((a.date||'9999')+a.time).localeCompare((b.date||'9999')+b.time)||parseInt(a.round)-parseInt(b.round));
  return {id:ids[i],title:stage.title,team:names[i],rows,games,updated:Date.now()};
 }
 async function load(i,read,old){
  return validate(normalize(i,...await Promise.all(['standings','matchescarousel'].map(k=>read(root+k+'/'+ids[i])))),i,old);
 }
 return {load,validate,kickoff,validDate};
})();
if(typeof module!=='undefined')module.exports=leagueSource;
