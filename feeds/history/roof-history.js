(()=>{
 const historyPanels=document.querySelectorAll('[data-history]');
 for(const panel of historyPanels){
  const jump=panel.querySelector('.jump');
  const sections=[...panel.querySelectorAll('.season')];
  const options=Array.from(jump.querySelector('select').options);
  const rail=document.createElement('nav');
  rail.className='season-rail';
  rail.setAttribute('aria-label','Сезоны и кубки');
  jump.after(rail);
  function highlight(target){
   for(const link of rail.children){
    if(link.hash==='#'+target.id)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
   }
  }
  for(const section of sections){
   const link=document.createElement('a');
   const chapter=section.querySelector('.chapter'), title=section.querySelector('h2');
   const photo=section.querySelector('.shots img');
   title.id=section.id+'-result';
   section.setAttribute('role','region');
   section.setAttribute('aria-label',[...chapter.children].map(x=>x.textContent).join(' · ')+' · '+title.textContent);
   link.href='#'+section.id;
   const picture=new Image();if(Number(photo.getAttribute('height'))>Number(photo.getAttribute('width')))picture.className='vertical';picture.src=photo.src;picture.alt='';picture.loading='lazy';picture.decoding='async';
   const label=document.createElement('strong'),league=document.createElement('span'),result=document.createElement('b');
   label.textContent=chapter.querySelector('small').textContent;
   league.textContent=chapter.querySelector('span').textContent;
   result.textContent=title.textContent;
   link.append(picture,label,league,result);
   if(result.textContent==='1-е место'){
    link.className='gold-season';
    section.classList.add('gold-season');
    const fact=document.createElement('aside');
    fact.className='season-fact';
    const award=document.createElement('b');award.textContent='Чемпионы · '+league.textContent;
    const record=document.createElement('span');
    record.textContent=section.id==='b12'?'17 матчей без поражений · 87 голов':'35 очков за 14 туров · победа 4:1 в решающей игре';
    fact.append(award,record);
    title.after(fact);
   }
   link.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
    e.preventDefault();go(section);
   });
   rail.append(link);
  }
  rail.addEventListener('keydown',e=>{
   const index=Array.from(rail.children).indexOf(e.target);
   const target={Home:0,End:sections.length-1,ArrowRight:index+1,ArrowLeft:index-1}[e.key];
   if(target===undefined)return;
   e.preventDefault();rail.children[target]?.focus();
  });
  jump.querySelector('select').addEventListener('change',e=>{
   const target=document.getElementById(e.target.value);
   if(target)highlight(target);
  },true);
  const latest=document.createElement('button');
  latest.type='button';
  latest.textContent='К последнему сезону ↓';
  latest.onclick=()=>go(sections.at(-1));
  jump.append(latest);
  function go(target){
   highlight(target);
   target.tabIndex=-1;
   target.focus({preventScroll:true});
   target.scrollIntoView({block:'start'});
  }
  sections.forEach((season,index)=>{
   const controls=document.createElement('div');
   controls.className='season-steps';
   for(const direction of [-1,1]){
    const target=sections[index+direction];
    if(!target)continue;
    const label=options.find(opt=>opt.value===target.id)?.textContent;
    const button=document.createElement('button');
    button.type='button';
    button.textContent=direction<0?'← Назад':'Далее →';
    button.title=label||'';
    button.setAttribute('aria-label',button.textContent+' '+(label||''));
    button.onclick=()=>go(target);
    controls.append(button);
   }
   const up=document.createElement('button');
   up.textContent='Все сезоны ↑';up.type='button';
   up.onclick=()=>{jump.querySelector('select').focus({preventScroll:true});jump.scrollIntoView({block:'center'})};
   controls.insertBefore(up,controls.children[index?1:0]||null);
   season.append(controls);
  });
  const team=panel===historyPanels[1]?'Статус-2':'Статус';
  for(const a of panel.querySelectorAll('.game-link')){
   const names=Array.from(a.querySelectorAll('span'),s=>s.textContent.trim());
   const side=names.indexOf(team);
   const goals=a.querySelector('b')?.textContent.trim().match(/^(\d+)\s*:\s*(\d+)$/);
   if(side<0||side>1||!goals)continue;
   const difference=Number(goals[1+side])-Number(goals[2-side]);
   const result=document.createElement('small');
   result.className='result-tag';
   result.textContent=difference>0?'Победа':difference<0?'Поражение':'Ничья';
   a.dataset.result=difference>0?'win':difference<0?'loss':'draw';
   a.querySelector('time').append(result);
  }
 }
})();

// The source belongs to the enlarged photograph, not the season grid.
document.addEventListener('click',event=>{
 const img=event.target.closest('figure img');
 if(!img)return;
 const link=document.getElementById('photo-source');
 const url=img.closest('figure').dataset.publication;
 link.hidden=!url;
 if(url)link.href=url;
 else link.removeAttribute('href');
},true);
