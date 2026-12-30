(()=>{
 const bar=document.querySelector('header.roof'),nav=bar.querySelector('nav');
 const home=bar.querySelector('.brand div'), toggle=bar.querySelector('.roof-menu');
 const links=Array.from(nav.querySelectorAll('a'));
 window.clubTeamLinks=i=>{
  for(const a of [...links,...document.querySelectorAll('.club-stories a[href]')]){
   const u=new URL(a.href);
   if(u.origin!==location.origin)continue;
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
 const dock=document.createElement('div');
 dock.className='club-dock';
 dock.setAttribute('role','navigation');
 dock.setAttribute('aria-label','Быстрый доступ');
 const shortcuts=[];
 for(const [key,label,path] of [
  ['','Главная','M2 9 16 3 22 7 M5 10V21H19V9 M10 21V14H14V21'],
  ['schedule','Матчи','M3 5H21V21H3Z M3 10H21 M8 3V7 M16 3V7 M8 15H9 M14 15H15'],
  ['people','Состав','M4 20Q4 14 12 14T20 20 M8 7A4 4 0 1 0 16 7A4 4 0 1 0 8 7'],
  ['table','Таблица','M3 20H21 M5 16V10 M12 16V4 M19 16V7'],
  ['menu','Меню','M3 6H21 M3 12H21 M3 18H21']
 ]){
  const source=key?links.find(a=>route(a)===key):links[0];
  const item=document.createElement(source?'a':'button');
  if(source){
   shortcuts.push([item,source]);
   if(source.hasAttribute('aria-current'))item.setAttribute('aria-current','page');
  }
  item.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>'+label;
  dock.append(item);
 }
 const menu=dock.lastElementChild;
 menu.type='button';
 menu.setAttribute('aria-controls',more.id);
 document.body.append(dock);
 let opener=toggle;
 menu.onclick=()=>{
  opener=menu;
  open(more.hidden);
  if(!more.hidden){
   more.scrollTop=0;
   more.querySelector('button:not([hidden]),a')?.focus({preventScroll:true});
  }
 };
 function open(state){
  menu.setAttribute('aria-expanded',String(state));
  toggle.setAttribute('aria-expanded',String(state));
  more.hidden=!state;
 }
 function layout(){
  open(false);
  for(const a of links){
   const key=route(a);
   a.classList.toggle('roof-bet',key==='bet');
   const top=key==='bet'||(!mobile.matches&&(a===links[0]||['people','schedule','universe','table'].includes(key)));
   (top?primary:more).append(a);
  }
  toggle.lastElementChild.textContent=mobile.matches?'Меню':'Ещё';
  toggle.classList.toggle('current',!!more.querySelector('[aria-current]'));
 }
 layout();mobile.addEventListener('change',layout);
 toggle.onclick=()=>{opener=toggle;more.scrollTop=0;open(more.hidden)};
 toggle.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();opener=toggle;open(true);more.querySelector('a')?.focus()}
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!more.hidden){open(false);opener.focus()}});
 document.addEventListener('click',e=>{if(!toggle.contains(e.target)&&!menu.contains(e.target))open(false)});
 document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))open(false)});
 function compact(){bar.classList.toggle('compact',scrollY>84)}
 addEventListener('scroll',compact,{passive:true});compact();
 const sync=()=>{
  name.href=links[0].href;
  for(const [item,source] of shortcuts)item.href=source.href;
 };
 new MutationObserver(sync).observe(links[0],{attributes:true,attributeFilter:['href']});
 sync();
 // The destination owns the accent. Links, history and focus stay native.
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const mark=document.createElement('span');
 mark.className='roof-pulse';
 mark.setAttribute('aria-hidden','true');
 bar.append(mark);
 let pulse,frame;
 function stop(){
  cancelAnimationFrame(frame);
  pulse?.cancel();
 }
 function signal(){
  stop();
  if(reduced.matches||!mark.animate||document.hidden||document.querySelector('dialog[open]'))return;
  frame=requestAnimationFrame(()=>{
   pulse=mark.animate([
    {clipPath:'inset(0 100% 0 0)',opacity:.5},
    {clipPath:'inset(0 0 0 0)',opacity:1,offset:.55},
    {clipPath:'inset(0 0 0 0)',opacity:1,offset:.72},
    {clipPath:'inset(0 0 0 100%)',opacity:0}
   ],{duration:260,easing:'ease-in-out'});
  });
 }
 const root=new URL('../',document.currentScript.src);
 const from=document.referrer&&new URL(document.referrer);
 const navigation=performance.getEntriesByType('navigation')[0];
 if(navigation?.type==='navigate'&&from?.origin===root.origin&&
    from.pathname.startsWith(root.pathname)&&from.pathname!==location.pathname){
  document.addEventListener('DOMContentLoaded',signal,{once:true});
 }
 addEventListener('pageshow',e=>{
  if(e.persisted||navigation?.type==='back_forward')signal();
 });
 addEventListener('pagehide',stop);
 reduced.addEventListener('change',stop);
 addEventListener('hashchange',signal);
 document.addEventListener('click',e=>{
  const button=e.target.closest('button[aria-pressed="false"],button[role="tab"][aria-selected="false"]');
  if(!button||button.closest('dialog')||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  requestAnimationFrame(()=>{
   if(button.matches('[aria-pressed="true"],[aria-selected="true"]'))signal();
  });
 },true);
})();
