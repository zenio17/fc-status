(()=>{
const $=s=>document.querySelector(s);
const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const root='https://vmf.rfs.ru/region36/lfl36/';
const key=i=>'fc-winter-26-v1-'+i;
const data=snapshot.map((t,i)=>{
 try{const c=JSON.parse(localStorage.getItem(key(i)));if(c?.id===t.id&&c.updated>t.updated&&c.updated<=Date.now())return c}catch{}
 return t;
});
const date=g=>g.date?g.date.split('-').reverse().join('.')+' · '+escape(g.time||'Время уточняется'):'Дата уточняется';
const stamp=t=>new Date(t.updated).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',dateStyle:'short',timeStyle:'short'});
const pair=g=>escape(g.home)+' — '+escape(g.away);
const next=t=>t.games.filter(g=>!g.score);
const upcoming=t=>next(t).find(g=>g.live||!g.date||Date.parse(g.date+'T'+(g.time||'23:59')+':00+03:00')+2*3600000>Date.now());
const results=t=>t.games.filter(g=>g.score).reverse();
const fixture=g=>g?'<div class="fixture"><small>'+escape(g.round)+' · '+date(g)+'</small><strong>'+pair(g)+'</strong><span>'+escape(g.venue)+'</span></div>':'Матчей в календаре больше нет';
const cols=[...document.querySelectorAll('.teamcal')];
const original=cols.map(c=>[...c.querySelectorAll(':scope > details.game')]);
function calendar(t,i){
 const c=cols[i], games=next(t);
 const nearest=upcoming(t);
 if(c.dataset.updated===String(t.updated))return;
 c.dataset.updated=t.updated;
 const saved=original[i];
 const opened=c.querySelector('.rounds')?.open;
 const arch=c.querySelector(':scope > details:last-child');
 const fragment=document.createElement('div');
 fragment.innerHTML='<h2>'+t.team+'</h2><a href="../table/index.html'+(i?'?team=2':'')+'">'+escape(t.title)+' · Таблица →</a><h3>'+(nearest?.live?'Матч идёт':'Ближайший матч')+'</h3>'+fixture(nearest)+
 '<details class="rounds" '+(opened?'open':'')+'><summary>Календарь 2026/27 · осталось '+games.length+'</summary>'+games.map(fixture).join('')+'</details><h3>Результаты зимнего чемпионата</h3>';
 for(const g of results(t)){
  const el=saved.find(e=>e.querySelector('summary div').textContent.trim()===g.home+' — '+g.away)||document.createElement('details');
  el.className='game';
  if(!el.querySelector('summary'))el.innerHTML='<summary></summary><p>'+escape(g.venue)+'</p>';
  el.querySelector('summary').innerHTML='<small>'+date(g)+' · '+escape(g.round)+'</small><div>'+pair(g)+'</div><b>'+g.score.join(' : ')+'</b>';
  if(!el.querySelector('a[href*="/match/"]'))el.insertAdjacentHTML('beforeend','<a href="'+root+'match/'+g.id+'">Протокол ЛФЛ ↗</a>');
  el.dataset.matchId=g.id;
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
 const t=data[i];
 if($('#standings'))table(t);
 if(cols.length){
  data.forEach(calendar);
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
 $('#sync-time').textContent='ЛФЛ Воронеж · Данные на '+stamp(cols.length?data.reduce((a,b)=>a.updated<b.updated?a:b):t)+' МСК';
}
window.renderLeague=render;
function matchWindow(t){
 return !!$('#centre')&&t.games.some(g=>{
  if(g.score)return false;
  const elapsed=Date.now()-Date.parse(g.date+'T'+g.time+':00+03:00');
  return g.live||(elapsed>=-300000&&elapsed<=7200000);
 });
}
let fetching=false;
async function refresh(){
 if(document.hidden||fetching)return;
 fetching=true;
 await Promise.all(data.map(async(t,i)=>{
  const age=Date.now()-t.updated;
  if(age<(matchWindow(t)?55000:900000)&&!t.games.some(g=>g.live&&!g.inPlay))return;
  try{
   const fresh=await leagueSource.load(i,async url=>{
    const r=await fetch(url,{signal:AbortSignal.timeout(15000),cache:'no-store'});
    if(!r.ok)throw Error(r.status);
    return r.json();
   });
   data[i]=fresh;
   try{localStorage.setItem(key(i),JSON.stringify(fresh))}catch{}
  }catch{ /* Keep the last complete snapshot. */ }
 }));
 fetching=false;
 render();
}
setInterval(refresh,15*60000);
if($('#centre'))setInterval(()=>{if(data.some(matchWindow))refresh()},60000);
document.addEventListener('visibilitychange',refresh);
setTimeout(refresh,0);
})();

