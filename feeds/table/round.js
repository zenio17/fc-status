(()=>{
 const box=document.getElementById('last-round');
 const day=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',timeZone:'Europe/Moscow'});
 let signature='';
 const number=g=>parseInt(g.round,10);
 function element(tag,text){
  const node=document.createElement(tag);node.textContent=text;return node;
 }
 window.showLatestRound=(team,fixtures,checked=true)=>{
  const games=[...fixtures.values()].filter(g=>g.league===team.id);
  window.showClubPoints?.(team,games);
  const latest=Math.max(0,...games.filter(g=>g.score||g.live).map(number));
  const rows=games.filter(g=>number(g)===latest).sort((a,b)=>
   ((a.date||'9999')+(a.time||'')).localeCompare((b.date||'9999')+(b.time||'')));
  const next=JSON.stringify([team.id,team.title,checked,latest,rows.map(g=>[g.id,g.date,g.time,g.score,g.home,g.away,g.live])]);
  if(signature===next)return;
  signature=next;
  const title=element('h2','Результаты последнего тура');title.id='round-heading';
  box.replaceChildren(title,element('p',team.title+(latest?' · '+latest+'-й тур':'')));
  if(!rows.length){
   box.append(element('p',checked?'Пока нет подтверждённых результатов тура.':'Загружаем матчи…'));
   return;
  }
  let date;
  for(const game of rows){
   if(date!==game.date){
    date=game.date;
    const label=element('time',date?day.format(new Date(date+'T12:00:00Z')):'Дата уточняется');
    if(date)label.dateTime=date;
    box.append(label);
   }
   const a=element('a','');
   a.href='https://vmf.rfs.ru/region36/lfl36/match/'+game.id;
   a.target='_blank';a.rel='noopener noreferrer';
   const mark=game.score?game.score.join(':'):game.live?'Идёт матч':'Нет итога';
   a.setAttribute('aria-description','Протокол РФС в новой вкладке');
   a.classList.toggle('lr-club',[game.home,game.away].includes(team.team));
   const score=element('b',mark);if(!game.score)score.className='pending';
   a.append(element('span',game.home),score,element('span',game.away));
   box.append(a);
  }
  if(rows.length<team.rows.length/2)box.append(element('p','Опубликованы не все пары тура.'));
 };
})();
