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
 function open(state){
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
