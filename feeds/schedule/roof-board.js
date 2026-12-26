(()=>{
 const columns=document.querySelector('.matchpage .columns');
 const buttons=[...document.querySelectorAll('.teams-filter button')];
 const teams=[...columns.querySelectorAll('.teamcal')];
 const number=col=>col.querySelector('h2').textContent.trim()==='Статус-2'?2:1;
 let view=new URL(location.href).searchParams.get('team');
 if(!['1','2'].includes(view))view='all';
 function element(tag,cls,text){
  const node=document.createElement(tag);node.className=cls;node.textContent=text;return node;
 }
 function crest(name,t){
  const badge=element('span','team-badge',name.slice(0,2).toUpperCase());
  badge.setAttribute('aria-hidden','true');
  const file=t.rows.find(r=>r.name===name||r.name.startsWith(name+' ('))?.emblem?.split('/').pop();
  const ours=name==='Статус'||name==='Статус-2';
  if(ours||/^[a-f0-9-]+\.(png|jpe?g)$/i.test(file)){
   const img=new Image();img.alt='';
   img.onload=()=>badge.replaceChildren(img);
   img.src=ours?'../images/logo.webp':'../images/opponents/'+file;
  }
  return badge;
 }
 function feature(box,t){
  if(!box||box.classList.contains('spotlight'))return;
  const title=box.querySelector('strong'),meta=box.querySelector('small');
  const names=title.textContent.split(' — ').map(n=>n.trim());
  if(names.length!==2)return;
  const parts=meta.textContent.split(' · ');
  const time=parts.length>2?parts.pop():'';
  meta.textContent=parts.join('   /   ');
  box.classList.add('spotlight');
  const sides=names.map(n=>{
   const side=element('span','fixture-side',n);
   side.prepend(crest(n,t));return side;
  });
  const kick=element('span','kickoff',time&&time.includes(':')?time:'VS');
  if(time)kick.append(element('span','timezone',time.includes(':')?'МСК':time));
  title.replaceChildren(sides[0],kick,sides[1]);
 }
 function score(el,team){
  const row=el.querySelector('summary'),pair=row.querySelector('div');
  if(!pair||pair.classList.contains('pairing'))return;
  const names=pair.textContent.split(' — ').map(n=>n.trim());
  const score=row.querySelector('b').textContent.trim().match(/^(\d+)\s*:\s*(\d+)$/);
  const index=names.indexOf(team);
  if(!score||names.length!==2||index<0)return;
  const diff=Number(score[1+index])-Number(score[2-index]);
  const result=diff>0?'win':diff<0?'loss':'draw';
  pair.className='pairing';
  // Keep the original textContent for the existing match lookup on refresh.
  pair.replaceChildren(element('span','home-name',names[0]),element('span','separator',' — '),element('span','away-name',names[1]));
  row.dataset.result=result;
  row.append(element('span','verdict',{win:'Победа',draw:'Ничья',loss:'Поражение'}[result]));
  if(el.dataset.matchId==='6afda7bbfd0eed8455d1dafa')el.id='status2-ruskon';
 }
 function display(){
  columns.classList.toggle('single',view!=='all');
  for(const col of teams)col.hidden=view!=='all'&&Number(view)!==number(col);
  for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.view===view));
 }
 function decorate(){
  for(const col of teams){
   const t=snapshot[number(col)-1];
   feature(col.querySelector(':scope > .fixture'),t);
   for(const game of col.querySelectorAll('.game'))score(game,t.team);
  }
  display();
 }
 function select(value,keepHash=false){
  view=value;
  const url=new URL(location.href);
  if(value==='all')url.searchParams.delete('team');else url.searchParams.set('team',value);
  if(!keepHash)url.hash='';
  history.replaceState(history.state,'',url);
  pick(value==='2'?1:0);
  history.replaceState(history.state,'',url);
  document.dispatchEvent(new Event('video-filter'));
  display();
 }
 function reveal(){
  const target=document.getElementById(location.hash.slice(1));
  const col=target?.closest('.teamcal');
  if(!col)return;
  if(col.hidden)select(String(number(col)),true);
  if(target.matches('details'))target.open=true;
  const archive=target.parentElement.closest('details');
  if(archive)archive.open=true;
  target.scrollIntoView({block:'start'});
 }
 buttons.forEach(b=>b.onclick=()=>select(b.dataset.view));
 document.addEventListener('calendar-updated',decorate);
 window.addEventListener('hashchange',reveal);
 decorate();reveal();
})();
