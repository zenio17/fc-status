(()=>{
 const board=document.getElementById('roof-board');
 const cards=board.querySelectorAll('button');
 const motion={duration:260,easing:'cubic-bezier(.45,0,.2,1)'};
 const meta=document.querySelector('#teams .roof-meta span');
 const format=meta.textContent;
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
 let currentTeam;
 function update({g,r,t}){
  const place=t.rows.findIndex(row=>row.name===t.team)+1;
  meta.textContent=format+(place?' · '+place+' место':'');
  fill(cards[0],g,g?.live?'Матч идёт':'Ближайший матч',t);
  fill(cards[1],r,'Последний результат',t);
  if(currentTeam&&currentTeam!==t.team&&!reduce.matches){
   for(const line of [...cards,meta,document.getElementById('mc-title'),document.getElementById('mc-compare')]){
    line.clubChange?.cancel();
    line.clubChange=line.animate?.([{opacity:.5,translate:'0 5px'},{opacity:1,translate:'0 0'}],motion);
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
  if(!next)return;
  if(!previous.naturalWidth||!next.naturalWidth){
   wipe=next.animate([{opacity:.5},{opacity:1}],motion);
   return;
  }
  hero.style.backgroundImage='url("'+previous.currentSrc+'")';
  const line=document.createElement('i');
  line.className='wipe-line';line.ariaHidden='true';hero.append(line);
  const options=motion;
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
 const track=document.getElementById('life-track');
 const controls=document.querySelector('.life-controls');
 const [prev,next]=controls.querySelectorAll('button');
 const status=controls.querySelector('output');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const slides=()=>Array.from(track.children).filter(el=>!el.hidden);
 function sync(){
  const cards=slides(), box=track.getBoundingClientRect();
  const shown=cards.filter(a=>{
   const rect=a.getBoundingClientRect();
   const middle=(rect.left+rect.right)/2;
   return middle>=box.left&&middle<=box.right;
  });
  const start=cards.indexOf(shown[0])+1,end=start+shown.length-1;
  controls.hidden=track.scrollWidth<=track.clientWidth+1;
  prev.setAttribute('aria-disabled',String(track.scrollLeft<=1));
  next.setAttribute('aria-disabled',String(track.scrollLeft+track.clientWidth>=track.scrollWidth-1));
  const label=(start===end?start:start+'–'+end)+' из '+cards.length;
  if(shown.length&&status.textContent!==label)status.textContent=label;
 }
 function go(card){
  if(!card)return;
  track.scrollTo({left:card.offsetLeft-slides()[0].offsetLeft,behavior:reduced.matches?'instant':'smooth'});
 }
 function move(direction){
  const cards=slides(),origin=cards[0].offsetLeft+track.scrollLeft;
  go(direction===1?cards.find(a=>a.offsetLeft>origin+1):cards.reverse().find(a=>a.offsetLeft<origin-1));
 }
 prev.onclick=()=>move(-1);
 next.onclick=()=>move(1);
 track.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
  const cards=slides(),index=cards.indexOf(e.target);
  if(index<0)return;
  const to={ArrowRight:index+1,ArrowLeft:index-1,Home:0,End:cards.length-1}[e.key];
  if(to===undefined)return;
  e.preventDefault();
  const target=cards[to];
  if(!target)return;
  target.focus({preventScroll:true});
  const rect=target.getBoundingClientRect(),box=track.getBoundingClientRect();
  if(rect.left<box.left||rect.right>box.right)go(target);
 });
 track.addEventListener('scroll',sync,{passive:true});
 new ResizeObserver(sync).observe(track);
 new MutationObserver(sync).observe(track,{subtree:true,attributes:true,attributeFilter:['hidden']});
 sync();
})();

(()=>{
 const post=document.getElementById('latest-post'),film=document.getElementById('latest-film');
 const player=document.getElementById('life-player'),fixture=document.getElementById('next-game');
 const date=value=>new Date(value).toLocaleDateString('ru-RU',{day:'numeric',month:'long',timeZone:'Europe/Moscow'});
 const card=(a,label,title)=>{
  a.querySelector('span').textContent=label;
  a.querySelector('strong').textContent=title;
 };
 function cover(a,url){
  const img=a.querySelector('img');
  if(img.getAttribute('src')===url&&!img.hidden)return;
  a.classList.remove('story-portrait','has-still');
  img.onload=()=>{
   if(img.getAttribute('src')!==url)return;
   a.classList.toggle('story-portrait',img.naturalHeight>img.naturalWidth);
   if(a===film)a.classList.add('has-still');
   img.style.visibility='';
  };
  img.onerror=()=>{img.hidden=true;a.classList.remove('story-portrait','has-still')};
  img.style.visibility='hidden';
  img.hidden=!url;
  if(url)img.src=url;else img.removeAttribute('src');
 }
 const text=p=>p.parts.map(([s])=>s).join('').trim();
 let posts=[],current;
 function journal(query){
  const latest=posts[0];
  if(!latest)return;
  const item=posts.find(p=>p.id===9661)||latest;
  const news=document.getElementById('life-news');
  news.hidden=item===latest;
  news.href='universe/index.html'+query+'#post-'+latest.id;
  const headline=text(item).split('\n')[0].replace(/^☄️?\s*/u,'');
  const behind=item.id===9661;
  const article=(a,p)=>{
   a.href='universe/index.html'+query+'#post-'+p.id;
   const photo=p.media?.[0]?.[0];
   cover(a,photo?'universe/channel/'+encodeURIComponent(photo):'');
  };
  card(post,behind?'За кадром':'Вселенная Статус',headline);
  post.querySelector('small').textContent='Новости клуба · '+date(item.date);
  article(post,item);
  // Only editorial selections from the club channel, never inferred poll winners.
  const feature=query?{id:9657,name:'Михаил Хромин'}:
                      {id:9660,name:'Егор Елесин'};
  const pick=posts.find(p=>p.id===feature.id&&p.id!==item.id&&/лучший игрок матча/i.test(text(p))&&
   text(p).toLowerCase().includes(feature.name.toLowerCase()));
  player.hidden=!pick;
  if(!pick)return;
  article(player,pick);
  card(player,'Игрок матча',feature.name);
  player.querySelector('small').textContent='Публикация клуба · '+date(pick.date);
 }
 fetch('universe/channel.json',{cache:'no-store'}).then(r=>r.json()).then(data=>{
  posts=data.filter(p=>p.parts?.length&&p.id&&text(p)&&Date.parse(p.date)<=Date.now()).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
  journal(current??(new URLSearchParams(location.search).get('team')==='2'?'?team=2':''));
 }).catch(()=>{ /* The journal link remains usable without the feed. */ });
 function matchBadges(target,t,r){
  const badges=document.createElement('div');
  badges.className='film-badges';
  badges.setAttribute('aria-hidden','true');
  for(const name of [r.home,r.away]){
   const file=t.rows.find(row=>row.name===name||row.name.startsWith(name+' ('))?.emblem?.split('/').pop();
   const side=document.createElement('div');
   side.textContent=name.slice(0,2).toUpperCase();
   badges.append(side);
   if(name!==t.team&&!/^[a-f0-9-]+[.](png|jpe?g|webp)$/i.test(file))continue;
   const logo=new Image();logo.loading='lazy';
   logo.alt='';
   logo.onload=()=>side.replaceChildren(logo);
   logo.src=name===t.team?'images/logo.webp':'images/opponents/'+file;
  }
  target.append(badges);
 }
 // Stills from the corresponding official LFL recordings. Otherwise show the two clubs.
 const stills={
  '6afda594fd0eedcab9d1d5a0':'3207b546e5f3a66670dc23a14823793b',
  '6afda7bbfd0eedb8f6d1daf2':'2f1d7029ff8f1353275f0ee994d13112'
 };
 let cycle=0;
 async function render({t,g,r}){
  const turn=++cycle;
  const query=t.team==='Статус-2'?'?team=2':'';
  fixture.href='schedule/index.html'+query;
  current=query;
  journal(query);
  fixture.textContent=g?'Расписание · '+g.home+' — '+g.away+(g.date?' · '+date(g.date)+(g.time?' · '+g.time+' МСК':''):'')+' ↗':'Расписание ↗';
  film.href='schedule/index.html'+query+'#recordings';film.removeAttribute('target');
  film.classList.remove('has-still');
  const image=film.querySelector('img');
  image.onload=image.onerror=null;
  image.removeAttribute('src');
  image.hidden=true;
  film.querySelector('.film-badges')?.remove();
  card(film,'Видео матчей','Все записи');
  const list=await window.clubRecordings();
  if(turn!==cycle)return;
  const item=list.find(v=>v.match===r?.id);
  if(!item||!/^([a-f0-9]{32})$/.test(item.video))return;
  card(film,'Запись матча · RUTUBE · '+date(r.date),r.home+' '+r.score.join(':')+' '+r.away);
  film.href='https://rutube.ru/video/'+item.video+'/';film.target='_blank';film.rel='noopener';
  matchBadges(film,t,r);
  if(stills[item.match]===item.video)cover(film,'images/matches/'+item.match+'.jpg');
 }
 document.addEventListener('club-board',e=>render(e.detail));
 if(window.clubBoard)render(window.clubBoard);
})();
