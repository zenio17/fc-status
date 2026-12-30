(()=>{
 function outcome(t,g){
  const diff=(g.score[0]-g.score[1])*(g.home===t.team?1:-1);
  return diff>0?'Победа':diff<0?'Поражение':'Ничья';
 }
 const $=id=>document.getElementById('mc-'+id),canvas=document.querySelector('#centre canvas');
 const shown=new Set();
 let last=new URLSearchParams(location.search).has('vote')||location.hash==='#mc-events',manual=last,previousTeam='',seq=0,posterKey='',timer,observer;
 const image=async url=>{const img=new Image();img.src=url;try{await img.decode();return img}catch{return null}};
 const date=g=>g.date?new Date(g.date+'T12:00:00+03:00').toLocaleDateString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'long'}):'Дата уточняется';
 let videoRequest,videoTime=0;
 const recordings=()=>{
  if(videoRequest&&Date.now()-videoTime<900000)return videoRequest;
  videoTime=Date.now();
  return videoRequest=fetch('video/matches.json',{cache:'no-store'}).then(r=>r.json()).then(v=>v.items).catch(()=>{videoTime=0;return []});
 };
 window.clubRecordings=recordings;
 async function poster(t,g,rows,id){
  const badges=rows.map((r,i)=>{
   if([g.home,g.away][i]===t.team)return image('images/logo.webp');
   const file=r?.emblem?.split('/').pop();
   return /^[a-f0-9-]+\.(png|jpe?g)$/i.test(file)?image('images/opponents/'+file):null;
  });
  const players=[g.home,g.away].map(n=>duelPlayers[n.trim()]);
  const [a,b,l,r]=await Promise.all([...players.map(p=>p&&image(p.photo)),...badges,document.fonts.load('64px O')]);
  if(id!==seq)return;
  const c=canvas.getContext('2d'),gold='#ffc044';
  const scaleFactor=canvas.clientWidth<480 ? 0.6 : 1;
  canvas.width=1080*scaleFactor;canvas.height=1350*scaleFactor;
  c.scale(scaleFactor,scaleFactor);
  c.fillStyle='#15161b';c.fillRect(0,0,1080,1350);
  const shade=c.createLinearGradient(0,365,0,545);
  shade.addColorStop(0,'#15161b00');shade.addColorStop(.68,'#15161bed');shade.addColorStop(1,'#15161b');
  function drawDuel(progress){
  [a,b].forEach((pic,i)=>{
   const x=i?839:241;
   c.save();c.beginPath();c.rect(i*540,100,540,569);c.clip();
   const bg=c.createRadialGradient(x,310,5,x,310,370);
   bg.addColorStop(0,[g.home,g.away][i]===t.team?'#ffbf3e':'#8c93a2');bg.addColorStop(1,'#15161b');
   c.fillStyle=bg;c.fillRect(i*540,100,540,569);
   if(pic){
    const scale=({ 'Виталий Петров':510,'Сергей Кочерга':436,'Владислав Овцинов':630 }[players[i].name]||520)/pic.height;
    c.save();c.beginPath();c.rect(i*540,100,540,440);c.clip();
    const step=1-Math.pow(1-progress,2.4);
    c.translate((i?1:-1)*500*(1-step),-11*Math.sin(step*3*Math.PI)**2);
    c.drawImage(pic,x-pic.width*scale/2-(players[i].name==='Виталий Петров'?50:0),119,pic.width*scale,pic.height*scale);
    c.restore();
   }
   c.restore();
  });
  c.fillStyle=shade;c.fillRect(0,365,1080,305);
  c.save();
  c.strokeStyle=gold;c.lineWidth=7;c.beginPath();
  c.moveTo(0,526);c.lineTo(683,445);c.moveTo(564,459);c.lineTo(1080,526);c.stroke();
  c.restore();
  }
  drawDuel(1);
  function text(s,x,y,size,color='#fff',max=970){
   c.fillStyle=color;c.textAlign='center';c.font=size+'px O';c.fillText(s.toUpperCase(),x,y,max);
  }

  const label=g.score?outcome(t,g).toUpperCase():g.live?'МАТЧ ИДЁТ':'ДЕНЬ МАТЧА';
  text(label+'   /   '+t.title+'   /   '+g.round,540,71,44,gold);

  players.forEach((p,i)=>{
   if(p&&[a,b][i])text(p.name,i?839:241,595,46,'#fff',448);
  });
  canvas.setAttribute('aria-label',[label,g.home,players[0]?.name,g.away,players[1]?.name,date(g),g.score?.join(':')].filter(Boolean).join(' · '));
  [l,r].forEach((img,i)=>{
   const x=i?839:241;
   if(img&&[g.home,g.away][i]===t.team){
    c.save();c.translate(x,800);c.scale(.67,.67);c.translate(-192,-256);
    c.clip(new Path2D('M55 118Q55 111 62 109Q192 59 322 109Q329 111 329 118V337C329 369 262 429 192 429C122 429 55 369 55 337Z'));
    c.drawImage(img,0,0,384,512);c.restore();
   }else{
   c.fillStyle='#f7f4ed';c.beginPath();if(c.roundRect)c.roundRect(x-124,676,248,248,42);else c.rect(x-124,676,248,248);c.fill();
   if(img){const k=202/Math.max(img.width,img.height);c.drawImage(img,x-img.width*k/2,800-img.height*k/2,img.width*k,img.height*k)}
   else text([g.home,g.away][i].slice(0,2),x,833,85,'#15161b');
   }
   text([g.home,g.away][i],x,1021,59,'#fff',434);
  });
  text((g.score||g.inPlay)?.join(' : ')||'VS',540,851,121,gold,285);
  c.fillStyle=gold;c.beginPath();c.moveTo(0,1128);c.lineTo(639,1062);
  c.lineTo(1080,1128);c.lineTo(1080,1350);c.lineTo(0,1350);c.fill();
  text(date(g)+(g.time?'   /   '+g.time+' МСК':''),540,1210,73,'#15161b');
  text(g.venue||'Место уточняется',540,1290,41,'#15161b');
  canvas.style.visibility='';
  let playing=0;
  function enter(){
   const ready=document.createElement('canvas');
   ready.width=canvas.width;ready.height=canvas.height;
   ready.getContext('2d').drawImage(canvas,0,0);
   const run=++playing,start=performance.now();
   function frame(now){
    if(id!==seq||run!==playing)return;
    const progress=Math.max(0,(now-start)/1480);
    if(progress>=1){c.drawImage(ready,0,0,1080,1350);return}
    drawDuel(progress);
    c.drawImage(ready,0,540*scaleFactor,1080*scaleFactor,810*scaleFactor,0,540,1080,810);
    requestAnimationFrame(frame);
   }
   frame(start);
  }
  const key='fc-entry-'+g.id;
  let seen=shown.has(key);
  try{seen=seen||sessionStorage.getItem(key)==='1'}catch{}
  if(!seen&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   observer=new IntersectionObserver(entries=>{
    if(id!==seq||!entries.some(e=>e.intersectionRatio>=.3))return;
    observer.disconnect();shown.add(key);try{sessionStorage.setItem(key,'1')}catch{} enter();
   },{threshold:.3});
   observer.observe(canvas);
  }
 }
 function meetings(t,g){
  const box=$('history'),pair=m=>[m.home.trim(),m.away.trim()].sort().join('|');
  const key=pair(g), archive=clubMeetings[key];
  const games=new Map();
  for(const m of [...(archive||[]),...t.games]){
   if(m.id!==g.id&&m.score&&m.date&&(!g.date||m.date<g.date)&&pair(m)===key)
    games.set(m.id,m);
  }
  const list=[...games.values()].sort((a,b)=>b.date.localeCompare(a.date));
  const heading=document.createElement('h4');
  heading.textContent='Личные встречи';
  box.replaceChildren(heading);
  if(!list.length){
   box.append(archive?'В архиве РФС предыдущих встреч не найдено.':'История встреч пока недоступна.');
   return;
  }
  let extra;
  list.forEach((m,i)=>{
   if(i===4){
    extra=document.createElement('details');
    const summary=document.createElement('summary');
    summary.textContent='Ещё матчей — '+(list.length-4);
    extra.append(summary);box.append(extra);
   }
   const a=document.createElement('a');
   a.href='https://vmf.rfs.ru/region36/lfl36/match/'+m.id;
   a.target='_blank';a.rel='noopener';a.title='Открыть протокол РФС';
   for(const [tag,value] of [['time',m.date.split('-').reverse().join('.')],['span',m.home+' — '+m.away],['strong',m.score.join(':')]]){
    const part=document.createElement(tag);part.textContent=value;a.append(part);
   }
   (extra||box).append(a);
  });
  if(list.some(m=>m.archive)){
   const note=document.createElement('p');
   note.textContent='До июля 2026 года «Донбасс» указан в протоколах РФС под другим профилем.';
   box.append(note);
  }
 }
 let watched;
 const tv=$('tv');
 const broadcasts=new Map();
 let selectedGame,checking=false,lastCheck=0,localLoaded=false;
 const broadcastFeed='https://raw.githubusercontent.com/zenio17/fc-status/main/feeds/video/broadcasts.json';
 function validBroadcast(g){
  const item=broadcasts.get(g?.id);
  return item && item.date===g.date && item.home===g.home && item.away===g.away &&
   /^[a-f0-9]{32}$/.test(item.video) ? item.video : null;
 }
 async function refreshTV(){
  if(!selectedGame||document.hidden||checking||validBroadcast(selectedGame))return;
  checking=true;
  const read=async url=>{
   const response=await fetch(url,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(9000)});
   if(!response.ok)throw Error('Broadcast data unavailable');
   const data=await response.json();
   for(const [id,item] of Object.entries(data))if(/^[a-f0-9]{24}$/.test(id)&&item)broadcasts.set(id,item);
  };
  try{
   if(!localLoaded){
    try{await read('video/broadcasts.json');localLoaded=true}catch{}
   }
   const g=selectedGame;
   if(!g)return;
   if(g.score&&!validBroadcast(g)){
    const replay=(await recordings()).find(x=>x.match===g.id&&x.date===g.date&&x.home===g.home&&x.away===g.away);
    if(replay)broadcasts.set(g.id,replay);
   }
   const now=Date.now(),elapsed=now-Date.parse(g.date+'T'+g.time+':00+03:00');
   if(!validBroadcast(g) && (g.live || g.score || (elapsed>=-15*60000 && elapsed<=120*60000)) && now-lastCheck>25000){
    lastCheck=now;
    await read(broadcastFeed+'?m='+Math.floor(now/30000));
   }
  }catch{ /* Keep the calendar and the last working player. */ }
  finally{
   checking=false;
   if(validBroadcast(selectedGame)) showBroadcast(selectedGame);
  }
 }
 setInterval(refreshTV,30000);
 document.addEventListener('visibilitychange',refreshTV);
 function showBroadcast(g){
  const video=validBroadcast(g);
  tv.hidden=!video;
  const jump=$('links').querySelector('[data-tv]');
  if(jump)jump.hidden=!video;
  if(!video){tv.querySelector('iframe')?.remove();return}
  $('tv-name').textContent=(g.score?'Запись':'Трансляция')+' · '+g.home+' — '+g.away;
  tv.querySelector('a').href='https://rutube.ru/video/'+video+'/';
  if(tv.querySelector('iframe')?.dataset.video===video)return;
  tv.querySelector('iframe')?.remove();
  const frame=document.createElement('iframe');
  frame.dataset.video=video;
  frame.src='https://rutube.ru/play/embed/'+video;
  frame.title=g.home+' — '+g.away+' · ЛФЛ Воронеж';
  frame.allow='encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen=true;
  frame.loading='lazy';
  tv.append(frame);
  if(location.hash==='#mc-tv' && !tv.dataset.jumped){tv.dataset.jumped='1';tv.scrollIntoView({block:'start'})}
 }
 // Use a stable match UID and UTC. No guessed end time or local device offset.
 function calendarFile(g,start){
  const utc=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const text=s=>s.replace(/\\/g,'\\\\').replace(/\r\n?|\n/g,'\\n').replace(/[;,]/g,'\\$&');
  const encoder=new TextEncoder();
  function fold(line){
   let out='',length=0;
   for(const c of line){
    const size=encoder.encode(c).length;
    if(length+size>75){out+='\r\n ';length=1}
    out+=c;length+=size;
   }
   return out;
  }
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//FC Status//Matches//RU','BEGIN:VEVENT',
   'UID:'+g.id+'@zenio17.github.io','DTSTAMP:'+utc(Date.now()),'DTSTART:'+utc(start),
   'SUMMARY:'+text(g.home+' — '+g.away),'LOCATION:'+text('Воронеж, '+g.venue),
   'URL:https://vmf.rfs.ru/region36/lfl36/match/'+g.id,'END:VEVENT','END:VCALENDAR',''];
  return 'data:text/calendar;charset=utf-8,'+encodeURIComponent(lines.map(fold).join('\r\n'));
 }
 function render({t,g:next,r}){
  if(previousTeam&&previousTeam!==t.id){manual=false;watched=null}
  previousTeam=t.id;
  const kickoff=m=>leagueSource.kickoff(t,m);
  const imminent=next?.live||Math.abs(kickoff(next)-Date.now())<2*3600000;
  if(!manual)last=!!r&&!imminent&&Date.now()-kickoff(r)<24*3600000;
  if(watched&&watched===r?.id)last=true;
  watched=!last&&next?.live?next.id:null;
  $('next').textContent=next?.live?'Сейчас на поле':'Ближайший матч';
  clearInterval(timer);
  const g=last&&r?r:next||r;
  if(selectedGame?.id!==g?.id)lastCheck=0;
  selectedGame=g;
  showBroadcast(g);
  refreshTV();
  document.getElementById('centre').classList.toggle('has-result',!!g?.score);
  $('next').hidden=!next;$('last').hidden=!r;
  if(!g){++seq;posterKey='';observer?.disconnect();document.querySelector('#centre').hidden=true;return}
  document.querySelector('#centre').hidden=false;
  $('next').setAttribute('aria-pressed',String(g===next));$('last').setAttribute('aria-pressed',String(g===r));

  const names=[g.home,g.away],rows=names.map(n=>t.rows.find(x=>x.name===n||x.name.startsWith(n+' (')));
  $('count').dataset.result=g.score?outcome(t,g):'';
  const boardScore=g.score||g.inPlay;
  const title=names.join(boardScore?'  '+boardScore.join(':')+'  ':' — ');
  $('title').textContent=title;canvas.setAttribute('aria-label',title+' · '+date(g));
  $('league').textContent=t.title+'  /  '+g.round+'  /  8 × 8';
  $('when').textContent=[date(g),g.time?g.time+' МСК':'',g.venue].filter(Boolean).join(' · ');
  const start=kickoff(g);
  let download;
  function tick(){
   const seconds=Math.ceil((start-Date.now())/1000);
   if(seconds<=0){clearInterval(timer);download?.remove()}
   const p=n=>String(Math.floor(n)).padStart(2,'0');
   $('count').textContent=g.score?outcome(t,g)+' · Матч завершён':g.live?'Матч идёт · РФС на '+new Date(t.updated).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'})+' МСК':!Number.isFinite(seconds)?'Время уточняется':seconds<=0?'Ждём протокол РФС':'До начала  ·  '+Math.floor(seconds/86400)+' дн.  '+p(seconds/3600%24)+':'+p(seconds/60%60)+':'+p(seconds%60);
  }

  const compare=$('compare');compare.replaceChildren();
  function line(label,values){
   const row=document.createElement('div');
   for(const [i,v] of [values[0],label,values[1]].entries()){
    const el=document.createElement(i===1?'span':'strong');
    if(Array.isArray(v))for(const n of v){const chip=document.createElement('i');chip.dataset.v=n;chip.textContent=['П','Н','В'][n+1];el.append(chip)}
    else el.textContent=v??'—';
    row.append(el);
   }compare.append(row);
  }
  if(rows.every(Boolean)){
   line('Сейчас в лиге',names);line('Место',rows.map(x=>t.rows.indexOf(x)+1));
   for(const [label,k] of [['Очки',6],['Игры',0],['Забито',4],['Пропущено',5]])line(label,rows.map(x=>x.stats[k]));
   line('Форма',rows.map(x=>x.form?.length?x.form:'—'));
  }else compare.textContent='Сравнение команд пока недоступно.';
  const links=$('links'),q=t.team==='Статус'?'':'?team=2';links.replaceChildren();
  function link(label,url){const a=document.createElement('a');a.textContent=label;a.href=url;if(url.startsWith('https:')){a.target='_blank';a.rel='noopener'}links.append(a)}
  link(g.score?'Смотреть запись ↓':'Смотреть трансляцию ↓','#mc-tv');
  links.lastElementChild.dataset.tv='';
  links.lastElementChild.hidden=tv.hidden;
  link('Таблица','table/index.html'+q);link('Все матчи','schedule/index.html'+q);
  link(g.score?'Протокол РФС ↗':'Матч на РФС ↗','https://vmf.rfs.ru/region36/lfl36/match/'+g.id);
  if(!g.score&&g.venue)link('На карте ↗','https://yandex.ru/maps/?text='+encodeURIComponent('Воронеж '+g.venue));
  if(!g.score&&!g.live&&start>Date.now()){
   link('В календарь',calendarFile(g,start));
   download=links.lastElementChild;
   download.download='status-'+g.id+'.ics';
   download.title='Скачать событие для календаря (.ics)';
   timer=setInterval(tick,1000);
  }
  tick();
  meetings(t,g);
  showMatchEvents(g,t.updated);
  showVote(g,t.team);
  const signature=JSON.stringify([g.id,g.home,g.away,g.date,g.time,g.score,g.inPlay,g.venue,g.live,g.round,t.title,rows.map(r=>r?.emblem)]);
  if(signature!==posterKey){
   posterKey=signature;
   observer?.disconnect();
   const run=++seq;
   canvas.style.visibility='hidden';
   const paint=()=>poster(t,g,rows,run).catch(()=>{if(run===seq)canvas.style.visibility=''});
   if(canvas.getBoundingClientRect().top<innerHeight||!window.IntersectionObserver)paint();
   else{
    observer=new IntersectionObserver(entries=>{
     if(run===seq&&entries.some(e=>e.isIntersecting)){observer.disconnect();paint()}
    },{rootMargin:'64px'});
    observer.observe(canvas);
   }
  }
 }
 $('next').onclick=()=>{manual=true;last=false;render(window.clubBoard)};
 $('last').onclick=()=>{manual=true;last=true;render(window.clubBoard);$('events').open=true};
 window.renderCentre=render;
})();



