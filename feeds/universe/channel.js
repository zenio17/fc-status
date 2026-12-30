(()=>{
 const block=document.querySelector('#channel'),list=block.querySelector('.channel-list'),more=block.querySelector('button');
 const fmt=new Intl.DateTimeFormat('ru-RU',{dateStyle:'long',timeStyle:'short',timeZone:'Europe/Moscow'});
 const add=(parent,tag,text)=>{
  const el=document.createElement(tag);
  if(text)el.textContent=text;
  parent.append(el);
  return el;
 };
 function link(parent,url,text){
  const a=add(parent,'a',text);
  a.href=url;a.target='_blank';a.rel='noopener noreferrer';
  return a;
 }
 let items=[],shown=0;
 function next(amount=5){
  for(const post of items.slice(shown,shown+amount)){
   const url='https://t.me/fcstatus/'+post.id;
   const card=add(list,'article');card.id='post-'+post.id;
   const photos=add(card,'div');
   if(!post.media.length)photos.hidden=true;
   post.media.forEach(([file,video],i)=>{
    const src='channel/'+file;
    const a=link(photos,video?url:src);
    const img=add(a,'img');
    img.loading='lazy';img.src=src;
    img.alt=video?'Обложка видео':'Фото ФК Статус · '+(i+1);
    if(video)add(a,'span','▶ Смотреть в Telegram');
   });
   const copy=add(card,'div');
   add(copy,'time',fmt.format(new Date(post.date))).dateTime=post.date;
   const body=add(copy,'p');
   for(const [text,href] of post.parts){
    if(/^https?:\/\//i.test(href))link(body,href,text);
    else body.append(text);
   }
   link(copy,url,'Оригинал в Telegram ↗');
   shown++;
  }
  more.hidden=shown>=items.length;
  block.hidden=false;
 }
 more.onclick=()=>next();
 let busy=false;
 async function refresh(){
  if(document.hidden||busy)return;
  busy=true;
  try{
   const res=await fetch('channel.json',{cache:'no-store'});
   if(!res.ok)return;
   const data=await res.json();
   if(!Array.isArray(data)||!data.length||JSON.stringify(items)===JSON.stringify(data))return;
   const anchor=[...list.children].find(el=>el.getBoundingClientRect().bottom>80);
   const y=anchor?.getBoundingClientRect().top;
   const id=items[[...list.children].indexOf(anchor)]?.id;
   const target=/^#post-(\d+)$/.exec(location.hash);
   const required=target?data.findIndex(p=>String(p.id)===target[1])+1:0;
   const limit=items.length?shown+Math.max(0,data.length-items.length):Math.max(5,required);
   const first=!items.length;
   items=data;shown=0;list.replaceChildren();next(limit);
   if(first&&/^#post-\d+$/.test(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView();
   const same=list.children[items.findIndex(x=>x.id===id)];
   if(same&&y<80)window.scrollBy(0,same.getBoundingClientRect().top-y);
  }catch{ /* Keep the last complete feed. */ }
  finally{busy=false}
 }
 refresh();
 setInterval(refresh,15*60000);
 document.addEventListener('visibilitychange',refresh);
})();