(()=>{
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const logo=$('.brand img');
function add(parent,tag,cls){
 const el=document.createElement(tag);el.className=cls;parent.append(el);return el;
}
function once(id){
 try{if(sessionStorage.getItem(id))return false;sessionStorage.setItem(id,'1')}catch{}
 return true;
}
function run(el,frames,duration,delay=0){
 if(!reduced)return el.animate(frames,{duration,delay,easing:'ease-out',fill:'backwards'});
}
function celebrate(){
 if(reduced)return;
 for(let i=0;i<56;i++){
  const c=add(document.body,'i','fc-confetti');
  c.style.left=Math.random()*100+'vw';c.style.background=['#ffc24b','#fff1bb','#e39018'][i%3];
  c.animate([{transform:'translateY(-20px)'},{transform:'translate('+Math.random()*90+'px,100vh) rotate(710deg)',opacity:.1}],{duration:1300+Math.random()*1200,delay:Math.random()*480,fill:'both'}).onfinish=()=>c.remove();
 }
}
window.clubConfetti=celebrate;
function toast(el){
 run(el,[{opacity:0,scale:.8},{opacity:1,scale:1}],330);
 setTimeout(()=>{run(el,[{opacity:1},{opacity:0}],320);setTimeout(()=>el.remove(),300)},2100);
}
const home=$('#teams');
if($('.archive .timeline')&&!reduced){
 const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   reveal.unobserve(entry.target);
   run(entry.target,[{opacity:0,translate:'0 26px'},{opacity:1,translate:'0 0'}],550);
   entry.target.querySelectorAll('figure').forEach((photo,i)=>run(photo,[{rotate:(i%2?3:-3)+'deg',scale:.91},{rotate:'0deg',scale:1}],660,i*70));
  }
 });
 all('.archive .season').forEach(s=>reveal.observe(s));
 function scroll(){
  const line=$('[data-history]:not([hidden]) .timeline');if(!line)return;
  const r=line.getBoundingClientRect(),k=Math.min(1,Math.max(0,(innerHeight*.45-r.top)/r.height));
  line.style.setProperty('--trail',k*100+'%');line.style.setProperty('--spin',k*1800+'deg');
 }
 addEventListener('scroll',scroll,{passive:true});addEventListener('resize',scroll);
 document.addEventListener('click',scroll);scroll();
}
let clockId,lastTable='',lastPair='';
function board({t,g,r}){
 if($('#standings')){
  const rows=all('#standings tbody tr'),rank=rows.indexOf($('#standings .ours'))+1;
  const id='fc-place-'+t.id;
  const fingerprint=t.id+JSON.stringify(t.rows);
  if(lastTable!==fingerprint){
   lastTable=fingerprint;
   rows.forEach((row,i)=>{run(row,[{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0'}],350,i*38)});
   run($('#standings .ours'),[{backgroundColor:'#fff5cc'},{backgroundColor:'#f9be49'}],950,180);
  }
  try{
   const prev=JSON.parse(localStorage.getItem(id));
   const rise=prev&&prev.rank===rank?prev.rise:prev?prev.rank-rank:0;
   if(rise>0){
    const badge=add($('#standings .ours th'),'span','');badge.textContent=' ↑'+rise;badge.style.color='#185321';badge.title='Подъём с предыдущей позиции';
   }
   localStorage.setItem(id,JSON.stringify({rank,rise}));
  }catch{}
 }
 if(!home)return;
 clearInterval(clockId);
 const link=$('#match-strip a');
 if(link&&g){
  const title=link.querySelector('strong');
  title.replaceChildren();title.className='duel';
  [g.home,'VS',g.away].forEach((s,i)=>{
   const part=add(title,'span',i===1?'versus':'');part.textContent=s;
   if(i!==1){
    const url=s===t.team?logo.src:t.rows.find(row=>row.name.trim()===s)?.emblem;
    if(url&&/^(https:|http:\/\/127\.0\.0\.1|file:)/.test(url)){
     const badge=new Image();badge.alt='';badge.onerror=()=>badge.remove();
     if(s===t.team)badge.className='club-crest';
     badge.src=url;part.prepend(badge);
    }
   }
   if(lastPair!==g.id)run(part,[{opacity:0,translate:(i-1)*26+'px 0'},{opacity:1,translate:'0 0'}],470,i*90);
  });
  lastPair=g.id;
  if(g.date&&g.time&&!g.live){
   const start=Date.parse(g.date+'T'+g.time+':00+03:00');
   const clock=add(link,'div','vclock');
   const units=['дни','часы','мин','сек'].map(label=>{
    const unit=add(clock,'span','');unit.append(document.createTextNode(''));add(unit,'i','').textContent=label;return unit;
   });
   function tick(){
    const sec=Math.ceil((start-Date.now())/1000);
    if(!(sec>0)){clock.textContent='По расписанию матч начался';clearInterval(clockId);return}
    const day=new Date(Date.now()+10800000).toISOString().slice(0,10);
    if(day===g.date)link.querySelector('small').textContent='MATCH DAY · Сегодня';
    [Math.floor(sec/86400),Math.floor(sec/3600)%24,Math.floor(sec/60)%60,sec%60].forEach((n,i)=>{
     const v=String(n).padStart(2,'0'),el=units[i];
     if(el.firstChild.data!==v){el.firstChild.data=v;run(el,[{transform:'perspective(140px) rotateX(-58deg)'},{transform:'none'}],260)}
    });
   }
   clockId=setInterval(tick,1000);tick();
  }
 }
 if(!r)return;
 const diff=(r.score[0]-r.score[1])*(r.home===t.team?1:-1);
 if(diff>0){
  const label=$('#match-strip a:nth-child(2) small');if(label){label.textContent='Победа · '+t.team;label.className='victory';}
  if(!document.getElementById('centre')&&!reduced&&once('won-'+r.id)){
   const showVictory=()=>{
   if(window.clubBoard.r?.id!==r.id)return;
   const win=add(document.body,'div','fc-toast');
   add(win,'img','').src=logo.src;win.append('ПОБЕДА! '+r.score.join(' : '));
   add(win,'small','').textContent=r.home+' — '+r.away;celebrate();toast(win);
   };
   setTimeout(showVictory,100);
  }
 }
}
window.paintClubBoard=board;
if(window.clubBoard)board(window.clubBoard);
})();


