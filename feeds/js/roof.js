(()=>{
 const bar=document.querySelector('header.roof'),nav=bar.querySelector('nav');
 const home=bar.querySelector('.brand div'), toggle=bar.querySelector('.roof-menu');
 const links=Array.from(nav.querySelectorAll('a'));
 const video=document.createElement('a');
 video.href=links.find(a=>a.pathname.endsWith('/schedule/index.html')).href+'#recordings';
 video.textContent='Видео матчей';
 links.push(video);
 window.clubTeamLinks=i=>{
  for(const a of [...links,...document.querySelectorAll('.club-stories a[href]:not([href^="http"])')]){
   const u=new URL(a.href);
   if(i)u.searchParams.set('team','2');else u.searchParams.delete('team');
   if(a.href!==u.href)a.href=u.href;
  }
 };
 const primary=document.createElement('div'),more=document.createElement('div');
 primary.className='roof-primary';more.className='roof-extra';more.id='roof-extra';
 const route=a=>new URL(a.href).pathname.split('/').at(-2);
 const mobile=matchMedia('(max-width: 1090px)');
 const name=document.createElement('a');
 name.className='roof-home';name.href=links[0].href;
 name.append(...home.childNodes);home.replaceWith(name);
 nav.append(primary,toggle,more);toggle.hidden=false;
 function open(state){
  toggle.setAttribute('aria-expanded',String(state));
  more.hidden=!state;
 }
 function layout(){
  open(false);
  for(const a of links){
   const key=route(a);
   a.classList.toggle('roof-bet',key==='bet');
   const top=key==='bet'||(a!==video&&!mobile.matches&&(a===links[0]||['people','schedule','universe','table'].includes(key)));
   (top?primary:more).append(a);
  }
  toggle.lastElementChild.textContent=mobile.matches?'Меню':'Ещё';
  toggle.classList.toggle('current',!!more.querySelector('[aria-current]'));
 }
 layout();mobile.addEventListener('change',layout);
 toggle.onclick=()=>open(more.hidden);
 toggle.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();open(true);more.querySelector('a')?.focus()}
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!more.hidden){open(false);toggle.focus()}});
 document.addEventListener('click',e=>{if(!toggle.contains(e.target))open(false)});
 document.addEventListener('focusin',e=>{if(!nav.contains(e.target))open(false)});
 function compact(){bar.classList.toggle('compact',scrollY>84)}
 addEventListener('scroll',compact,{passive:true});compact();
 const sync=()=>name.href=links[0].href;
 new MutationObserver(sync).observe(links[0],{attributes:true,attributeFilter:['href']});
 sync();
})();
