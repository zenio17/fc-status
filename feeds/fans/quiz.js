(()=>{
 const host=document.getElementById('club-quiz');
 const rfs=id=>'https://vmf.rfs.ru/region36/lfl36/match/'+id;
 const season=id=>'../history/index.html'+(id.startsWith('b')?'?team=2':'')+'#'+id;
 // The first option is correct. Shuffle both the questions and the choices for each run.
 const questions=[
  ['С кем «Статус» сыграл первый официальный матч?', ['«Мика»','«Ротор»','«Ватан»'],'8 апреля 2022 года в Кубке открытия «Статус» уступил «Мике» 2:4.',rfs('625fc86f218faa170abc2d7d')],
  ['Кто оформил хет-трик в игре с «Донбассом» 27 декабря 2026 года?', ['Егор Елесин','Виталий Петров','Егор Никитин'],'Егор Елесин забил на 12-й, 19-й и 33-й минутах. «Статус» выиграл 7:2.',rfs('6afda594fd0eedcab9d1d5a0')],
  ['Сколько мячей забили обе команды в дерби 25 августа 2025 года?', ['Шесть','Пять','Восемь'],'Пять забил «Статус» и один — «Статус-2».',rfs('689f3d34570243aa31f5309b')],
  ['С каким счётом «Статус-2» победил «Электросилу» в шестом туре зимы 2026/27?', ['3:1','4:2','2:0'],'27 декабря «Статус-2» забил три мяча и пропустил один.',rfs('6afda7bbfd0eedb8f6d1daf2')],
  ['Кто был соперником «Статуса» в первом туре зимы 2026/27?', ['ВГУ','«Донбасс»','«Химик НУ»'],'В первом туре «Статус» обыграл ВГУ 6:1.',rfs('6afda583e05ee06ffc6b6313')],
  ['Сколько голов забил «Статус-2» в матче с «Трудом» 6 декабря 2026 года?', ['Шесть','Три','Пять'],'Шесть голов «Статуса-2» принесли команде победу со счётом 6:1.',rfs('6afda7bbfd0eed38efd1dacc')],
  ['Кто летом 2022 года стал и лучшим бомбардиром, и лучшим ассистентом «Статуса»?', ['Иван Ноздрачев','Дмитрий Сухоруков','Егор Елесин'],'Иван Ноздрачев забил 10 мячей и отдал 9 голевых передач в дебютном чемпионате.',season('a0')],
  ['Какую команду «Статус» обыграл, чтобы выйти в плей-офф первого Sochi Cup?', ['«Эверест»','«Торпедо»','«Молот»'],'После двух поражений победа над «Эверестом» вывела воронежцев в 1/8 финала.',season('a3')],
  ['До какой стадии дошёл «Статус» в лиге Pro на Sochi Cup III в 2024 году?', ['Четвертьфинал','Полуфинал','Финал'],'Воронежцы набрали 10 очков в группе и дошли до четвертьфинала.',season('a6')],
  ['Кто забил первый гол в истории «Статуса-2»?', ['Павел Плысенко','Денис Адонин','Александр Некрасов'],'25 октября 2024 года Павел Плысенко отличился с передачи Владислава Меньших. Матч с GAZAN закончился 8:0.','https://www.youtube.com/watch?v=o9JOFyoXFk8'],
  ['Сколько матчей подряд «Статус-2» не проигрывал после первого тура зимой 2024/25?', ['17','12','9'],'После стартового поражения молодёжка выдала серию из 17 матчей без поражений и выиграла Вторую лигу.',season('b12')],
  ['В какой лиге обе команды клуба играли после квалификации летом 2025 года?', ['Высшая лига','Суперлига','Первая лига'],'В Высшей лиге «Статус» взял серебро, а «Статус-2» стал пятым.',season('a8')],
  ['Ничья с каким соперником принесла «Статусу» бронзу зимой 2025/26?', ['«Торпедо Рамонь»','«Воронеж-оил»','«Химик НУ»'],'В матче с «Торпедо» команды забили по четыре мяча.',season('a9')],
  ['Кто сделал дубль в решающей игре «Статуса-2» с «Олд Скул» летом 2026 года?', ['Виталий Петров','Максим Русол','Роман Мишакин'],'Виталий Петров забил на 37-й и 46-й минутах. «Статус-2» выиграл 4:1.',season('b15')],
  ['Кто отдал голевую передачу Арсену Крмаджяну на 49-й минуте матча с «Амбассадором» зимой 2026/27?', ['Савелий Сычёв','Максим Русол','Матвей Данилкин'],'После паса Савелия Сычёва Арсен забил победный гол. «Статус-2» выиграл 5:4.',season('b16')]
 ];
 const endpoint='https://script.google.com/macros/s/AKfycbx_Csx6eYVROf5WmQoAfBKuQWzpldRkzCJeYaKY-4ct1X0i9OnkDrJoVFBi_lwB84eZ/exec';
 const key='fcstatus:quiz:15-v2',n=questions.length,points=10,max=n*points;
 const alias=/^[а-яёa-z0-9][а-яёa-z0-9 ._-]{1,23}$/i;
 const nameOf=s=>typeof s==='string'?s.trim().replace(/\s+/g,' ').slice(0,24):'';
 const same=(a,b)=>a.toLowerCase()===b.toLowerCase();
 const shuffle=count=>{
  const list=Array.from({length:count},(_,i)=>i);
  for(let i=count-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]];
  }
  return list;
 };
 const validIndex=(v,size)=>Number.isInteger(v)&&v>=0&&v<size;
 const validOrder=(arr,size)=>Array.isArray(arr)&&arr.length===size&&new Set(arr).size===size&&arr.every(v=>validIndex(v,size));
 let game=null,stored=true;
 function restore(){
  try{
   const data=JSON.parse(localStorage.getItem(key)||'{}');
   const g=data?.game;
   if(g&&typeof g.name==='string'&&(!g.name||alias.test(g.name))&&validOrder(g.order,n)&&validOrder(g.choices,3)&&validIndex(g.index,n)&&
     Array.isArray(g.answers)&&[g.index,g.index+1].includes(g.answers.length)&&g.answers.every(v=>validIndex(v,3)))return g;
  }catch{stored=false}
  return null;
 }
 game=restore();
 const finished=()=>game?.finished===true&&game.answers.length===n;
 function save(){
  try{localStorage.setItem(key,JSON.stringify({game}));stored=true}catch{stored=false}
 }
 function add(parent,tag,text='',cls=''){
  const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;
  parent.append(el);return el;
 }
 function action(parent,text,click,cls='quiz-next'){
  const btn=add(parent,'button',text,cls);btn.type='button';btn.onclick=click;return btn;
 }
 function heading(tagline,text){
  host.replaceChildren();add(host,'small',tagline);
  const h=add(host,'h2',text);h.id='quiz-title';h.tabIndex=-1;return h;
 }
 function focus(el){
  el.focus({preventScroll:true});
  const rect=el.getBoundingClientRect();
  if(rect.top<90||rect.bottom>innerHeight-90)el.scrollIntoView({block:'center',behavior:'instant'});
 }
 const board=document.getElementById('quiz-rating'),list=board.querySelector('ol');
 const status=board.querySelector('p'),refresh=board.querySelector('button');
 let request=0,sending=false;
 let feedback=null;
 function retry(){
  feedback.textContent='Сохранение не подтверждено. ';
  action(feedback,'Повторить отправку',submitResult,'quiz-retry');
 }
 async function leaders(entry=null){
  if(sending)return;
  const id=++request,controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),20000);
  sending=!!entry;refresh.disabled=true;
  status.textContent='Обновляем рейтинг…';
  if(entry)feedback.textContent='Отправляем результат…';
  try{
   const response=await fetch(endpoint,{cache:'no-store',credentials:'omit',signal:controller.signal,
    ...(entry?{method:'POST',body:JSON.stringify(entry)}:{})});
   const data=await response.json();
   if(id!==request)return;
   if(!response.ok||data.ok!==true||data.policy!=='first'||!Array.isArray(data.rows)||!data.rows.every(r=>
    typeof r.name==='string'&&alias.test(r.name)&&validIndex(r.score,max+1)&&r.score%points===0))throw Error();
   const rows=data.rows.sort((a,b)=>b.score-a.score);
   const personal=finished()&&game.name&&rows.find(r=>same(r.name,game.name));
   if(finished()&&game.name&&!personal&&!game.confirmed)retry();
   list.replaceChildren();let rank=0;
   rows.forEach((r,i)=>{
    if(!i||r.score!==rows[i-1].score)rank=i+1;
    const row=add(list,'li','',rank===1?'leader':'');
    add(row,'b',rank);add(row,'span',r.name);add(row,'strong',String(r.score));
    if(r===personal){
     row.classList.add('mine');
     feedback.textContent=r.score===score()?'Ваше место в рейтинге — '+rank+'.':'Этот ник уже участвовал. В рейтинге сохранён первый результат — '+r.score+' из '+max+'.';
     if(!game.confirmed){game.confirmed=true;save()}
    }
   });
   list.scrollTop=0;list.tabIndex=list.scrollHeight>list.clientHeight?0:-1;
   status.textContent=rows.length?'Участников — '+rows.length+'. Учитывается только первая попытка каждого участника.':'Пока нет результатов. Станьте первым участником!';
   return rows;
  }catch{
   if(id!==request)return;
   status.textContent=list.children.length?'Нет обновления. Показаны предыдущие результаты.':'Не удалось загрузить рейтинг. Попробуйте обновить его позже.';
   if(finished()&&game.name&&!game.confirmed)retry();
  }finally{
   clearTimeout(timer);
   if(id===request){sending=false;refresh.disabled=false}
  }
 }
 refresh.onclick=()=>leaders();
 function intro(){
  if(finished())return result();
  heading('Клубная викторина','Кто лучше знает «Статус»?');
  add(host,'p','Одна попытка. 15 вопросов об обеих командах. За каждый правильный ответ — 10 очков. Максимум — 150.');
  if(game){
   add(host,'p',(game.name||'Гость')+' · отвечено '+game.answers.length+' из '+n);
   action(host,'Продолжить викторину',()=>play());
  }else{
   const form=add(host,'form','','quiz-start');
   const field=add(form,'label','Ник в общем рейтинге (необязательно)');
   const input=add(field,'input');input.maxLength=24;input.placeholder='Гость';input.autocomplete='off';
   input.setAttribute('aria-describedby','quiz-privacy');
   input.oninput=()=>input.setCustomValidity('');
   const start=add(form,'button','Начать викторину','quiz-next');start.type='submit';
   form.onsubmit=async e=>{
    e.preventDefault();
    if(game||start.disabled)return;
    const name=nameOf(input.value);
    if(name&&!alias.test(name)){
     input.setCustomValidity('Начните с буквы или цифры. От 2 до 24 символов. Можно использовать пробел, точку, дефис и подчёркивание.');
     input.reportValidity();return;
    }
    if(name){
     start.disabled=input.disabled=true;
     start.textContent='Проверяем ник…';
     const rows=await leaders();
     start.disabled=input.disabled=false;
     start.textContent='Начать викторину';
     if(game||!form.isConnected)return;
     if(!rows||rows.some(row=>same(row.name,name))){
      input.setCustomValidity(rows?'Этот ник уже участвовал. Результат есть в общем рейтинге.':'Не удалось проверить ник. Проверьте связь и попробуйте снова.');
      input.reportValidity();
      if(!rows)input.setCustomValidity('');
      return;
     }
    }
    game={name,order:shuffle(n),choices:shuffle(3),index:0,answers:[]};
    save();play();
   };
  }
  if(!game)add(host,'p','Ник и результат увидят все. Чтобы играть без публикации, оставьте поле пустым.','quiz-note').id='quiz-privacy';
  if(!stored)add(host,'p','Браузер не сохраняет ход игры.');
 }
 function score(){return game.answers.filter(value=>value===0).length*points}
 function submitResult(){
  const {name,order,answers}=game,picks=[];
  order.forEach((qid,i)=>picks[qid]=questions[qid][1][answers[i]]);
  return leaders({version:'status15-1',name,answers:picks});
 }
 function result(){
  const {name}=game,total=score();
  const title=heading('Викторина завершена',(name||'Гость')+' — '+total+' из '+max);
  add(host,'p','Верных ответов — '+total/points+' из '+n+'. Ваша попытка завершена.');
  feedback=add(host,'p',name?(game.confirmed?'Результат учтён.':'Проверяем результат…'):'Гостевой результат не публикуется.');
  feedback.setAttribute('role','status');
  return title;
 }
 function finish(){
  if(finished())return;
  game.finished=true;save();
  focus(result());
  if(game.name)submitResult();
 }
 function play(){
  const {index,order,choices,answers}=game;
  const [prompt,options,why,url]=questions[order[index]],answered=answers.length>index;
  const title=heading('Вопрос '+(index+1)+' из '+n+'  ·  Очки '+score()+'/'+max,prompt);
  const progress=add(host,'progress');progress.max=n;progress.value=answers.length;
  progress.setAttribute('aria-label','Вопросов пройдено');
  const group=add(host,'div','','quiz-options');
  for(const k of choices){
   const b=action(group,options[k],()=>{
    if(answers.length!==index)return;
    answers.push(k);save();play();
   },'');
   b.disabled=answered;
   if(answered&&k===0){b.className='right';b.textContent='✓ '+options[k]}
   else if(answers[index]===k){b.className='wrong';b.textContent='× '+options[k]}
  }
  if(!answered){focus(title);return}
  const note=add(host,'p',(answers[index]===0?'Верно! +10 очков. ':'Правильный ответ — '+options[0]+'. ')+why);
  note.tabIndex=-1;
  const link=add(host,'a',url.startsWith('../')?'История клуба ↗':url.includes('youtube.com')?'Запись матча ↗':'Протокол РФС ↗');
  link.href=url;link.target='_blank';link.rel='noopener';
  action(host,index===n-1?'Показать результат':'Следующий вопрос →',()=>{
   if(index===n-1)return finish();
   game.index++;game.choices=shuffle(3);save();play();
  });
  focus(note);
 }
 function syncAttempt(){
  const saved=restore();
  if(!saved||finished()||JSON.stringify(saved)===JSON.stringify(game))return;
  game=saved;intro();
  if(finished())leaders();
 }
 window.addEventListener('storage',e=>{if(e.key===key)syncAttempt()});
 window.addEventListener('pageshow',e=>{if(e.persisted)syncAttempt()});
 intro();host.hidden=false;board.hidden=false;leaders();
})();
