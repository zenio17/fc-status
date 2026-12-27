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
async function update(previous,readData,checkMedia=true) {
 const get=async path=>{
  try{return await readData(path)}catch{if(checkMedia) console.warn('::warning::Cup: unavailable '+path.split(/[/?]/)[0]);return null}
 };
 const tournaments=new Map(previous.tournaments.map(t=>[t.id,t]));
 const matches=new Map(previous.matches.map(m=>[m.id,m]));
 const ids=await discover(get,previous.tournaments,checkMedia);
 for(const id of ids) {
  const calendar=await get('matchescarousel/'+id);
  if(!calendar) continue;
  const list=collect(calendar,id,tournaments.has(id));
  if (!list.length) continue;
  tournaments.set(id,{id});
  for (const g of list) {
   const old=matches.get(g.id);
   if(old?.score && !g.score) continue;
   matches.set(g.id,g);
  }
 }
 if(checkMedia) console.log('New Year Cup: candidates',ids.length,'confirmed',tournaments.size,'matches',matches.size);
 return {tournaments:[...tournaments.values()],matches:[...matches.values()].sort((a,b)=>
  ((a.date||'9999')+(a.time||'99')+a.id).localeCompare((b.date||'9999')+(b.time||'99')+b.id))};
}
return {update,collect,cupTitle,ours};
})();
if(typeof module!=='undefined') module.exports=winterData;
