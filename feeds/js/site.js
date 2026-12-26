function pick(i){
document.documentElement.classList.toggle('second-team',i===1);
window.renderLeague?.(i);
const coach=document.querySelector('#coach26');
if(coach){coach.hidden=i!==1;coach.parentElement.classList.toggle('three',i===1)}





window.clubTeamLinks?.(i);
document.querySelectorAll('.hero img').forEach((x,n)=>{x.hidden=n!==i;if(!x.hidden){x.loading='eager';x.fetchPriority='high'}});document.querySelectorAll('button[onclick]').forEach((b,n)=>{b.classList.toggle('on',i===n);b.setAttribute('aria-pressed',i===n)});if(document.querySelector('#teams h1 em'))document.querySelector('#teams h1 em').textContent=i?'СТАТУС-2':'СТАТУС';if(document.getElementById("desc"))document.getElementById("desc").textContent=i?'ДУБЛИРУЮЩИЙ СОСТАВ':'ОСНОВНАЯ КОМАНДА';const team=i?'СТАТУС-2':'СТАТУС';
if(document.getElementById('calendar'))document.getElementById('calendar').textContent=team+' · РАСПИСАНИЕ';
if(document.getElementById('league'))document.getElementById('league').textContent='ЗИМНИЙ ЧЕМПИОНАТ / '+(i?'ПЕРВАЯ ЛИГА':'СУПЕРЛИГА');
if(document.getElementById('videos'))document.getElementById('videos').textContent=team+' · ВИДЕО МАТЧЕЙ';
const stories=document.querySelectorAll('[data-history]');
{
 stories.forEach((story,index)=>story.hidden=index!==i);
 const url=new URL(location.href);
 if(i)url.searchParams.set('team','2');
 else if(!document.getElementById('fixtures')||url.searchParams.get('team')!=='1')url.searchParams.delete('team');
 if(location.href!==url.href)history.replaceState(null,'',url);
}
document.querySelectorAll('[data-team-videos]').forEach((panel,index)=>{
 panel.hidden=index!==i;
});
}pick(new URLSearchParams(location.search).get("team")==="2"?1:0)
