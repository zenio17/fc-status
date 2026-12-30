(()=>{
const $=s=>document.querySelector(s);
const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const root='https://vmf.rfs.ru/region36/lfl36/';
const key=i=>'fc-winter-26-v1-'+i;
const viewed=Date.now(),failed=new Set();
const data=snapshot.map((t,i)=>{
 try{const c=JSON.parse(localStorage.getItem(key(i)));if(c?.id===t.id&&c.updated>t.updated&&c.updated<=Date.now())return leagueSource.validate(c,i,t)}catch{}
 return t;
});
const date=g=>g.date?g.date.split('-').reverse().join('.')+' · '+escape(g.time||'Время уточняется'):'Дата уточняется';
const stamp=ms=>new Date(ms).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',dateStyle:'short',timeStyle:'short'});
const pair=g=>escape(g.home)+' — '+escape(g.away);
const next=t=>t.games.filter(g=>!g.score);
const upcoming=t=>next(t).find(g=>g.live||!g.date||Date.parse(g.date+'T'+(g.time||'23:59')+':00+03:00')+2*3600000>Date.now());
const results=t=>t.games.filter(g=>g.score).reverse();
const fixture=g=>g?'<div class="fixture"><small>'+escape(g.round)+' · '+date(g)+'</small><strong>'+pair(g)+'</strong><span>'+escape(g.venue)+'</span></div>':'Матчей в календаре больше нет';
const cols=[...document.querySelectorAll('.teamcal')];
const original=cols.map(c=>[...c.querySelectorAll(':scope > details.game')]);
// Official finished matches, including clubs outside our own fixture lists.
// Keep the full standings snapshot and its timestamp untouched.
const calendarUrl=new URL('../calendar.json',document.currentScript.src);
const published=new Map(),direct=new Map();
const rounds=document.getElementById('last-round');
const scheduled=new Map(),loadedLeagues=new Set();
let calendarChecked=false;
function pendingRound(g){
 if(!rounds||!g||!data.some(t=>t.id===g.league)||!/^[a-f0-9]{24}$/.test(g.id)||
    !g.home||!g.away||!parseInt(g.round,10)||g.score!=null||(g.date&&!leagueSource.validDate(g.date)))return;
 if(!scheduled.get(g.id)?.live||g.live)scheduled.set(g.id,g);
}
function accept(map,g){
 if(!g||!data.some(t=>t.id===g.league)||!/^[a-f0-9]{24}$/.test(g.id)||
    !g.home||!g.away||!leagueSource.validDate(g.date)||!parseInt(g.round,10)||
    !Array.isArray(g.score)||g.score.length!==2||!g.score.every(n=>Number.isInteger(n)&&n>=0&&n<100))return;
 map.set(g.id,g);
}
function recent(t,carousel){
 if(rounds){
  for(const [id,g] of scheduled)if(g.league===t.id)scheduled.delete(id);
  for(const kind of ['upcoming','unscheduled','live'])for(const m of carousel[kind]){
   pendingRound({id:m._id,league:t.id,home:m.home?.name?.trim(),away:m.away?.name?.trim(),
    round:m.matchday,date:m.date?'20'+m.date:'',time:m.time,live:kind==='live'});
  }
  loadedLeagues.add(t.id);
 }
 for(const m of carousel.recent||[]){
  if(m.live!==false)continue;
  accept(direct,{id:m._id,league:t.id,home:m.home?.name?.trim(),away:m.away?.name?.trim(),
   date:'20'+m.date,time:m.time,round:m.matchday,score:[m.score?.full?.home,m.score?.full?.away]});
 }
}
function withResults(t){
 let changed=false;
 const games=t.games.map(g=>{
  const result=direct.get(g.id)||published.get(g.id);
  if(g.score||!result||result.league!==t.id||result.home!==g.home||result.away!==g.away)return g;
  changed=true;
  return {...g,live:false,score:result.score,date:result.date,time:result.time,round:result.round};
 });
 if(!changed)return t;
 games.sort((a,b)=>((a.date||'9999')+a.time).localeCompare((b.date||'9999')+b.time));
 return {...t,games};
}
function publishResults(){
 if(cols.length)document.dispatchEvent(new CustomEvent('league-results',{detail:[...new Map([...published,...direct]).values()]}));
}
async function readPublished(){
 if(!cols.length&&!$('#centre')&&!rounds)return;
 try{
  const response=await fetch(calendarUrl,{cache:'no-store',signal:AbortSignal.timeout(9000)});
  if(!response.ok)return;
  for(const g of Object.values(await response.json())){
   accept(published,g);
   if(!loadedLeagues.has(g?.league))pendingRound(g);
  }
  if(published.size||scheduled.size){publishResults();render()}
 }catch{ /* Direct league data and the saved club schedule remain available. */ }
 finally{calendarChecked=true}
}
function calendar(t,i){
 const c=cols[i], games=next(t);
 const nearest=upcoming(t);
 const version=t.updated+'-'+results(t).map(g=>g.id+g.score.join(':')).join(',');
 if(c.dataset.updated===version)return;
 c.dataset.updated=version;
 const saved=original[i];
 const previous=new Map([...c.querySelectorAll(':scope > details.game[data-match-id]')].map(e=>[e.dataset.matchId,e]));
 const opened=c.querySelector('.rounds')?.open;
 const arch=c.querySelector(':scope > details:last-child');
 const fragment=document.createElement('div');
 fragment.innerHTML='<h2>'+t.team+'</h2><a href="../table/index.html'+(i?'?team=2':'')+'">'+escape(t.title)+' · Таблица →</a><h3>'+(nearest?.live?'Матч идёт':'Ближайший матч')+'</h3>'+fixture(nearest)+
 '<details class="rounds" '+(opened?'open':'')+'><summary>Календарь 2026/27 · осталось '+games.length+'</summary>'+games.map(fixture).join('')+'</details><h3>Результаты зимнего чемпионата</h3>';
 for(const g of results(t)){
  const el=previous.get(g.id)||saved.find(e=>e.querySelector('summary div').textContent.trim()===g.home+' — '+g.away)||document.createElement('details');
  el.className='game';
  if(!el.querySelector('summary'))el.innerHTML='<summary></summary><p>'+escape(g.venue)+'</p>';
  el.querySelector('summary').innerHTML='<small>'+date(g)+' · '+escape(g.round)+'</small><div>'+pair(g)+'</div><b>'+g.score.join(' : ')+'</b>';
  if(!el.querySelector('a[href*="/match/"]'))el.insertAdjacentHTML('beforeend','<a href="'+root+'match/'+g.id+'">Протокол ЛФЛ ↗</a>');
  el.dataset.matchId=g.id;
  el.id='match-'+g.id;
  if(!el.querySelector('ul')&&typeof eventPanel==='function'){
   let panel=el.querySelector('.game-events');
   if(!panel){
    panel=document.createElement('section');
    panel.className='game-events';
    panel.setAttribute('aria-label','Статистика и ход матча');
    el.querySelector('summary').after(panel);
    panel.renderEvents=eventPanel(panel,panel);
   }
   const loadEvents=()=>{if(el.open)panel.renderEvents(g,t.updated)};
   el.ontoggle=loadEvents;
   if(location.hash==='#'+el.id)el.open=true;
   loadEvents();
  }
  fragment.append(el);
 }
 c.replaceChildren(...fragment.children,arch);
 if(nearest?.away==='ФК Рускон'&&i)c.querySelector('.fixture').id='status2-ruskon';
}
function table(t){
 const forms=['П','Н','В'];
 $('#standings').innerHTML='<div class="t-head"><h2>'+escape(t.title)+'</h2><span>Зимний чемпионат 2026/27 · 8×8</span></div><div class="t-scroll"><table><thead><tr>'+
 ['№','Команда','И','В','Н','П','МЗ','МП','О','Форма'].map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
 t.rows.map(({name,stats,form},n)=>'<tr class="'+(name===t.team?'ours':'')+'"><td>'+(n+1)+'</td><th scope="row">'+escape(name)+'</th>'+stats.map(v=>'<td>'+(v??'—')+'</td>').join('')+'<td>'+form.map(x=>'<span class="form f'+(x+1)+'">'+forms[x+1]+'</span>').join('')+'</td></tr>').join('')+
 '</tbody></table></div><p>И — игры · В — победы · Н — ничьи · П — поражения · МЗ и МП — забитые и пропущенные мячи · О — очки</p><p>Форма — до пяти последних игр, свежий результат справа.</p><a href="'+root+'tournament/'+t.id+'/table">Официальная таблица на сайте РФС ↗</a>';
}
let selected=0;
function render(i=selected){
 selected=i;
 const t=withResults(data[i]);
 if($('#standings'))table(t);
 if(rounds)window.showLatestRound(t,new Map([...scheduled,...published,...direct]),calendarChecked);
 if(cols.length){
  data.forEach((team,n)=>calendar(withResults(team),n));
  cols[i].parentNode.prepend(cols[i]);
  document.dispatchEvent(new Event('calendar-updated'));
 }
 if($('#match-strip')){
  const g=upcoming(t),r=results(t)[0],q=i?'?team=2':'';
  $('#match-strip').innerHTML='<a href="schedule/index.html'+q+'"><small>'+(g?.live?'Матч идёт':'Ближайший матч')+'</small>'+(g?'<strong>'+pair(g)+'</strong>'+date(g)+' · '+escape(g.venue):'Расписание уточняется')+'</a>'+
  (r?'<a href="schedule/index.html'+q+'"><small>Последний результат</small><strong>'+pair(r)+' &nbsp; '+r.score.join(' : ')+'</strong>'+date(r)+'</a>':'')+
  '<a href="table/index.html'+q+'"><small>'+escape(t.title)+'</small><strong>'+(t.rows.findIndex(row=>row.name===t.team)+1)+' место →</strong>Турнирная таблица</a>';
 }
 window.clubBoard={t,g:upcoming(t),r:results(t)[0]};
 document.dispatchEvent(new CustomEvent('club-board',{detail:window.clubBoard}));
 window.paintClubBoard?.(window.clubBoard);
 window.renderCentre?.(window.clubBoard);
 const saved=cols.length&&data[0].updated!==data[1].updated
  ?data.map(x=>x.title+' '+stamp(x.updated)).join(' · '):stamp(t.updated);
 const stale=cols.length?failed.size:failed.has(i);
 $('#sync-time').textContent=(stale?'РФС не обновился. Сохранённые данные. ':'')+
  (cols.length?'Обе лиги · ':'')+'Последняя успешная синхронизация — '+saved+' МСК · Просмотр — '+stamp(viewed)+' МСК';
}
window.renderLeague=render;
function matchWindow(t){
 return withResults(t).games.some(g=>{
  if(g.score)return false;
  const elapsed=Date.now()-Date.parse(g.date+'T'+g.time+':00+03:00');
  return g.live||(elapsed>=-300000&&elapsed<=7200000);
 });
}
let fetching=false;
async function refresh(){
 if(document.hidden||fetching)return;
 fetching=true;
 const backup=readPublished();
 await Promise.all(data.map(async(t,i)=>{
  const age=Date.now()-t.updated;
  const ready=rounds?loadedLeagues.has(t.id):!cols.length||direct.size>0;
  if(ready&&age<(matchWindow(t)?55000:900000)&&!t.games.some(g=>g.live&&!g.inPlay))return;
  try{
   let carousel;
   const fresh=await leagueSource.load(i,async url=>{
    const r=await fetch(url,{signal:AbortSignal.timeout(15000),cache:'no-store'});
    if(!r.ok)throw Error(r.status);
    const body=await r.json();
    if(url.includes("/matchescarousel/"))carousel=body;
    return body;
   },t);
   data[i]=fresh;
   failed.delete(i);
   recent(fresh,carousel);publishResults();
   try{localStorage.setItem(key(i),JSON.stringify(fresh))}catch{}
  }catch{failed.add(i)}
 }));
 await backup;
 fetching=false;
 render();
}
setInterval(refresh,15*60000);
if($('#centre')||cols.length)setInterval(()=>{if(data.some(matchWindow))refresh()},60000);
document.addEventListener('visibilitychange',refresh);
window.addEventListener('online',refresh);
setTimeout(refresh,0);
})();

