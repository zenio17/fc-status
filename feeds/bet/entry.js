(async()=>{
 const form=document.querySelector('#forecast'),message=document.querySelector('#receipt');
 const url='https://script.google.com/macros/s/AKfycbxxacYs5Xk8VRQ8EherWAlWv9k0ksgUQaliiyLE21GfKnAd2wro3k0utOMFTU14S6y-hw/exec';

 const demo=['127.0.0.1','localhost'].includes(location.hostname)&&(location.port==='8735'||new URLSearchParams(location.search).has('demo'));
 // Only an explicit release can enable online submissions. A new round cannot do it.
 const onlineEntryEnabled=false;
 if(!onlineEntryEnabled&&!demo)return;
 form.closest('.entry').hidden=false;
 const title=document.querySelector('#tour-title'),heading=title.nextElementSibling,info=document.querySelector('#deadline');
 let timer,current,stamp=0,total=10;
 function close(done=0){
  clearTimeout(timer);form.hidden=true;current=null;
  heading.textContent=done===total?'Тур завершён':'Приём закрыт';
  info.textContent=done===total?'Все результаты матчей получены. Ждём следующий тур.':'Получено результатов · '+done+' из '+total+'. Баллы обновляются по мере окончания матчей.';
  message.textContent='';
 }
 function offline(){
  if(!stamp){message.textContent='';info.textContent='Не удалось загрузить тур. Обновите страницу или дождитесь повторной проверки.'}
 }
 function render(data){
 try{
  const {version,deadline,remaining,status,games,results=[]}=data;
  if(status!==200||!Number.isFinite(remaining)||data.updated<stamp)return offline();
  title.textContent=(data.number||5)+'-Й ТУР';
  const excluded=data.excluded||[];
  total=(games?.length||10)-excluded.length;
  const done=results.filter(Boolean).length;
  if(remaining<=0||done||!total){stamp=data.updated;return close(done)}
  if(!version||!Array.isArray(games)||games.length<10)return offline();
  stamp=data.updated;
  heading.textContent='Приём открыт';
  info.textContent='До '+new Date(deadline).toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Moscow'})+' МСК · До начала первой игры';
  clearTimeout(timer);
  if(!demo&&remaining<2147483647)timer=setTimeout(()=>close(),remaining);
  info.textContent+=' · В зачёте '+total+' · Максимум '+(total*5)+' баллов';
  function skip(){
   document.querySelectorAll('#fixtures .prediction').forEach((row,i)=>{
    row.hidden=excluded.includes(i);
    row.style.display=row.hidden?'none':'';
    if(row.hidden)row.querySelectorAll('input').forEach(el=>{el.value='0';el.dispatchEvent(new Event('input'))});
   });
  }
  if(current===version){skip();return}
  current=version;
  document.querySelector('#fixtures').replaceChildren();
  document.querySelector('.lamps').replaceChildren();
  if(demo){
   document.querySelector('#deadline').textContent='Предпросмотр · Прогнозы не отправляются';
   form.querySelector('button').textContent='Проверить анимацию гола';
  }

  const fields=games.map(([day,time,a,b,league])=>{
   const row=document.createElement('div');
   row.className='prediction';
   row.innerHTML='<small></small><span></span><input required inputmode="numeric" pattern="[0-9]{1,2}" maxlength="2" placeholder="–">:<input required inputmode="numeric" pattern="[0-9]{1,2}" maxlength="2" placeholder="–"><span></span>';
   row.firstChild.textContent=(day.includes('-')?day.slice(5).split('-').reverse().join('.'):day+'.12')+' · '+time+' · '+league;
   document.querySelector('#fixtures').append(row);
   return [...row.querySelectorAll('input')].map((input,i)=>{
    const team=[a,b][i];
    row.querySelectorAll('span')[i].textContent=team;
    input.setAttribute('aria-label','Голы — '+team);
    return input;
   });
  });
  const lamps=document.querySelector('.lamps'),counter=document.querySelector('#ready-count');
  const lights=fields.map(()=>lamps.appendChild(document.createElement('i')));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const halfTurnMs=300;
  function update(){
   let count=0;
   fields.forEach((pair,i)=>{
    const ready=pair.every(el=>el.validity.valid);
    lights[i].classList.toggle('lit',ready);
    if(ready&&!pair[0].closest('.prediction').hidden)count++;lights[i].hidden=pair[0].closest('.prediction').hidden;
   });
   counter.textContent=count===total?count+' из '+total+' прогнозов готовы':'Заполнено матчей · '+count+' из '+total;
   lamps.parentElement.classList.toggle('complete',count===total);
  }
  for(const input of fields.flat()){
   const tile=document.createElement('div');
   tile.className='digit-tile';
   input.before(tile);tile.append(input);
   let last=input.value;
   input.addEventListener('input',()=>{
    const value=input.value.replace(/[^0-9]/g,'').slice(0,2);
    if(value!==input.value)input.value=value;
    if(value===last)return;
    tile.querySelectorAll('i').forEach(el=>el.remove());
    if(value&&!motion.matches&&tile.animate){
     const lower=document.createElement('i');
     lower.setAttribute('aria-hidden','true');lower.className='new';lower.textContent=last||'–';
     tile.append(lower);
     for(const side of ['old','new']){
      const flap=document.createElement('i');
      flap.className=side;flap.setAttribute('aria-hidden','true');
      flap.textContent=side==='old'?last||'–':value;
      tile.append(flap);
      const frames=side==='old'?[0,-90]:[90,0];
      const turn=flap.animate(frames.map(deg=>({transform:'rotateX('+deg+'deg)'})),
        {duration:halfTurnMs,delay:side==='old'?0:halfTurnMs,easing:side==='old'?'ease-in':'ease-out',fill:'both'});
      turn.onfinish=()=>{flap.remove();if(side==='new')lower.remove()};
      // A background tab can pause the animation timeline.
      setTimeout(()=>{flap.remove();lower.remove()},2*halfTurnMs+250);
     }
    }
    last=value;update();
   });
  }
  skip();update();form.hidden=false;message.textContent='';
  let pending;
  form.onsubmit=async e=>{
   e.preventDefault();
   const button=form.querySelector('button');
   const name=document.querySelector('#nickname').value.trim();
   const scores=fields.map(pair=>pair.map(el=>Number(el.value)));
   if(button.disabled)return;
   if(demo){
    message.textContent='Предпросмотр завершён. Заявка не отправлена.';
    window.goalReceipt?.();
    return;
   }
   const key=JSON.stringify([name,scores]);
   if(pending?.key!==key)pending={key,id:crypto.randomUUID()};
   button.disabled=true;message.textContent='Сохраняем…';
   form.querySelectorAll('input').forEach(el=>el.readOnly=true);
   try{
    const response=await fetch(url,{method:'POST',credentials:'omit',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({name,scores,version,id:pending.id}),signal:AbortSignal.timeout(45000)});
    if(current!==version)return;
    if(response.status===410)return close();
    if(!response.ok)throw Error();
    const {stamp,status}=await response.json();
    if(current!==version)return;
    if(status===410)return close();
    if(status===400){message.textContent='Проверьте имя и все счета. Начните имя с буквы или цифры.';return}
    if(![200,201].includes(status??response.status)||!stamp)throw Error();
    clearTimeout(timer);
    form.hidden=true;message.textContent=name+', прогноз сохранён. '+stamp+' МСК. Номер заявки — '+pending.id.slice(0,8)+'.';
    try{window.goalReceipt?.()}catch{/* The receipt is already confirmed. */}
   }catch{if(current!==version)return;message.textContent='Сохранение не подтверждено. Проверьте связь с организатором.'}
   finally{button.disabled=false;form.querySelectorAll('input').forEach(el=>el.readOnly=false)}
  };
 }catch{offline()}
 }
 info.textContent='Загружаем тур…';
 if(demo){
  try{render({games:await (await fetch('round.json')).json(),status:200,version:'demo',remaining:1})}catch{offline()}
 }else{
  window.addEventListener('bet-round',e=>render(e.detail));
  window.addEventListener('bet-offline',offline);
 }
})();
