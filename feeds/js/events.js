function readMatchEvents(data,g){
 const {state,scores}=data;
 if(Array.isArray(data.events))data={events:data.events.find(x=>x.type==='events')};
 if(data.events?.matchId!==g.id) return null;
 const list=[];
 for(const [side,key] of ['home','away'].entries()){
  const group=data.events.data[key];
  for(const kind of ['goal','yc','rc'])for(const x of group[kind]||[]){
   const minute=typeof x.minute==='string'&&/^\d+$/.test(x.minute)?Number(x.minute):x.minute;
   if(!Number.isInteger(minute)||minute<0)return null;
   const type=x.missedPenalty?'miss':x.owngoal?'own':kind;
   list.push({side,type,minute,extra:Number(x.addon)||0,
    player:x.player?.surname?.trim()||'',pass:x.assistant?.surname?.trim()||''});
  }
 }
 // The final event sheet can omit an own goal recorded by the live scorer.
 const board=g.score;
 if(board&&state?.finished&&state.matchId===g.id&&!consistentScore(list,board)){
  const own=missingOwnGoal(list,state,scores?.full,board);
  if(own&&consistentScore([...list,own],board))list.push(own);
 }
 return list.sort((a,b)=>a.minute-b.minute||a.extra-b.extra);
}
function missingOwnGoal(list,state,full,board){
 // The live log groups goals by beneficiary. The sheet groups them by player.
 const sides=['home','away'];
 const unmatched=list.filter(x=>x.type==='goal'||x.type==='own');
 if(unmatched.length+1!==board[0]+board[1])return;
 let own;
 for(const [side,key] of sides.entries()){
  const goals=state.events?.[key];
  if(full?.[key]!==board[side]||state.score?.[key]!==board[side]||
     !Array.isArray(goals)||goals.length!==board[side])return;
  for(const x of goals){
   if(x.type!=='goal'||x.missedPenalty||!Number.isInteger(x.minute)||x.minute<0)return;
   const type=x.subtype==='owngoal'?'own':'goal';
   const playerSide=type==='own'?1-side:side;
   const extra=x.addon??0;
   if(!Number.isInteger(extra)||extra<0)return;
   const index=unmatched.findIndex(e=>e.side===playerSide&&e.type===type&&
    e.minute===x.minute&&e.extra===extra);
   if(index!==-1){unmatched.splice(index,1);continue}
   if(own||type!=='own'||!x.player?._id||!x.player.surname?.trim())return;
   const roster=state.rosters?.[sides[playerSide]]?.list;
   if(!roster?.some(p=>p._id===x.player._id&&p.surname===x.player.surname))return;
   own={side:playerSide,type,minute:x.minute,extra,player:x.player.surname.trim(),pass:''};
  }
 }
 if(!unmatched.length)return own;
}
if(typeof module!=='undefined')module.exports=readMatchEvents;
function consistentScore(events,board){
 if(!events?.length||!board)return false;
 const goals=[0,0];
 for(const x of events)if(x.type==='goal'||x.type==='own')goals[x.type==='own'?1-x.side:x.side]++;
 return goals[0]===board[0]&&goals[1]===board[1];
}
function eventPanel(box,body,expand=false){
 let current='';
 return async (g,updated)=>{
  const board=g.score||g.inPlay;
  const key=board?g.id+'-'+board.join('-')+(g.live?'-'+updated:''):'';
  if(current===key)return;
  if(expand)box.open=!!key&&(current.startsWith(g.id)?box.open:!!g.score);
  current=key;box.hidden=!key;body.replaceChildren();
  if(!key)return;
  body.textContent='Загружаем протокол РФС…';
  let events=g.live?null:(typeof winterEvents!=='undefined'&&winterEvents[g.id])||eventBackup[g.id];
  if(!consistentScore(events,board))events=null;
  if(events)paint(events);
  try{
   const response=await fetch('https://api-mf.rfs.ru/client/matchinfo/'+g.id+'?full=true',{cache:'no-store',signal:AbortSignal.timeout(8500)});
   if(current!==key||!response.ok)return;
   const fresh=readMatchEvents(await response.json(),g);
   if(current===key&&consistentScore(fresh,board)&&JSON.stringify(fresh)!==JSON.stringify(events)){
    events=fresh;paint(fresh);
   }
  }catch{ /* Keep the verified protocol already displayed. */ }
  finally{
   if(current===key&&!events){
    body.textContent='Подробности матча пока недоступны. Откройте протокол РФС.';
    current='';
   }
  }
  function paint(events){
  const fragment=document.createDocumentFragment(),score=[0,0];
  function add(parent,tag,text){
   const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
  }
  for(const half of [1,2]){
   if(g.live&&half===2&&!events.some(x=>x.minute>25))break;
   add(fragment,'h4',half===1?'Первый тайм':'Второй тайм');
   const part=events.filter(x=>(x.minute<=25?1:2)===half);
   if(!part.length)add(fragment,'small','В протоколе нет событий за этот тайм');
   for(const x of part){
    const row=add(fragment,'div','');
    row.dataset.minute=x.minute;
    const goal=x.type==='goal'||x.type==='own';
    if(goal)score[x.type==='own'?1-x.side:x.side]++;
    add(row,'time',x.minute+(x.extra?'+'+x.extra:'')+'′');
    const label={yc:'Жёлтая карточка',rc:'Красная карточка',miss:'Пенальти не реализован',own:'Автогол'}[x.type];
    const info=add(row,'span',x.player||label||'Гол');
    add(info,'small',[[g.home,g.away][x.side],x.player&&label,x.type==='goal'&&x.pass&&'Пас — '+x.pass].filter(Boolean).join(' · '));
    const mark=add(row,'b',goal?score.join(':'):x.type==='miss'?'×':'');
    mark.className=x.type;
   }
   if(half===1&&(!g.live||events.some(x=>x.minute>25)))add(fragment,'em','Перерыв  ·  '+score.join(':'));
  }
  if(score.join(':')!==board.join(':'))return;
  const stats=document.createElement('section');
  stats.className='protocol-stats';
  stats.setAttribute('aria-label','Статистика по событиям протокола');
  function stat(label,filter){
   const row=add(stats,'p','');
   const pair=[0,1].map(side=>events.filter(x=>(x.type==='own'?1-x.side:x.side)===side&&filter(x)).length);
   add(row,'b',pair[0]);add(row,'span',label);add(row,'b',pair[1]);
  }
  const goal=x=>x.type==='goal'||x.type==='own';
  const head=add(stats,'p','');
  add(head,'strong',g.home);add(head,'span','По протоколу');add(head,'strong',g.away);
  stat('Голы до перерыва',x=>goal(x)&&x.minute<=25);
  if(!g.live||events.some(x=>x.minute>25))stat('Голы после перерыва',x=>goal(x)&&x.minute>25);
  stat('Голевые передачи',x=>x.type==='goal'&&x.pass);
  stat('Жёлтые карточки',x=>x.type==='yc');
  stat('Красные карточки',x=>x.type==='rc');
  if(g.live){body.replaceChildren(stats,fragment);return}
  const rows=[...fragment.querySelectorAll('[data-minute]')];
  const track=document.createElement('label');
  track.className='match-clock';
  const display=add(track,'output','');
  const range=add(track,'input','');
  range.type='range';range.min=0;range.max=Math.max(50,...events.map(x=>x.minute));range.value=range.max;
  range.setAttribute('aria-label','Минута матча');
  const scale=add(track,'span','');
  for(const time of [0,25,+range.max])add(scale,'i',time+'′');
  function seek(){
   let currentScore='0:0';
   for(const row of rows){
    const reached=+row.dataset.minute<=+range.value;
    row.classList.toggle('later',!reached);
    row.classList.toggle('at-minute',+row.dataset.minute===+range.value);
    const mark=row.querySelector('b').textContent;
    if(reached&&mark.includes(':'))currentScore=mark;
   }
   display.textContent=range.value+'′  ·  Счёт '+currentScore;
   range.setAttribute('aria-valuetext',range.value+' минута, счёт '+currentScore);
  }
  range.oninput=seek;seek();
  body.replaceChildren(track,stats,fragment);
  }
 };
}
const showMatchEvents=(g,updated)=>{
 const box=document.getElementById('mc-events');
 box.renderEvents??=eventPanel(box,box.querySelector('div'),true);
 return box.renderEvents(g,updated);
};


const eventBackup={"6afda594fd0eed7ca7d1d588":[{"side":1,"type":"goal","minute":17,"extra":0,"player":"Локтев","pass":""},{"side":1,"type":"goal","minute":19,"extra":0,"player":"Поспелов","pass":"Мацнев"},{"side":0,"type":"goal","minute":34,"extra":0,"player":"Анисимов","pass":"Лунев"},{"side":1,"type":"yc","minute":38,"extra":0,"player":"Москальченко","pass":""},{"side":0,"type":"goal","minute":45,"extra":0,"player":"Никитин","pass":"Анисимов"}],"6afda7bbfd0eed8455d1dafa":[{"side":0,"type":"goal","minute":2,"extra":0,"player":"Ершов","pass":""},{"side":1,"type":"goal","minute":21,"extra":0,"player":"Крысанов","pass":""},{"side":0,"type":"goal","minute":31,"extra":0,"player":"Азаров","pass":"Скопинцев"},{"side":0,"type":"goal","minute":32,"extra":0,"player":"Степанов","pass":""},{"side":0,"type":"miss","minute":50,"extra":0,"player":"Сычев","pass":""}],"6afda583e05ee06ffc6b6313":[{"side":0,"type":"goal","minute":9,"extra":0,"player":"Калинин","pass":"Петров"},{"side":0,"type":"goal","minute":18,"extra":0,"player":"Калинин","pass":"Лунев"},{"side":0,"type":"goal","minute":25,"extra":0,"player":"Петров","pass":"Анисимов"},{"side":0,"type":"goal","minute":36,"extra":0,"player":"Петров","pass":"Нартов"},{"side":1,"type":"goal","minute":38,"extra":0,"player":"Вязовский","pass":""},{"side":0,"type":"yc","minute":43,"extra":0,"player":"Лунев","pass":""},{"side":0,"type":"goal","minute":46,"extra":0,"player":"Сергеев","pass":"Елесин"},{"side":0,"type":"goal","minute":50,"extra":0,"player":"Калинин","pass":""}],"6afda5d8fd0eedfb08d1d694":[{"side":0,"type":"goal","minute":9,"extra":0,"player":"Анисимов","pass":"Елесин"},{"side":0,"type":"goal","minute":21,"extra":0,"player":"Петров","pass":"Сергеев"},{"side":1,"type":"yc","minute":38,"extra":0,"player":"Елагин","pass":""},{"side":0,"type":"goal","minute":50,"extra":2,"player":"Петров","pass":"Елесин"}],"6afda594fd0eedbb89d1d558":[{"side":0,"type":"goal","minute":7,"extra":0,"player":"Романов","pass":"Щербак"},{"side":1,"type":"goal","minute":19,"extra":0,"player":"Лунев","pass":"Никитин"},{"side":0,"type":"yc","minute":22,"extra":0,"player":"Бозюков","pass":""},{"side":1,"type":"rc","minute":22,"extra":0,"player":"Шамонин ","pass":""},{"side":0,"type":"goal","minute":37,"extra":0,"player":"Хренов","pass":"Диский"},{"side":1,"type":"goal","minute":46,"extra":0,"player":"Лунев","pass":"Никитин"},{"side":1,"type":"yc","minute":50,"extra":1,"player":"Кательников","pass":""},{"side":0,"type":"goal","minute":50,"extra":4,"player":"Кушталов","pass":""},{"side":1,"type":"yc","minute":50,"extra":4,"player":"Нартов","pass":""},{"side":1,"type":"goal","minute":50,"extra":6,"player":"Сергеев","pass":"Лунев"},{"side":0,"type":"rc","minute":50,"extra":7,"player":"Сукочев","pass":""}],"6afda594fd0eed0557d1d564":[{"side":0,"type":"goal","minute":3,"extra":0,"player":"Петров","pass":"Анисимов"},{"side":0,"type":"yc","minute":18,"extra":0,"player":"Лунев","pass":""},{"side":1,"type":"yc","minute":20,"extra":0,"player":"Сигачев","pass":""},{"side":1,"type":"yc","minute":24,"extra":0,"player":"Худяков","pass":""},{"side":0,"type":"goal","minute":25,"extra":2,"player":"Петров","pass":"Никитин"},{"side":1,"type":"goal","minute":29,"extra":0,"player":"Шишкин","pass":""},{"side":1,"type":"goal","minute":48,"extra":0,"player":"Уваров","pass":"Сигачев"}],"6afda795e05ee052a76b663f":[{"side":0,"type":"goal","minute":12,"extra":0,"player":"Степанов","pass":""},{"side":0,"type":"goal","minute":12,"extra":0,"player":"Степанов","pass":""},{"side":0,"type":"yc","minute":21,"extra":0,"player":"Палагутин","pass":""},{"side":1,"type":"yc","minute":31,"extra":0,"player":"Зенков","pass":""},{"side":1,"type":"goal","minute":47,"extra":0,"player":"Ненахов","pass":""},{"side":0,"type":"yc","minute":48,"extra":0,"player":"Барклесис","pass":""},{"side":1,"type":"yc","minute":48,"extra":0,"player":"Панов","pass":""},{"side":0,"type":"goal","minute":52,"extra":0,"player":"Сычев","pass":"Барклесис"}],"6afda7bbfd0eedaf93d1db09":[{"side":0,"type":"goal","minute":3,"extra":0,"player":"Осипов","pass":"Кравцов"},{"side":1,"type":"goal","minute":4,"extra":0,"player":"Сычев","pass":"Крмаджян"},{"side":0,"type":"yc","minute":14,"extra":0,"player":"Черемисинов","pass":""},{"side":0,"type":"yc","minute":19,"extra":0,"player":"Барков","pass":""},{"side":1,"type":"goal","minute":19,"extra":0,"player":"Барклесис","pass":"Скопинцев"},{"side":0,"type":"yc","minute":23,"extra":0,"player":"Шкиря","pass":""},{"side":0,"type":"goal","minute":25,"extra":0,"player":"Харитонов","pass":"Андреев"},{"side":0,"type":"yc","minute":29,"extra":0,"player":"Малахов","pass":""},{"side":1,"type":"goal","minute":31,"extra":0,"player":"Степанов","pass":"Палагутин"},{"side":0,"type":"goal","minute":35,"extra":0,"player":"Осипов","pass":"Полев"},{"side":1,"type":"yc","minute":36,"extra":0,"player":"Барклесис","pass":""},{"side":1,"type":"goal","minute":45,"extra":0,"player":"Сычев","pass":""},{"side":0,"type":"goal","minute":48,"extra":0,"player":"Осипов","pass":""},{"side":1,"type":"goal","minute":49,"extra":0,"player":"Крмаджян","pass":"Барклесис"}],"6afda7bbfd0eed38efd1dacc":[{"side":1,"type":"goal","minute":15,"extra":0,"player":"Мозговой","pass":""},{"side":1,"type":"goal","minute":24,"extra":0,"player":"Хромин","pass":"Шурко"},{"side":1,"type":"goal","minute":26,"extra":0,"player":"Мозговой","pass":""},{"side":1,"type":"goal","minute":31,"extra":0,"player":"Крмаджян","pass":"Сычев"},{"side":1,"type":"goal","minute":38,"extra":0,"player":"Скопинцев","pass":"Сычев"},{"side":1,"type":"goal","minute":42,"extra":0,"player":"Степанов","pass":""},{"side":0,"type":"goal","minute":49,"extra":0,"player":"Гнибеда","pass":""}],"6afda7bbfd0eed0279d1dad7":[{"side":1,"type":"goal","minute":5,"extra":0,"player":"Власюк","pass":""},{"side":1,"type":"goal","minute":7,"extra":0,"player":"Власюк","pass":"Крикуненко"},{"side":1,"type":"yc","minute":12,"extra":0,"player":"Морозов","pass":""},{"side":1,"type":"goal","minute":26,"extra":0,"player":"Гончаров","pass":"Мешков"},{"side":1,"type":"yc","minute":27,"extra":0,"player":"Гончаров","pass":""},{"side":0,"type":"yc","minute":31,"extra":0,"player":"Еремин","pass":""},{"side":1,"type":"goal","minute":35,"extra":0,"player":"Крикуненко","pass":""},{"side":1,"type":"goal","minute":49,"extra":0,"player":"Крикуненко","pass":"Садовский"}]};
