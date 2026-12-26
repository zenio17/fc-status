(()=>{
 const source=new URL('../video/matches.json',document.currentScript.src);
 // Offline fallback
 let items=[
  {
    "match": "6afda594fd0eed7ca7d1d588",
    "video": "ffa8a741b21fb60f762894da71c6db36"
  },
  {
    "match": "6afda7bbfd0eed8455d1dafa",
    "video": "3cbfd2b673ee6e95cb930364a6ef4f13"
  },
  {
    "match": "6afda594fd0eed0557d1d564",
    "video": "b285c562074e49d4ba13f52e954d9921"
  },
  {
    "match": "6afda7bbfd0eed0279d1dad7",
    "video": "a6a292cdc4a8977cf0ea0899ae5b353d"
  },
  {
    "match": "6afda594fd0eedbb89d1d558",
    "video": "e1def826e522ff9b811cc6698f825480"
  },
  {
    "match": "6afda7bbfd0eed38efd1dacc",
    "video": "8622c4d91feb04d65a673b15d9d1db3b"
  },
  {
    "match": "6afda7bbfd0eedaf93d1db09",
    "video": "d787272a142378c12f5f8e6507ee26dc"
  },
  {
    "match": "6afda5d8fd0eedfb08d1d694",
    "video": "fe0ef979b8ffd3a83c144b1463a4c09b"
  },
  {
    "match": "6afda795e05ee052a76b663f",
    "video": "cb3419d41606e7117f1c6ef22a54a050"
  },
  {
    "match": "6afda583e05ee06ffc6b6313",
    "video": "5d9564bb39a85fe9bd971d57c07c7c55"
  }
];
 function show(){
  const videos=new Map(items.map(x=>[x.match,x.video]));
  for(const game of document.querySelectorAll('#fixtures .game')){
   const summary=game.querySelector('summary');
   const old=game.querySelector('a[href^="https://rutube.ru/video/"]');
   const id=videos.get(game.dataset.matchId)||game.dataset.replay;
   if(!old&&!id)continue;
   const link=old||document.createElement('a');
   if(id)link.href='https://rutube.ru/video/'+id+'/';
   link.target='_blank';
   link.rel='noopener';
   link.className='match-replay';
   link.textContent='▶ Видео ↗';
   link.setAttribute('aria-label','Видео матча '+summary.querySelector('div').textContent+' на RUTUBE');
   if(link.parentElement!==game)summary.after(link);
   const meta=summary.querySelector('small');
   if(meta&&!meta.querySelector('.video-note')){
    const note=document.createElement('span');note.className='video-note';
    note.textContent=' · ▶ Видео';meta.append(note);
   }
  }
 }
 show();
 let last=0;
 async function check(){
  if(document.hidden)return;
  try{
   const r=await fetch(source,{cache:'no-store'});
   if(!r.ok)return;
   const data=await r.json();
   if(last===data.updated)return;
   items=data.items.filter(x=>/^[a-f0-9]{32}$/.test(x.video)&&/^[a-f0-9]{24}$/.test(x.match));
   last=data.updated;
   show();highlights();

  }catch{ /* Existing cards and archive remain available offline. */ }
 }
 function highlights(){
  const target=document.getElementById('recordings');
  if(!target)return;
  const team=new URLSearchParams(location.search).get('team')==='2'?1:0;
  const list=[...document.querySelectorAll('.game .match-replay')];
  const recent=list.filter(a=>a.closest('.game').dataset.matchId&&a.closest('.teamcal').querySelector('h2').textContent.trim()===(team?'Статус-2':'Статус'));
  const links=recent.slice(0,4).map(a=>{
   const link=document.createElement('a');link.href=a.href;link.target='_blank';link.rel='noopener';
   link.textContent=a.closest('.game').querySelector('summary div').textContent+' ↗';return link
  });
  target.querySelector('div').replaceChildren(...(links.length?links:['Записи доступны рядом с результатами в архиве.']));
 }
 const reveal=()=>{if(location.hash==='#recordings'){const target=document.getElementById('recordings');target.open=true;target.scrollIntoView()}};
 addEventListener('hashchange',reveal);addEventListener('load',reveal);
 highlights();
 document.addEventListener('video-filter',highlights);
 document.addEventListener('calendar-updated',()=>{show();highlights()});
 document.addEventListener('visibilitychange',check);
 setInterval(check,900000);
 check();
})();
