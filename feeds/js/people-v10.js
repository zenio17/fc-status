// Номера «Статуса» · сетка 24 × 40
const statusDigits=[
'M0 6 15 0 24 4V35L17 40H5L0 36ZM7 11V33H17V8Z',
'M2 6 16 0H20V33H24V40H0V33H12V10L2 14Z',
'M0 6 15 0 24 4V19L7 30V33H24V40H0V26L17 15V8L7 12V16H0Z',
'M0 6 15 0 24 4V17L20 20 24 23V35L17 40H0V33H17V24H6V17H17V8L0 14Z',
'M2 6 10 3 7 22H14V1L21 4V22H24V29H21V40H14V29H0V23Z',
'M0 6 15 0 24 4V10L15 7 7 11V17H19L24 22V35L17 40H0V33H17V24H0Z',
'M0 6 15 0 24 4V10L15 7 7 11V17H19L24 21V35L17 40H5L0 36ZM7 24V33H17V24Z',
'M0 6 15 0 24 4V10L12 40H4L16 8 0 14Z',
'M0 6 15 0 24 4V17L20 20 24 23V35L17 40H5L0 36V23L4 20 0 17ZM7 11V17H17V8ZM7 24V33H17V24Z',
'M0 6 15 0 24 4V35L17 40H0V33H17V24H5L0 20ZM7 11V17H17V8Z'
];
function shirtNumber(el,value){
 const digits=String(value);
 el.textContent=digits;
 el.setAttribute('aria-label','Номер '+digits);
 if(!/^\d{1,3}$/.test(digits))return;
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 '+(digits.length*28-4)+' 40');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('fill','currentColor');
 svg.setAttribute('fill-rule','evenodd');
 for(const [i,d] of [...digits].entries()){
  const path=document.createElementNS(ns,'path');
  path.setAttribute('d',statusDigits[d]);
  path.setAttribute('transform','translate('+i*28+' 0)');
  svg.append(path);
 }
 el.replaceChildren(svg);
}
let portraitTurn=0,activeProfile;
function cancelProfile(){
 activeProfile?.abort();
 activeProfile=null;
 ++portraitTurn;
}
function watchPortrait(frame){
 const img=frame.querySelector('img');
 if(!img)return;
 const ready=()=>frame.classList.remove('waiting-photo');
 function failed(){ready();img.remove();frame.classList.add('missing-photo')}
 frame.classList.add('waiting-photo');
 img.onload=ready;img.onerror=failed;
 if(img.complete)img.naturalWidth?ready():failed();
}
function movePortrait(from,to,update){
 const turn=++portraitTurn;
 if(!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches||!from.isConnected||!to.isConnected)return update();
 const a=from.querySelector('.portrait'),b=to.querySelector('.portrait');
 a.style.viewTransitionName='shirt';
 const transition=document.startViewTransition(()=>{
  a.style.viewTransitionName='';
  if(turn!==portraitTurn)return;
  update();
  b.style.viewTransitionName='shirt';
 });
 transition.finished.finally(()=>{if(turn===portraitTurn)a.style.viewTransitionName=b.style.viewTransitionName=''});
}
function pick(i){
cancelProfile();
const profile=document.getElementById('profile');
if(profile?.open)profile.close();
const game=document.getElementById('people-game');
if(game){
 game.src=i?'../images/history/76170.jpg':'../images/history/53691.jpg';
 game.alt=i?'Статус-2 · Вторая лига, зима 2024/25':'Статус · Суперлига, зима 2023/24';
 game.nextElementSibling.textContent=game.alt;
}
const url=new URL(location.href);
if(i)url.searchParams.set('team','2');else url.searchParams.delete('team');
if(url.href!==location.href)history.replaceState(history.state,'',url);
window.renderLeague?.(i);
const coach=document.querySelector('#coach26');
if(coach){coach.hidden=i!==1;coach.parentElement.classList.toggle('three',i===1)}
const base='https://vmf.rfs.ru/region36/lfl36/';

if(document.querySelector('#grid'))draw(i,base);


window.clubTeamLinks?.(i);
document.querySelectorAll('.hero img').forEach((x,n)=>x.hidden=n!==i);document.querySelectorAll('button[onclick]').forEach((b,n)=>{b.classList.toggle('on',i===n);b.setAttribute('aria-pressed',i===n)});if(document.querySelector('em'))document.querySelector('em').textContent=i?'СТАТУС-2':'СТАТУС';if(document.getElementById("desc"))document.getElementById("desc").textContent=i?'ДУБЛИРУЮЩИЙ СОСТАВ':'ОСНОВНАЯ КОМАНДА';const team=i?'СТАТУС-2':'СТАТУС';
if(document.getElementById('calendar'))document.getElementById('calendar').textContent=team+' · РАСПИСАНИЕ';
if(document.getElementById('league'))document.getElementById('league').textContent='ЗИМНИЙ ЧЕМПИОНАТ / '+(i?'ПЕРВАЯ ЛИГА':'СУПЕРЛИГА');
if(document.getElementById('videos'))document.getElementById('videos').textContent=team+' · ВИДЕО МАТЧЕЙ';
if(document.getElementById("cards"))document.getElementById("cards").innerHTML=(i?[['Амбассадор – Статус-2','d787272a142378c12f5f8e6507ee26dc'],['Статус-2 – Коршево','cb3419d41606e7117f1c6ef22a54a050'],['Статус-2 – Old School','d6466f8b68aec93b651906c0f4368710'],['Статус-2 – Котоffей','639e2419828c5ea0a1f14c54d6cedb6b']]:[['Статус – Воронеж-Оил','fe0ef979b8ffd3a83c144b1463a4c09b'],['Статус – HALFBACK','e3cf61ac42461f627b5674b205d57c1c'],['Статус – Богучар','edae2277b52fd471ab514f6026122026'],['Статус – ПерфоГрад','3fdc62bb0be7b2e80ba04e490e4e00b7'],['Статус – Воронеж-Оил','2facda6ccdae59cb7b7f9f964eccc35c']]).map(([n,id],j)=>'<a href="https://rutube.ru/video/'+id+'/"><small>'+(j>=(i?2:1)?'ЛЕТНИЙ':'ЗИМНИЙ')+' ЧЕМПИОНАТ</small><h3>'+n+'</h3>▶ &nbsp; Смотреть на RUTUBE ↗</a>').join('')}pick(new URLSearchParams(location.search).get("team")==="2"?1:0)
function draw(i,base){
const coach=document.getElementById('coach26');
const $=q=>document.querySelector(q),q=$('input'),filter=$('select'),grid=$('#grid'),modal=$('#profile'),team=i?'Статус-2':'Статус',league=i?'Первая лига':'Суперлига';
q.value=filter.value='';
$('#sTitle').textContent=team.toUpperCase()+' · ФУТБОЛИСТЫ';
const active=squads[i].filter(x=>!x.archived);
$('#season').textContent=league+' · Зимний чемпионат 8×8 · В заявке: '+active.length+' · РФС, 18.12.2026';
filter.querySelector('[value="archive"]')?.remove();
if(active.length<squads[i].length)filter.add(new Option('Вне текущей заявки','archive'));
function render(){
if(activeProfile&&!modal.open)cancelProfile();
grid.replaceChildren();
for(const x of squads[i]){
if(!!x.archived!==(filter.value==='archive'))continue;
if(!((x.last+' '+x.name).toLowerCase().replaceAll('ё','е').includes(q.value.trim().toLowerCase().replaceAll('ё','е'))) || filter.value&&!x.archived&&filter.value!==x.pos)continue;
const button=document.createElement('button');
button.className='player';button.dataset.profile=x.id;
const coachProfile=coach?.dataset.profileId===x.id;
button.dataset.fullName=coachProfile?coach.querySelector('b').textContent:x.name+' '+x.last;button.setAttribute('aria-haspopup','dialog');
button.innerHTML='<div class="portrait">'+(x.photo?'<img loading="lazy" decoding="async" alt="" src="'+(x.photo.startsWith("data:")?x.photo:"../images/players/"+x.photo)+'">':x.name[0]+x.last[0])+(x.num?'<span>№ '+x.num+'</span>':'')+'</div><div class="bio"><small>'+(x.last==='Хромин'&&x.name==='Михаил'&&i?'Защитник · играющий тренер':x.pos)+'</small>'+x.name+' '+x.last+'</div>';
const badge=button.querySelector('.portrait span');
if(badge)shirtNumber(badge,x.num);
button.querySelector('.portrait').dataset.initials=x.name[0]+x.last[0];
watchPortrait(button.querySelector('.portrait'));
button.onclick=()=>{
cancelProfile();
const request=activeProfile=new AbortController();
modal.innerHTML='<button aria-label="Закрыть">×</button>'+button.innerHTML+'<div class="summary"><section class="career"></section><a href="'+base+'profile/'+x.id+'" target="_blank" rel="noopener">Профиль на сайте РФС ↗</a></div>';
if(coachProfile){
 const bio=modal.querySelector('.bio');
 bio.lastChild.textContent=button.dataset.fullName;
}
const close=()=>{
 if(request.signal.aborted)return;
 request.abort();
 movePortrait(modal,button,()=>{
  modal.close();if(button.isConnected)button.focus({preventScroll:true});
 });
};
modal.onclose=()=>{if(!modal.open)request.abort()};
modal.querySelector('button').onclick=close;
modal.oncancel=e=>{e.preventDefault();close()};
modal.querySelector('.bio').id='profile-name';
watchPortrait(modal.querySelector('.portrait'));
movePortrait(button,modal,()=>{
 if(request.signal.aborted||!button.isConnected)return;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 showCareer(modal.querySelector('.career'),x.id,request.signal);
});
};
applyClubPortraitFrame(button.querySelector('.portrait'));
grid.append(button)}
const count=grid.children.length;
$('#roster-count').textContent=q.value||filter.value?'Найдено: '+count:'';
if(!count)grid.textContent='Игроки не найдены';
}q.oninput=filter.onchange=render;render()}
