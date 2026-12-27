(()=>{
 const board=document.getElementById('roof-board');
 const cards=board.querySelectorAll('button');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function side(name,t){
  const team=document.createElement('span');
  team.className='board-side';
  const ours=name===t.team;
  const file=t.rows?.find(row=>row.name.trim()===name||row.name.startsWith(name+' ('))?.emblem?.split('/').pop();
  if(ours||/^[a-f0-9-]+\.(png|jpe?g|webp)$/i.test(file)){
   const badge=new Image();
   badge.alt='';
   badge.className=ours?'board-club':'board-opponent';
   badge.onerror=()=>badge.remove();
   badge.src=ours?'images/logo.webp':'images/opponents/'+file;
   team.append(badge);
  }
  team.append(name);
  return team;
 }
 function fill(card,game,label,t){
  const line=card.querySelector('span');
  const date=game?.date?.split('-').reverse().slice(0,2).join('.');
  card.querySelector('small').textContent=[label,date].filter(Boolean).join('   /   ');
  card.disabled=!game;
  if(!game){line.textContent=card===cards[0]?'Расписание уточняется':'Пока нет результатов';return}
  const score=document.createElement('b');
  score.textContent=game.score?.join(':')||game.time||'—';
  line.replaceChildren(side(game.home,t),score,side(game.away,t));
 }
 const stories=document.querySelectorAll('.story-grid a');
 let currentTeam;
 function update({g,r,t}){
  for(const a of stories)a.search=t.team==='Статус-2'?'?team=2':'';
  fill(cards[0],g,g?.live?'Матч идёт':'Ближайший матч',t);
  fill(cards[1],r,'Последний результат',t);
  if(currentTeam&&currentTeam!==t.team&&!reduce.matches){
   for(const line of board.querySelectorAll('button > span')){
    line.getAnimations().forEach(a=>a.cancel());
    line.animate?.([{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'none'}],
     {duration:320,easing:'cubic-bezier(.2,.75,.25,1)'});
   }
  }
  currentTeam=t.team;
 }
 const paint=window.paintClubBoard;
 window.paintClubBoard=data=>{paint?.(data);update(data)};
 if(window.clubBoard)update(window.clubBoard);
 for(const card of cards)card.onclick=()=>{
  const tab=document.getElementById('mc-'+card.dataset.mode);
  tab.click();tab.focus({preventScroll:true});
  document.getElementById('centre').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 };
 const hero=document.querySelector('#teams .hero');
 const picker=document.querySelector('.roof-switch');
 let wipe;
 picker.addEventListener('click',e=>{
  if(!e.target.matches('button:not(.on)'))return;
  wipe?.cancel();
  hero.querySelector('.wipe-line')?.remove();
  hero.style.backgroundImage='';
  if(reduce.matches)return;
  const previous=hero.querySelector('img:not([hidden])');
  const next=hero.querySelector('img[hidden]');
  if(!previous.naturalWidth||!next?.naturalWidth)return;
  hero.style.backgroundImage='url("'+previous.currentSrc+'")';
  const line=document.createElement('i');
  line.className='wipe-line';line.ariaHidden='true';hero.append(line);
  const options={duration:540,easing:'cubic-bezier(.45,0,.2,1)'};
  // Match the asymmetric roof of the club wordmark.
  const edge=y=>'0 '+(y+19)+'%,56% '+y+'%,100% '+(y+12)+'%';
  const reveal=y=>({clipPath:'polygon('+edge(y)+',100% 100%,0 100%)'});
  const stripe=y=>({clipPath:'polygon('+edge(y)+',100% '+(y+12.65)+'%,56% '+(y+.65)+'%,0 '+(y+19.65)+'%)'});
  wipe=next.animate([reveal(101),reveal(-21)],options);
  line.animate([stripe(101),stripe(-21)],{...options,fill:'both'});
  const active=wipe;
  wipe.onfinish=()=>{line.remove();if(active===wipe)hero.style.backgroundImage=''};
 },true);
 picker.addEventListener('click',e=>{
  if(!e.target.matches('button'))return;
  const url=new URL(location.href);
  if(e.target===e.currentTarget.lastElementChild)url.searchParams.set('team','2');
  else url.searchParams.delete('team');
  history.replaceState(history.state,'',url);
 });
})();

(()=>{
 const crest=document.querySelector('.crest-light img');
 const preview=document.getElementById('crest-slide');
 crest.setAttribute('aria-label','Увеличить герб ФК Статус. Пять быстрых нажатий — серия пенальти');
 crest.setAttribute('aria-controls',preview.id);
 function expand(on){
  preview.classList.toggle('expanded',on);
  crest.setAttribute('aria-expanded',String(on));
 }
 expand(false);
 function toggle(){expand(!preview.classList.contains('expanded')&&!document.querySelector('dialog[open]'))}
 crest.addEventListener('click',toggle);
 crest.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')expand(false)});
 crest.addEventListener('blur',()=>expand(false));
 crest.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&!e.repeat)toggle()});
 document.addEventListener('pointerdown',e=>{if(e.target!==crest)expand(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')expand(false)});
 window.addEventListener('scroll',()=>expand(false),{passive:true});
 window.addEventListener('blur',()=>expand(false));
})();

(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(reduced.matches||!window.IntersectionObserver||!Element.prototype.animate)return;
 const reveal=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting)continue;
   reveal.unobserve(target);
   if(reduced.matches||target.matches(':focus-within'))continue;
   const title=target.matches('h1,h2');
   target.animate([
    {opacity:.55,transform:'translateY(14px)',...(title?{clipPath:'inset(0 0 38% 0)'}:{})},
    {opacity:1,transform:'none',...(title?{clipPath:'inset(0)'}:{})}
   ],{duration:title?440:360,easing:'cubic-bezier(.2,.75,.25,1)'});
  }
 },{threshold:.08});
 document.querySelectorAll('#teams h1,#centre h2,#centre .mc-art,#life-title,.story-grid a')
  .forEach(el=>reveal.observe(el));
})();

(()=>{
 const post=document.getElementById('latest-post'),film=document.getElementById('latest-film'),fixture=document.getElementById('next-game');
 const date=value=>new Date(value).toLocaleDateString('ru-RU',{day:'numeric',month:'long',timeZone:'Europe/Moscow'});
 const card=(a,label,title)=>{
  a.querySelector('span').textContent=label;
  a.querySelector('strong').textContent=title;
 };
 const cover=(a,url)=>{
  const img=a.querySelector('img');
  img.onerror=()=>{img.hidden=true};img.src=url;img.hidden=false;
 };
 fetch('universe/channel.json',{cache:'no-store'}).then(r=>r.json()).then(posts=>{
  const item=posts.filter(p=>p.parts?.length&&p.id&&Date.parse(p.date)<=Date.now()).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))[0];
  if(!item)return;
  const headline=item.parts.map(([s])=>s).join('').trim().split('\n')[0];
  if(!headline)return;
  card(post,'Вселенная Статус · '+date(item.date),headline);
  post.href='universe/index.html'+(window.clubBoard?.t.team==='Статус-2'?'?team=2':'')+'#post-'+item.id;
  const photo=item.media?.[0]?.[0];
  if(photo)cover(post,'universe/channel/'+encodeURIComponent(photo));
  else post.querySelector('img').hidden=true;
 }).catch(()=>{ /* The link to the journal remains usable offline. */ });
 const duel=fixture.querySelector('.game-duel');
 const fallback=fixture.querySelector('.game-cover');
 let fixtureKey='';
 function showFixture(g,second) {
  const key=JSON.stringify([second,g?.home,g?.away]);
  if(key===fixtureKey)return;
  fixtureKey=key;
  duel.replaceChildren();
  fallback.src=second?'images/status-2-team-900.webp':'images/story-club.webp';
  fallback.hidden=false;
  if(!g||typeof duelPlayers==='undefined')return;
  const pair=[g.home,g.away].map(n=>duelPlayers[n.trim()]);
  if(!pair.every(p=>p?.photo))return;
  const pics=pair.map(p=>{
   const img=new Image();
   img.alt='';
   img.src=p.photo;
   return img;
  });
  Promise.all(pics.map(img=>img.decode())).then(()=>{
   if(key!==fixtureKey)return;
   duel.replaceChildren(...pics);
   fallback.hidden=true;
  }).catch(()=>{if(key===fixtureKey)fixtureKey=''});
 }
 let cycle=0;
 async function render({t,g,r}){
  const turn=++cycle;
  const query=t.team==='Статус-2'?'?team=2':'';
  fixture.href='schedule/index.html'+query;
  showFixture(g,!!query);
  card(fixture,g?.date?date(g.date)+(g.time?' · '+g.time+' МСК':''):'Расписание',g?g.home+' — '+g.away:'Дата уточняется');
  film.href='schedule/index.html'+query+'#recordings';film.removeAttribute('target');
  film.querySelector('img').hidden=true;
  card(film,'Видео матчей','Все записи');
  const list=await window.clubRecordings();
  if(turn!==cycle)return;
  const item=list.find(v=>v.match===r?.id);
  if(!item||!/^([a-f0-9]{32})$/.test(item.video))return;
  card(film,'▶ RUTUBE · '+date(r.date),r.home+' '+r.score.join(':')+' '+r.away);
  film.href='https://rutube.ru/video/'+item.video+'/';film.target='_blank';film.rel='noopener';
  cover(film,t.team==='Статус'?'images/status-760.webp':'images/status-2-team-900.webp');
 }
 document.addEventListener('club-board',e=>render(e.detail));
 if(window.clubBoard)render(window.clubBoard);
})();
