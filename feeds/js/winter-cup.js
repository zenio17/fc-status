(() => {
 const cup = document.getElementById('new-year-cup');
 const details = cup.querySelector('details');
 const wait = cup.querySelector('.winter-wait');
 const waitingText = wait.textContent;
 const more = cup.querySelector('.winter-more');
 const {ours}=winterData;
 let pending = false, previous = '';
 function element(tag, value) {
  const el = document.createElement(tag);
  el.textContent = value;
  return el;
 }
 function row(g) {
  const a = document.createElement('a');
  a.className = 'winter-fixture';
  a.href = 'https://vmf.rfs.ru/region36/lfl36/match/' + g.id;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  const day = g.date ? Number(g.date.slice(-2)) + ' января' : 'Дата уточняется';
  const date = element('span', [day,g.time].filter(Boolean).join(' · '));
  const note = [g.round, g.venue].filter(Boolean).join(' · ');
  if(note) date.append(element('small', note));
  const home = element('span',g.home), away = element('span',g.away);
  if(ours(g.home)) home.className='winter-team';
  if(ours(g.away)) away.className='winter-team';
  const score = element('strong',g.score ? g.score.join(':') : '—');
  const label = g.score ? 'Счёт '+g.score.join(':') : 'Результата пока нет';
  a.setAttribute('aria-label',[g.home,g.away,day,g.time,note,label,'Открыть матч на сайте РФС'].filter(Boolean).join('. '));
  a.append(date,home,score,away,element('span','↗'));
  return a;
 }
 function display({matches}) {
   if(!Array.isArray(matches)) throw Error();
   const key = JSON.stringify(matches);
   if(key===previous || cup.querySelector('.winter-fixture:focus')) return;
   const team = [], others = [];
   for(const g of matches) {
    if(!/^[a-f0-9]{24}$/.test(g.id)) continue;
    (ours(g.home)||ours(g.away) ? team : others).push(row(g));
   }
   if(!team.length) {wait.textContent=waitingText;return}
   cup.querySelector('#winter-status').replaceChildren(...team);
   cup.querySelector('#winter-others').replaceChildren(...others);
   more.hidden=!others.length;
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
       current.matches.every(g=>!g.score || saved.matches.some(m=>m.id===g.id && m.score))) current=saved;
    display(current);
   } catch {
    if(!previous) wait.textContent='Не удалось загрузить календарь кубка. Попробуйте открыть блок ещё раз.';
   }
   const data=await winterData.update(current || {matches:[],tournaments:[]},
    path=>read('https://api-mf.rfs.ru/client/'+path),false);
   if(data.matches.length) {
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
