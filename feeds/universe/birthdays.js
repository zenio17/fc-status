(async()=>{
 const root=document.getElementById('birthday');
 const home=document.getElementById('birthday-strip');
 const prefix=home?'universe/':'';
 const dates=await fetch(prefix+'birthdays.json').then(r=>r.json());
 const people=new Map(),names=['Статус','Статус-2'];
 squads.forEach((s,i)=>s.forEach(p=>{
  if(p.archived||!dates[p.id])return;
  if(!people.has(p.id))people.set(p.id,{...p,teams:[]});
  people.get(p.id).teams.push(names[i]);
 }));
 // Клубные поздравления ФК «Статус» № 9448, 9227, 9059 и 9552.
 const staff=[
  ['vardanyan','09.09','Андрей Сейранович','Варданян','Руководитель клуба','vardanyan.png','Андрей Сейранович, спасибо, что собрали нас в одну команду! Желаем здоровья, времени для близких и побольше вечеров, когда обе команды возвращаются с победой.'],
  ['pilshchikov','25.05','Роман','Пильщиков','Тренер','pilshchikov.png','Роман Олегович, желаем, чтобы задумки с тренировок оживали на поле, а ребята, которым вы дали шанс, радовали вас своей игрой. Здоровья и новых побед вместе со «Статусом»!'],
  ['petukhov','18.03','Евгений Владимирович','Петухов','Администратор команды','admin-portrait.png','Евгений Владимирович, спасибо за каждую историю о наших матчах и за заботу о команде! Желаем здоровья, ярких поездок и как можно больше поводов писать о победах «Статуса».']
 ];
 for(const [id,date,name,last,role,image,message] of staff){
  dates[id]=date;
  people.set(id,{id,name,last,role,image,message,teams:[]});
 }
 for(const p of people.values())if(p.id==='62581e4a1b88043ec50042aa'){
  p.name='Михаил Иванович';
  p.role='Статус-2 · Играющий тренер';
  p.message='Михаил Иванович, желаем, чтобы команда понимала вас с полуслова и на тренировках, и в игре. Пусть хватает сил и на тренерские решения, и на свои голы!';
 }
 const picture=p=>p.image?prefix+'../images/'+p.image:p.photo?.startsWith('data:')?p.photo:prefix+'../images/'+(p.photo?'players/'+p.photo:'logo.webp');
 const local=['localhost','127.0.0.1'].includes(location.hostname);
 const requested=new URLSearchParams(location.search).get('birthday');
 const preview=local&&Object.values(dates).includes(requested)?requested:null;
 const today=new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',day:'2-digit',month:'2-digit'});
 const label=key=>new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long'}).format(new Date(2000,+key.slice(3)-1,+key.slice(0,2)));
 const el=(parent,tag,text,cls)=>{
  const n=document.createElement(tag);if(cls)n.className=cls;
  if(text)n.textContent=text;parent.append(n);return n;
 };
 const wishes={
  'Защитник':['Желаем уверенно выигрывать единоборства и почаще первым обнимать вратаря после сухого матча!','Пусть за спиной всегда будет надёжный партнёр, а впереди хватит места для рывка и решающей передачи!'],
  'Вратарь':['Пусть нападающие соперника ещё долго вспоминают твои сейвы, а наши защитники почаще оставляют тебя без работы!','Желаем побольше сухих матчей и того самого сейва, который принесёт команде кубок!'],
  'Полузащитник':['Пусть партнёры понимают тебя с полувзгляда, а каждый тонкий пас находит адресата!','Желаем всегда находить свободную зону, задавать темп игры и чаще самому завершать атаки!'],
  'Нападающий':['Пусть мяч после твоих ударов отскакивает от штанги только в ворота! Желаем решающих голов и шумных трибун!','Желаем побольше выходов один на один и победных голов, которые вся команда будет вспоминать ещё долго!']
 };
 const endings=['Здоровья тебе и твоим близким. Рады выходить с тобой на одно поле!','Здоровья тебе и твоим близким. До встречи на поле!','Желаем здоровья, верных друзей и побольше поводов собираться всей командой после побед!','Пусть сил хватает и на футбол, и на всё, что любишь за пределами поля!'];
 function card(parent,p,key,year){
  const n=parseInt(p.id.slice(-5),16)+year;
  const c=el(parent,'div',null,'birthday-card');
  const portrait=el(c,'div',null,'birthday-photo');
  const frame=el(portrait,'div',null,'birthday-frame');
  const badge=el(frame,'img');badge.src='../images/logo.webp';badge.alt='';
  if(p.photo||p.image){
   const img=el(frame,'img',null,'birthday-player');img.alt=p.name+' '+p.last;
   img.onerror=()=>img.remove();img.src=picture(p);
  }
  const body=el(c,'div',null,'birthday-copy');
  el(body,'small',label(key)+' · '+(p.role||p.teams.join(' / ')+(p.pos==='Игрок'?'':' · '+p.pos)));
  const h=el(body,'h2','С днём рождения!');
  el(h,'span',p.name+' '+p.last);
  const variants=p.teams.length===1&&wishes[p.pos]||['Желаем игр, после которых не хочется уходить с поля, и побед, которые хочется праздновать всем клубом!','Пусть сезон подарит тебе яркие матчи, а каждая тренировка приносит удовольствие!'];
  el(body,'p',p.message||p.name+', '+variants[n%2].replace(/^./,x=>x.toLowerCase())+' '+endings[n%4]);
  el(body,'strong',p.image||p.id==='62581e4a1b88043ec50042aa'?'Ваша команда · ФК «Статус»':'Твоя команда · ФК «Статус»');
  if(p.image)return;
  const box=el(c,'div',null,'birthday-stats');
  function refreshStats(){
   loadClubCareer(p.id,data=>{
    if(!box.isConnected)return;
    box.replaceChildren();
    el(box,'h3','За клуб · по данным РФС');
    let shown=false;
    for(const name of names){
     const rows=(data?.teams||[]).filter(t=>t.name===name);
     if(!rows.length)continue;
     shown=true;
     const totals=[0,1,2].map(j=>rows.reduce((sum,t)=>sum+t.stats[j],0));
     const line=el(box,'div',null,'birthday-numbers');
     el(line,'b',name);
     ['Игры','Голы','Пасы','Гол + пас'].forEach((label,j)=>{
      const cell=el(line,'div');el(cell,'b',String(totals[j]??(totals[1]+totals[2])));el(cell,'span',label);
     });
    }
    if(!shown)el(box,'p','В профиле РФС пока нет статистики за клуб.');
    const m=clubMoments[p.id];
    if(m){
     const [day,i,opp,a,b,,,id]=m;
     const link=el(box,'a','Из архива · '+day.split('-').reverse().join('.')+' · '+names[i]+' — '+opp+' '+a+':'+b+' ↗');
     link.href='https://vmf.rfs.ru/region36/lfl36/match/'+id;link.target='_blank';link.rel='noopener';
    }
   },()=>{if(box.isConnected&&box.querySelector('.birthday-numbers'))el(box,'p','Показаны сохранённые данные РФС.')});
  }
  refreshStats();
  box.refreshStats=refreshStats;
 }
 if(root)setInterval(()=>{
  if(!document.hidden)document.querySelectorAll('#birthday:not([hidden]) .birthday-stats, .birthday-dialog[open] .birthday-stats').forEach(box=>box.refreshStats());
 },900000);
 const players=[...people.values()];
 const stamp=(key,y)=>{
  const [day,month]=key.split('.').map(Number);
  return Date.UTC(y,month-1,day);
 };
 const full=p=>p.name+' '+p.last;
 function thumb(parent,p){
  const img=el(parent,'img',null,'birthday-thumb');
  img.alt='';
  img.onerror=()=>{img.onerror=null;img.src=prefix+'../images/logo.webp'};
  img.src=picture(p);
 }
 let popup,previous;
 const news=document.querySelector('#journal-news'),tab=document.querySelector('#birthday-tab'),club=document.querySelector('#news-tab');
 function toggle(){
  const show=location.hash==='#birthdays'||(!location.hash&&preview);
  root.hidden=!show;news.hidden=!!show;
  tab.setAttribute('aria-pressed',String(!!show));club.setAttribute('aria-pressed',String(!show));
  if(!show)popup.close();
 }
 if(root){
  popup=el(document.body,'dialog',null,'journal birthday-dialog');
  popup.setAttribute('aria-label','Поздравление от клуба');
  popup.onclick=e=>{if(e.target===popup)popup.close()};
  tab.onclick=()=>location.hash='birthdays';
  club.onclick=()=>location.hash='news';
  addEventListener('hashchange',toggle);
  toggle();
 }
 function tile(parent,p,year,countdown){
  const b=el(parent,'button',null,'birthday-tile');
  b.type='button';b.setAttribute('aria-haspopup','dialog');
  thumb(b,p);
  const info=el(b,'span');
  el(info,'b',full(p));el(info,'span',label(dates[p.id])+' · '+(p.role||p.teams.join(' / ')));
  if(countdown)el(info,'strong',countdown);
  b.onclick=()=>{
   popup.replaceChildren();
   const close=el(popup,'button','×');
   close.setAttribute('aria-label','Закрыть');close.onclick=()=>popup.close();
   card(popup,p,dates[p.id],year);
   popup.showModal();popup.scrollTop=0;
  };
 }
 function update(){
  const now=new Date(),key=preview||today.format(now);
  const year=+new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',year:'numeric'}).format(now);
  if(previous===key+year)return;
  previous=key+year;
  const celebrating=players.filter(p=>dates[p.id]===key);
  if(home){
   home.replaceChildren();home.hidden=!celebrating.length;
   if(celebrating.length){
    const link=el(home,'a');
    link.href=prefix+'index.html'+(preview?'?birthday='+key:'')+'#birthdays';
    const faces=el(link,'span');
    for(const p of celebrating)thumb(faces,p);
    const copy=el(link,'span',preview?'Предпросмотр · Сегодня поздравляем':'Сегодня поздравляем');
    el(copy,'b',celebrating.map(full).join(' · '));
    el(link,'strong','К поздравлению →');
   }
   return;
  }
  tab.textContent='Именинники'+(celebrating.length?' 🎁':'');
  root.replaceChildren();
  if(preview){
   const controls=el(root,'div','Предпросмотр · ','birthday-preview');
   const select=el(controls,'select');select.setAttribute('aria-label','Выберите день рождения');
   for(const k of [...new Set(Object.values(dates))].sort((a,b)=>stamp(a,2000)-stamp(b,2000)))
    select.add(new Option(label(k)+' · '+players.filter(p=>dates[p.id]===k).map(full).join(', '),k));
   select.value=key;select.onchange=()=>location.href='?birthday='+select.value+'#birthdays';
   el(controls,'a','Сегодня').href='index.html#birthdays';
  }
  el(root,'h2','Сегодня поздравляем');
  if(!celebrating.length)el(root,'p','Сегодня в команде нет именинников.');
  for(const p of celebrating)card(root,p,key,year);
  const start=stamp(key,year);
  const list=players.map(p=>{
   const date=dates[p.id];let y=year;
   while(stamp(date,y)<=start||new Date(stamp(date,y)).getUTCDate()!==+date.slice(0,2))y++;
   return {p,y,days:(stamp(date,y)-start)/86400000};
  }).sort((a,b)=>a.days-b.days);
  el(root,'h2','Ближайшие дни рождения');
  const next=el(root,'div',null,'birthday-next');
  for(const {p,y,days} of list.filter(x=>x.days<=list[Math.min(2,list.length-1)].days)){
   const unit=new Intl.PluralRules('ru').select(days);
   tile(next,p,y,days===1?'Завтра':'Через '+days+' '+({one:'день',few:'дня',many:'дней'}[unit]));
  }
  el(root,'h2','Календарь именинников');
  const calendar=el(root,'div',null,'birthday-calendar');
  for(let m=1;m<=12;m++){
   const group=players.filter(p=>+dates[p.id].slice(3)===m).sort((a,b)=>stamp(dates[a.id],2000)-stamp(dates[b.id],2000));
   if(!group.length)continue;
   const box=el(calendar,'div');
   el(box,'h3',new Intl.DateTimeFormat('ru-RU',{month:'long'}).format(new Date(2000,m-1,1)));
   for(const p of group)tile(box,p,year);
  }
 }
 update();setInterval(update,30000);document.addEventListener('visibilitychange',update);
})().catch(err=>console.warn('Поздравления недоступны',err));
