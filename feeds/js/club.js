(()=>{
 const base=new URL('../',document.querySelector('script[src$="/club.js"]').src);
 base.href='https://zenio17.github.io/fc-status/';
 const schema=document.createElement('script');
 schema.type='application/ld+json';
 document.head.append(schema);
 const club={'@type':'SportsOrganization',name:'ФК Статус',sport:'Футбол',url:base.href,logo:new URL('images/logo.webp',base).href,location:{'@type':'City',name:'Воронеж'}};
 function update(){
  const graph=[club];
  for(const p of document.querySelectorAll('#grid .player[data-profile]')){
   graph.push({'@type':'Person',name:p.dataset.fullName,affiliation:{'@type':'SportsOrganization',name:club.name},
    sameAs:'https://vmf.rfs.ru/region36/lfl36/profile/'+p.dataset.profile});
  }
  if(document.querySelector('#centre')&&window.clubBoard){
   for(const g of [window.clubBoard.g,window.clubBoard.r]){
    if(!g?.date)continue;
    graph.push({'@type':'SportsEvent',sport:'Футбол',name:g.home+' — '+g.away,
     startDate:g.date+(g.time?'T'+g.time+':00+03:00':''),
     homeTeam:{'@type':'SportsTeam',name:g.home},awayTeam:{'@type':'SportsTeam',name:g.away},
     url:'https://vmf.rfs.ru/region36/lfl36/match/'+g.id});
   }
  }
  for(const game of document.querySelectorAll('#fixtures .game[data-match-id]')){
   const date=game.querySelector('summary small')?.textContent.match(/(\d{2})\.(\d{2})\.(\d{4})(?: · (\d\d:\d\d))?/);
   const names=game.querySelector('summary div')?.textContent.split(' — ');
   if(!date||names?.length!==2)continue;
   graph.push({'@type':'SportsEvent',sport:'Футбол',name:names.join(' — '),
    startDate:date[3]+'-'+date[2]+'-'+date[1]+(date[4]?'T'+date[4]+':00+03:00':''),
    homeTeam:{'@type':'SportsTeam',name:names[0]},awayTeam:{'@type':'SportsTeam',name:names[1]}});
  }
  for(const a of document.querySelectorAll('#rfs-list article a,#channel article')){
   const post=a.querySelector('p')?.textContent.trim();
   const title=a.querySelector('h2')?.textContent||post?.split('\n')[0];
   if(!title)continue;
   graph.push({'@type':'NewsArticle',headline:title,url:a.href||a.querySelector('div:last-child>a')?.href,
    datePublished:a.dataset.published||a.querySelector('time')?.dateTime,image:a.querySelector('img')?.src?.replace(location.origin+location.pathname.split('/').slice(0,-2).join('/')+'/',base.href)});
  }
  schema.textContent=JSON.stringify({'@context':'https://schema.org','@graph':graph});
 }
 update();
 document.addEventListener('calendar-updated',update);
 document.addEventListener('club-board',update);
 for(const list of document.querySelectorAll('#rfs-list,.channel-list,#grid'))new MutationObserver(update).observe(list,{childList:true});
})();
