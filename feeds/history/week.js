(()=>{
 // Each key refers to a photograph in that team's season; the score and protocol come from the records.
 const moments=[
  ['2022-09-09','855_5','Победа над «Ватаном» с разницей в один мяч'],
  ['2023-03-26','2516_4','После финального свистка команда у трибуны'],
  ['2023-08-30','3982_2','Заключительная встреча летнего чемпионата'],
  ['2024-02-10','5166_7','Матч с «Темпом» в зимней Суперлиге'],
  ['2024-03-02','5240_1','Четыре гола в ворота «Воронеж-оил»'],
  ['2024-09-24','6298_7','Шесть безответных мячей в последнем туре'],
  ['2024-11-23','6845_0','Первая победа молодёжки в зимнем чемпионате'],
  ['2025-01-19','7194_9','Одиннадцать голов за один матч'],
  ['2025-04-12','76170','«Статус-2» обеспечил себе золото Второй лиги'],
  ['2025-06-26','7899_0','«Статус-2» отыгрался с 2:4'],
  ['2025-08-25','8206_0','Первое дерби двух составов в Высшей лиге'],
  ['2025-11-15','8368_0','Волевая победа молодёжки на старте сезона'],
  ['2025-11-30','8466_0','Победа над «Спутником»'],
  ['2026-01-11','8744_0','Девять мячей в игре с «Авангардом»'],
  ['2026-04-11','91110','Шесть мячей «Статуса-2» в заключительном туре'],
  ['2026-06-01','9263_5','Начали летний чемпионат с сухой победы']
 ];
 const today=new Date(new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date())+'T00:00:00Z');
 const day=86400000,monday=+today-((today.getUTCDay()+6)%7)*day;
 const week=Array.from({length:7},(_,i)=>new Date(monday+i*day).toISOString().slice(5,10));
 document.querySelectorAll('[data-history]').forEach((panel,i)=>{
  const candidates=[];
  for(const [date,id,label] of moments){
   const image=panel.querySelector('.shots img[src$="/'+id+'.jpg"]');
   const game=recordGames.find(g=>g.date===date&&g.i===i&&!g.cup);
   if(!image||!game||!Number.isInteger(game.a)||!Number.isInteger(game.b)||Date.parse(date)>=+today)continue;
   candidates.push({image,game,label,anniversary:week.includes(date.slice(5))&&Date.parse(date)<monday});
  }
  if(!candidates.length)return;
  const pick=candidates.find(x=>x.anniversary)||candidates[Math.floor(monday/(day*7))%candidates.length];
  const {image,game,label}=pick;
  const box=document.createElement('aside');box.className='season-memory';
  const picture=image.cloneNode(false);picture.removeAttribute('tabindex');picture.removeAttribute('role');
  const copy=document.createElement('div');
  const add=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;copy.append(el);return el};
  add('small',pick.anniversary?'На этой неделе в истории клуба':'Из архива клуба');
  add('strong',label);
  const date=new Intl.DateTimeFormat('ru-RU',{dateStyle:'long',timeZone:'UTC'}).format(new Date(game.date));
  add('span',date+' · '+(i?'Статус-2':'Статус')+' '+game.a+':'+game.b+' '+game.opp);
  const link=add('a','Протокол РФС ↗');link.href='https://vmf.rfs.ru/region36/lfl36/match/'+game.id;
  link.target='_blank';link.rel='noopener';
  const button=add('button','К сезону ↓');button.type='button';
  button.onclick=()=>panel.querySelector('.season-rail a[href="#'+image.closest('.season').id+'"]').click();
  box.append(picture,copy);panel.querySelector('.opening').before(box);
 });
})();
