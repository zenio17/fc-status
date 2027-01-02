// Shared by the automatic update and the open cup panel.
const winterData = (() => {
'use strict';
const federation = '6246dd6b1fdbc63aa35507ca';
const validId = id => /^[0-9a-f]{24}$/.test(id);
const name = value => typeof value === 'string' ? value.trim().replace(/\s+/g,' ').slice(0,100) : '';
const kinds = ['unscheduled','upcoming','live','recent'];
const cupDate = d => /^2027-01-0[345]$/.test(d);
const dateOf = m => /^\d{2}-\d{2}-\d{2}$/.test(m.date) ? '20'+m.date : name(m.date);
const ours = n => /^статус(?:\s*\(воронеж\))?$/i.test(n);
function cupTitle(label) {
 const s = name(label).toLowerCase();
 return /новогод|new year|новый год/.test(s) && !/gellert|геллер|гелерт|6\s*[xх×]\s*6|мини-футбол/.test(s)
   && !/20(?!27)\d\d/.test(s);
}
async function discover(get, previous, checkMedia) {
 const ids = new Set(previous.map(t=>t.id).filter(validId));
 function add(t) {
  if(validId(t?._id) && (!t.federationId || t.federationId===federation) && cupTitle(t.name)) ids.add(t._id);
 }
 const config = await get('appconfig?region_code=region36&fed_alias=lfl36');
 const nav = config?.data?.app?.nav;
 if (config?.data?.federation?._id===federation && Array.isArray(nav)) {
  for (const item of nav) if (item.type==='tournament') add(item);
  if(checkMedia) console.log('LFL navigation:',nav.length,'entries');
 }
 if (!ids.size && checkMedia) {
  const media = await get('mediablock/'+federation);
  for(const block of media || []) for(const post of block.data || [])
   for(const tag of post.tags || []) if(tag.type==='tournaments') add(tag.tournaments);
  if (!Array.isArray(nav) && !Array.isArray(media)) throw Error('LFL catalog unavailable');
 }
 return [...ids].slice(0,6);
}
function collect(calendar,id,known) {
 if (!kinds.every(k=>Array.isArray(calendar?.[k]))) throw Error('Incomplete calendar');
 const rows = kinds.flatMap(kind=>calendar[kind].map(m=>({kind,m})));
 const games = [];
 let confirmed = known;
 for (const {kind,m} of rows) {
  if(!validId(m?._id) || m.tournament?._id!==id || !cupTitle(m.tournament.name)) continue;
  const home=name(m.home?.name), away=name(m.away?.name), date=dateOf(m);
  if(!home || !away || home===away || (date && !cupDate(date))) continue;
  const time=date && /^([01]\d|2[0-3]):[0-5]\d$/.test(m.time) ? m.time : '';
  const full=m.score?.full;
  const score=kind==='recent' && m.live===false && full && [full.home,full.away].every(x=>Number.isInteger(x)&&x>=0&&x<100)
   ? [full.home,full.away] : null;
  if ((date || /2027/.test(m.tournament.name)) && [home,away].some(ours)
      && [home,away].some(n=>/^(вымпел|турбострой)(?:\s|$)/i.test(n))) confirmed=true;
  games.push({id:m._id,tournament:id,home,away,date,time,round:name(m.matchday),venue:name(m.location?.name),score});
 }
 // The other New Year competition uses the same dates. Require the actual draw.
 return confirmed ? games : [];
}
// The four groups from the 23 December LFL draw, in draw order.
const groups={
 A:['Перфоград','Адамас-Белогорье','Гелиодор-Боруссия'],
 B:['Стройгарант','Стахановец','Электросила'],
 C:['Статус','Вымпел','Турбострой'],
 D:['Квант-Колодезный','ВЭПИ','Техно-Сонково']
};
function teamKey(n) {
 const key=name(n).toLowerCase().replace(/ё/g,'е').replace(/\s*\([^)]*\)\s*$/,'')
  .replace(/^фк\s+/,'').replace(/[^а-яa-z0-9]/g,'');
 return ({вэпистарыйоскол:'вэпи',квант:'квантколодезный'})[key] || key;
}
const members=new Map(Object.values(groups).flat().map(n=>[teamKey(n),n]));
const identify=n=>members.get(teamKey(n));
const playoff=/финал|плей|стыков|мест[оа]|полуфин|золотой|серебряный|бронзовый|1\s*\/\s*[248]|play.?off|final|пенальти|выбыван/i;
const totals=(rows,field)=>rows.reduce((n,r)=>n+r[field],0);
function officialGroups(stages,id) {
 const result={};
 if(!Array.isArray(stages)) return result;
 for(const stage of stages) {
  if(stage?.tournamentId!==id || stage.isDeleted || playoff.test(stage.title) ||
     (stage.federationId && stage.federationId!==federation) ||
     !Array.isArray(stage.standings) || stage.standings.length!==3 || stage.standings.some(r=>!r)) continue;
  const rows=stage.standings.map(({team,pld,w,d,l,gs,gc,pts})=>
   ({name:identify(team?.name),pld,w,d,l,gs,gc,pts}));
  const letter=Object.keys(groups).find(k=>groups[k].every(n=>rows.some(r=>r.name===n)));
  if(!letter || rows.some(r=>![r.pld,r.w,r.d,r.l,r.gs,r.gc].every(n=>Number.isInteger(n)&&n>=0) ||
     !Number.isInteger(r.pts) || r.pld!==r.w+r.d+r.l) ||
     totals(rows,'gs')!==totals(rows,'gc') || totals(rows,'w')!==totals(rows,'l') ||
     totals(rows,'d')%2 || !totals(rows,'pld')) continue;
  result[letter]=rows;
 }
 return result;
}
function table(data,letter) {
 const rows=groups[letter].map(name=>({name,pld:0,w:0,d:0,l:0,gs:0,gc:0,pts:0}));
 const seen=new Set();
 for(const g of data.matches) {
  if(!Array.isArray(g.score) || g.score.length!==2 || !g.score.every(n=>Number.isInteger(n)&&n>=0)
     || playoff.test(g.round) || (g.date&&!cupDate(g.date))) continue;
  const a=rows.find(r=>r.name===identify(g.home)), b=rows.find(r=>r.name===identify(g.away));
  if(!a || !b || a===b) continue;
  const pair=[a.name,b.name].sort().join('/');
  if(seen.has(pair)) continue;
  seen.add(pair);
  const [x,y]=g.score;
  for(const [r,scored,allowed] of [[a,x,y],[b,y,x]]) {
   r.pld++; r.gs+=scored; r.gc+=allowed;
   if(scored===allowed){r.d++;r.pts++}
   else if(scored>allowed){r.w++;r.pts+=3}
   else r.l++;
  }
 }
 const official=data.tournaments.map(t=>t.groups?.[letter]).filter(Boolean)
  .sort((a,b)=>totals(b,'pld')-totals(a,'pld'))[0];
 // A corrected score can change goals without changing the number of games.
 const aligned=official && official.every(r=>{
  const team=rows.find(t=>t.name===r.name);
  return team && ['pld','w','d','l','gs','gc'].every(k=>r[k]===team[k]);
 });
 if(official && (totals(official,'pld')>totals(rows,'pld') || aligned)) return {rows:official,source:'РФС'};
 if(!seen.size) return {rows,source:'Жеребьёвка'};
 rows.sort((a,b)=>b.pts-a.pts || (b.gs-b.gc)-(a.gs-a.gc) || b.gs-a.gs);
 return {rows,source:'Предварительно'};
}
async function update(previous,readData,checkMedia=true) {
 const get=async path=>{
  try{return await readData(path)}catch{if(checkMedia) console.warn('::warning::Cup: unavailable '+path.split(/[/?]/)[0]);return null}
 };
 const tournaments=new Map(previous.tournaments.map(t=>[t.id,t]));
 const matches=new Map(previous.matches.map(m=>[m.id,m]));
 const ids=await discover(get,previous.tournaments,checkMedia);
 for(const id of ids) {
  const [calendar,stages]=await Promise.all([get('matchescarousel/'+id),get('standings/'+id)]);
  const list=calendar && kinds.every(k=>Array.isArray(calendar[k])) ? collect(calendar,id,tournaments.has(id)) : [];
  const received=officialGroups(stages,id);
  if (!list.length && !tournaments.has(id)) continue;
  const cached=tournaments.get(id)?.groups || {};
  const next={...cached};
  for (const g of list) {
   // Replace a group fixture only when RFU supplies its own usable match.
   const pair=m=>[identify(m.home),identify(m.away)].sort().join('/');
   const seed=[...matches.values()].find(m=>m.id.startsWith('letsgo-')&&pair(m)===pair(g)&&!playoff.test(g.round));
   if(seed){
    if(!g.score&&(!g.date||!g.time))continue;
    matches.delete(seed.id);
   }
   const old=matches.get(g.id);
   if(old?.score && !g.score) continue;
   matches.set(g.id,g);
  }
  for(const [letter,rows] of Object.entries(received)) {
   if(!cached[letter] || totals(rows,'pld')>=totals(cached[letter],'pld')) next[letter]=rows;
  }
  tournaments.set(id,Object.keys(next).length ? {id,groups:next} : {id});
 }
 if(checkMedia) console.log('New Year Cup: candidates',ids.length,'confirmed',tournaments.size,'matches',matches.size);
 return {...previous,tournaments:[...tournaments.values()],matches:[...matches.values()].sort((a,b)=>
  ((a.date||'9999')+(a.time||'99')+a.id).localeCompare((b.date||'9999')+(b.time||'99')+b.id))};
}
return {update,collect,cupTitle,ours,table,groups,identify,playoff};
})();
if(typeof module!=='undefined') module.exports=winterData;
