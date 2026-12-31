(()=>{
 const host=document.getElementById('points');
 const svgNS='http://www.w3.org/2000/svg';
 let previous='';
 function series(team,games){
  const byId=new Map(team.games.map(g=>[g.id,g]));
  for(const g of games){
   if(g.league!==team.id||!g.score||g.live)continue;
   byId.set(g.id,g);
  }
  const byRound=new Map();
  for(const g of byId.values()){
   const n=parseInt(g.round,10);
   if(![g.home,g.away].includes(team.team)||!Number.isInteger(n)||n<1)continue;
   if(!byRound.has(n))byRound.set(n,[]);
   byRound.get(n).push(g);
  }
  let total=0;
  const rows=[];
  // Never draw through a postponed game, a missing round or an ambiguous fixture.
  for(let n=1;byRound.has(n);n++){
   const games=byRound.get(n),g=games[0];
   if(games.length!==1||g.live||!Array.isArray(g.score)||g.score.length!==2||
      !g.score.every(s=>Number.isInteger(s)&&s>=0)||!/^[a-f0-9]{24}$/.test(g.id))break;
   const [a,b]=g.score;
   const delta=a===b?1:(a>b)===(g.home===team.team)?3:0;
   total+=delta;rows.push({n,id:g.id,total,delta,match:g.home+' '+a+':'+b+' '+g.away});
  }
  return rows;
 }
 window.showClubPoints=(team,games)=>{
  const rows=series(team,games);
  const key=JSON.stringify([team.id,team.title,rows]);
  if(key===previous)return;
  previous=key;host.replaceChildren();host.hidden=!rows.length;
  if(!rows.length)return;
  const title=document.createElement('h2');title.textContent='Очки по турам';title.id='points-title';
  const sub=document.createElement('p');sub.textContent=team.team+' · '+team.title+' · по результатам матчей';
  const viewport=document.createElement('div');viewport.className='points-scroll';
  const chart=document.createElement('div');chart.className='points-chart';
  chart.style.minWidth=rows.length*46+'px';
  const path=document.createElementNS(svgNS,'svg');path.setAttribute('viewBox','0 0 '+rows.length*100+' 100');
  path.setAttribute('preserveAspectRatio','none');path.setAttribute('aria-hidden','true');
  const line=document.createElementNS(svgNS,'polyline');line.setAttribute('vector-effect','non-scaling-stroke');
  const max=Math.max(3,rows.at(-1).total);
  const y=r=>100-100*r.total/max;
  line.setAttribute('points',rows.map((r,i)=>(100*i+50)+','+y(r)).join(' '));
  path.append(line);chart.append(path);
  const hint=document.createElement('p');hint.className='points-hint';
  function explain(r){hint.textContent=r.n+' тур · '+r.match+' · +'+r.delta+' → протокол РФС'}
  explain(rows.at(-1));
  for(const r of rows){
   const a=document.createElement('a');a.target='_blank';a.rel='noopener';
   a.href='https://vmf.rfs.ru/region36/lfl36/match/'+r.id;
   a.setAttribute('aria-label',r.n+' тур. '+r.match+'. Очков накоплено: '+r.total+'. Протокол РФС');
   a.style.setProperty('--pos',y(r)+'px');
   const val=document.createElement('b');val.textContent=r.total;
   const round=document.createElement('span');round.textContent=r.n;
   a.append(val,round);a.onpointerenter=a.onfocus=()=>explain(r);
   chart.append(a);
  }
  chart.onpointerleave=()=>{if(!chart.contains(document.activeElement))explain(rows.at(-1))};
  chart.onfocusout=e=>{if(!chart.contains(e.relatedTarget))explain(rows.at(-1))};
  viewport.append(chart);host.append(title,sub,viewport,hint);
  viewport.scrollLeft=viewport.scrollWidth;
 };
})();
