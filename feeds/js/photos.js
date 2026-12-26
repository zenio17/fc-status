(()=>{
 const selector='figure img, .hero img';
 let viewer=document.querySelector('dialog:not(#profile):not(#penalty)');
 function open(img,src){
  if(!viewer){
   viewer=document.createElement('dialog');
   viewer.innerHTML='<img alt=""><button type="button" aria-label="Закрыть фотографию">×</button>';
   document.body.append(viewer);
  }
  viewer.classList.add('photo-view');
  viewer.classList.toggle('adminZoom',!!img.closest('#admin'));
  viewer.setAttribute('aria-label','Просмотр фотографии');
  const full=viewer.querySelector('img');
  full.src=src||img.currentSrc||img.src;
  full.alt=img.alt;
  viewer.onclick=e=>{if(e.target===viewer||e.target.closest('button'))viewer.close()};
  const opener=img.closest('a,button')||img;
  viewer.addEventListener('close',()=>opener.focus({preventScroll:true}),{once:true});
  viewer.showModal();
 }
 for(const img of document.querySelectorAll(selector)){
  if(img.closest('a,button'))continue;
  img.tabIndex=0;
  img.setAttribute('role','button');
  if(!img.alt)img.setAttribute('aria-label','Увеличить фотографию');
  img.setAttribute('aria-haspopup','dialog');
  img.onclick=()=>open(img);
  img.onkeydown=e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();img.click()}
  };
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('main a[href]');
  if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  const img=a.querySelector('img');
  const url=new URL(a.href);
  if(!img||url.origin!==location.origin||!/[.](webp|jpe?g|png|avif)$/i.test(url.pathname))return;
  e.preventDefault();
  open(img,a.href);
 });
})();
