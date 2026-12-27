(()=>{
 const box=document.getElementById('league-results');
 const select=box.querySelector('select'),grid=box.querySelector('.lr-grid');
 let games=[],manual=false,previous='';
 const round=g=>parseInt(g.round,10);
 function element(tag,text){
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  return node;
 }
 function draw(){
  const tour=Number(select.value);
  const view=games.filter(g=>round(g)===tour);
  const signature=JSON.stringify(view.map(g=>[g.league,g.id,g.home,g.away,g.score,g.date]));
  if(previous===signature)return;
  previous=signature;
  box.querySelector('summary small').textContent=tour+'-й тур · Суперлига и Первая лига';
  const sections=snapshot.map(t=>{
   const section=element('section');
   section.append(element('h2',t.title));
   const matches=view.filter(g=>g.league===t.id);
   if(!matches.length)section.append(element('p','Пока нет результатов этого тура'));
   let day='';
   for(const g of matches){
    if(day!==g.date){
     day=g.date;
     const date=element('time',new Date(day+'T12:00:00Z').toLocaleDateString('ru-RU',{day:'numeric',month:'long',timeZone:'Europe/Moscow'}));
     date.dateTime=day;section.append(date);
    }
    const a=element('a');
    a.href='https://vmf.rfs.ru/region36/lfl36/match/'+g.id;
    a.target='_blank';a.rel='noopener';
    a.setAttribute('aria-label',g.home+' '+g.score.join(':')+' '+g.away+' · Протокол РФС в новой вкладке');
    if([g.home,g.away].includes(t.team))a.className='lr-club';
    a.append(element('span',g.home),element('b',g.score.join(':')),element('span',g.away));
    section.append(a);
   }
   return section;
  });
  grid.replaceChildren(...sections);
 }
 document.addEventListener('league-results',e=>{
  if(!e.detail.length)return;
  games=e.detail.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const rounds=Array.from(new Set(games.map(round))).sort((a,b)=>b-a);
  const selected=manual?Number(select.value):rounds[0];
  if(select.dataset.rounds!==rounds.join()){
   select.dataset.rounds=rounds.join();
   select.replaceChildren(...rounds.map(n=>new Option(n+'-й тур',n)));
  }
  select.disabled=false;
  select.value=String(selected);
  draw();
 });
 select.onchange=()=>{manual=true;draw()};
 function reveal(){
  if(location.hash==='#league-results'){box.open=true;box.scrollIntoView({block:'start'})}
 }
 addEventListener('hashchange',reveal);reveal();
 setTimeout(()=>{if(!games.length)grid.replaceChildren(element('p','Не удалось получить результаты. Попробуйте обновить страницу.'))},16000);
})();
