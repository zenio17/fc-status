(() => {
 const cup = document.getElementById('new-year-cup');
 const details = cup.querySelector('details');
 const wait = cup.querySelector('.winter-wait');
 const waitingText = wait.textContent;
 const [day,group,team]=cup.querySelectorAll('select');
 const canonical=n=>winterData.identify(n)||n;
 const sides=g=>[canonical(g.home),canonical(g.away)];
 const pool=g=>Object.keys(winterData.groups)
  .find(k=>sides(g).every(n=>winterData.groups[k].includes(n)));
 let games=[];
 function filter(){
  const visible=games.filter(g=>(!day.value||day.value===g.date)&&
   (!group.value||group.value===pool(g))&&(!team.value||sides(g).includes(team.value)));
  cup.querySelector('#winter-status').replaceChildren(...visible.map(row));
  cup.querySelector('#winter-count').textContent=visible.length?'Матчи · '+visible.length+' из '+games.length:'Нет матчей по выбранным условиям';
 }
 for(const select of [day,group,team]) select.onchange=filter;
 cup.querySelector('.winter-filters button').onclick=()=>{
  for(const select of [day,group,team]) select.value='';
  filter();
 };
 function options(select,values,label){
  const value=select.value;
  select.length=1;
  for(const v of new Set(values.filter(Boolean)))select.add(new Option(label(v),v,false,v===value));
 }
 const {ours}=winterData;
 let pending = false, previous = '';
 function element(tag, value) {
  const el = document.createElement(tag);
  el.textContent = value;
  return el;
 }
 const source='https://letsgosports.app/leagues/lfl36/lgbffb3e79d0d4';
 const local=g=>g.source===source&&/^letsgo-\d{8}-\d{4}$/.test(g.id);
 function row(g) {
  const a = document.createElement('a');
  a.className = 'winter-fixture'; if(sides(g).some(n=>ours(n)||n==='Статус-2')) a.classList.add('winter-highlight');
  a.href = local(g)?source:'https://vmf.rfs.ru/region36/lfl36/match/' + g.id;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  const day = g.date ? Number(g.date.slice(-2)) + ' января' : 'Дата уточняется';
  const date = element('span', [day,g.time&&g.time+' МСК'].filter(Boolean).join(' · '));
  const note = [g.round, g.venue].filter(Boolean).join(' · ');
  if(note) date.append(element('small', note));
  const home = element('span',g.home), away = element('span',g.away);
  if(ours(g.home)) home.className='winter-team';
  if(ours(g.away)) away.className='winter-team';
  const score = element('strong',g.score ? g.score.join(':') : '—');
  const label = g.score ? 'Счёт '+g.score.join(':') : 'Результата пока нет';
  a.setAttribute('aria-label',[g.home,g.away,day,g.time,note,label,local(g)?'Открыть расписание LetsGo Sports':'Открыть матч на сайте РФС'].filter(Boolean).join('. '));
  a.append(date,home,score,away,element('span','↗'));
  return a;
 }
 const tables=Object.keys(winterData.groups).map(letter=>{
  const heading=document.getElementById('winter-'+letter);
  const body=heading.nextElementSibling.tBodies[0];
  const rows=new Map(winterData.groups[letter].map((n,i)=>[n,body.rows[i]]));
  return {letter,heading,body,rows};
 });
 function renderTables(data) {
  let provisional=false;
  for(const {letter,heading,body,rows} of tables) {
   const group=winterData.table(data,letter);
   const badge=heading.querySelector('span');
   badge.textContent=group.source;
   if(group.source==='Предварительно') provisional=true;
   group.rows.forEach((stats,i)=>{
    const tr=rows.get(stats.name);
    const values=[stats.pld,stats.w,stats.d,stats.l,stats.gs+':'+stats.gc,stats.pts];
    values.forEach((value,k)=>{
     tr.cells[k+1].textContent=group.source==='Жеребьёвка' ? '–' : value;
    });
    if(body.rows[i]!==tr) body.insertBefore(tr,body.rows[i]);
   });
  }
  cup.querySelector('#winter-estimate').hidden=!provisional;
 }
 function display(data) {
   const {matches}=data;
   if(!Array.isArray(matches)) throw Error();
   renderTables(data);
   const key = JSON.stringify([matches,data.final,data.verified]);
   if(key===previous || cup.querySelector('.winter-fixture:focus')) return;
   const stages=new Map([
    ['Четвертьфиналы',/четвертьфинал|1\s*\/\s*4|quarter.?final/i],
    ['Полуфиналы',/полуфинал|1\s*\/\s*2|semi.?final/i],
    ['Матч за 3-е место',/бронз|(?:3|третье).*мест/i],
    ['Финал',/^(?:плей-офф\s*[:.·—-]?\s*)?(?:финал|final)$/i]
   ]);
   const bracket=cup.querySelector('#winter-bracket');
   const rounds=new Map([...stages.keys()].map(title=>[title,[]]));
   games=[];
   for(const g of matches){
    if(!local(g)&&!/^[a-f0-9]{24}$/.test(g.id)) continue;
    if(!winterData.playoff.test(g.round)){
     games.push(g);
     continue;
    }
    const title=[...stages].find(([,pattern])=>pattern.test(g.round))?.[0]||g.round;
    if(!rounds.has(title)) rounds.set(title,[]);
    rounds.get(title).push(g);
   }
   bracket.replaceChildren();
   const kickoff=g=>(g.date||'9999')+(g.time||'99');
   for(const [title,fixtures] of rounds){
    if(!fixtures.length) continue;
    fixtures.sort((a,b)=>kickoff(a).localeCompare(kickoff(b)));
    bracket.append(element('h3',title),...fixtures.map(row));
   }
   if(!bracket.childElementCount) bracket.textContent='Уточняется';
   options(day,games.map(g=>g.date),d=>Number(d.slice(-2))+' января');
   options(group,games.map(pool).sort(),k=>'Группа '+k);
   options(team,games.flatMap(sides).sort((a,b)=>a.localeCompare(b,'ru')),n=>n);
   filter();
   cup.querySelector('#winter-date').textContent=data.verified||'Уточняется';
   const final=cup.querySelector('#winter-final');
   final.replaceChildren(...(data.final||[]).map(n=>element('li',n)));
   final.hidden=!final.children.length;
   cup.querySelector('#winter-pending').hidden=!final.hidden;
   const attribution=cup.querySelector('#winter-source');
   attribution.hidden=false;
   wait.hidden=true;
   previous=key;
 }
 let current, checked=0;
 async function read(url) {
  const controller = new AbortController();
  const timeout=setTimeout(()=>controller.abort(),8000);
  try {
   const result=await fetch(url,{cache:'no-cache',signal:controller.signal});
   if(!result.ok) throw Error();
   return await result.json();
  } finally {clearTimeout(timeout)}
 }
 async function refresh() {
  if (pending || document.hidden) return;
  if (current && Date.now()-checked < 60000) {display(current);return}
  pending=true;
  try {
   try {
    const saved=await read('winter-cup.json');
    if(!current || saved.matches.length>=current.matches.length &&
       current.tournaments.every(t=>!t.groups || saved.tournaments.some(s=>s.id===t.id && s.groups)) &&
       current.matches.every(g=>!g.score || saved.matches.some(m=>m.id===g.id && m.score))) current=saved;
    display(current);
   } catch {
    if(!previous) wait.textContent='Не удалось загрузить календарь кубка. Попробуйте открыть блок ещё раз.';
   }
   const data=await winterData.update(current || {matches:[],tournaments:[]},
    path=>read('https://api-mf.rfs.ru/client/'+path),false);
   if(data.matches.length || data.tournaments.some(t=>t.groups)) {
    current=data;
    display(data);
   }
   checked=Date.now();
  } catch {
   // Keep the last confirmed schedule visible.
  } finally {pending=false}
 }
 details.addEventListener('toggle',()=>{if(details.open) refresh()});
 document.addEventListener('visibilitychange',()=>{if(details.open) refresh()});
 setInterval(()=>{if(details.open) refresh()}, 15*60*1000);
 if (details.open) refresh();
})();
