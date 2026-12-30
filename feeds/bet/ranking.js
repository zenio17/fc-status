(() => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbxxacYs5Xk8VRQ8EherWAlWv9k0ksgUQaliiyLE21GfKnAd2wro3k0utOMFTU14S6y-hw/exec';
  const status = document.querySelector('#ranking-status');
  const round = document.querySelector('#live-round');
  let busy = false, stamp = 0, label = status.textContent;
  function element(tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    return node;
  }
  async function json(url) {
    const response = await fetch(url, {credentials:'omit', cache:'no-store', signal:AbortSignal.timeout(20000)});
    if (!response.ok) throw Error('Ошибка загрузки');
    return response.json();
  }
  async function refresh() {
    if (busy || document.hidden) return;
    busy = true;
    try {
      const data=await json(endpoint);
      window.dispatchEvent(new CustomEvent('bet-round',{detail:data}));
      const {games:active,number=5,top,results,updated,ok}=data;
      const games=active||(number===5?await json('round.json'):[]);
      if (!Number.isFinite(updated) || updated < stamp || games.length < 10 ||
          results.length !== games.length || top.length !== 8 ||
          !results.every(g => g === null || (g.length === 2 && g.every(n => Number.isInteger(n) && n >= 0))) ||
          !top.every(([name,total,added]) => typeof name === 'string' && Number.isInteger(total) && Number.isInteger(added))) throw Error();
      const leaders = top.map(([name,total,added]) => {
        const row = document.createElement('li');
        row.append(element('span', name + (added ? ' (+' + added + ')' : '')), element('b', total));
        return row;
      });
      const skip=data.excluded||[],total=games.length-skip.length;
      const matches = games.map(([, , home, away], i) => {
        const row = document.createElement('li');
        row.append(element('span',home), element('b',skip.includes(i)?'↷':results[i]?.join(':') || '—'), element('span',away+(skip.includes(i)?' · вне зачёта':i>=10?' · перенос':'')));
        return row;
      });
      stamp = updated;
      const time = new Date(updated).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
      round.querySelector('h2').textContent='Результаты '+number+'-го тура';
      document.querySelector('#tour-title').textContent=number+'-Й ТУР';
      label = number+'-й тур · Учтено матчей ' + results.filter(Boolean).length + ' из '+total+' · максимум за тур — '+(5*total)+' баллов · ' + time + ' МСК';
      if (results.filter(Boolean).length<total&&(ok !== 2 || Date.now()-stamp > 2700000)) label += ' · Обновление задерживается';
      status.textContent = label;
      const list=document.querySelector('.leaders');
      const previous=new Map([...list.children].map(row=>[row.dataset.player||row.firstElementChild.textContent,row.getBoundingClientRect().top]));
      leaders.forEach((row,i)=>row.dataset.player=top[i][0]);
      list.replaceChildren(...leaders);list.hidden=false;
      round.querySelector('ul').replaceChildren(...matches);
      round.hidden = false;
      document.querySelector('#fifth-round').hidden=number===5;
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        for(const row of leaders){
          const before=previous.get(row.dataset.player);
          const delta=before-row.getBoundingClientRect().top;
          if(delta&&row.animate)row.animate([{transform:'translateY('+delta+'px)'},{transform:'translateY(0)'}],{duration:480,easing:'ease-in-out'});
        }
      }
    } catch {
      window.dispatchEvent(new Event("bet-offline"));
      if(!stamp){
        document.querySelector('.leaders').hidden=false;
        status.textContent='Архив после 4-го тура · Нет связи с текущим рейтингом';
      }else status.textContent = label + ' · Нет связи с рейтингом';
    } finally { busy = false; }
  }
  refresh();
  setInterval(refresh, 300000);
  document.addEventListener('visibilitychange', refresh);
})();
