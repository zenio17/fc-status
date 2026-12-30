(() => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbxxacYs5Xk8VRQ8EherWAlWv9k0ksgUQaliiyLE21GfKnAd2wro3k0utOMFTU14S6y-hw/exec';
  const $ = selector => document.querySelector(selector);
  const current = $('#current-round'), archive = $('#bet-archive');
  const saved = JSON.parse($('#sixth-results').textContent);
  const references = $('#sixth-list');
  const history = new Map([[6,saved]]);
  let busy = false, number = 6, stamp = 0, label = '';

  function node(tag, value, cls) {
    const el = document.createElement(tag);
    if (value) el.textContent = value;
    if (cls) el.className = cls;
    return el;
  }
  function valid(d) {
    const n = d?.games?.length, skip = d?.excluded || [];
    return Number.isSafeInteger(d?.number) && d.number >= 6 &&
      Array.isArray(d.games) && n >= 10 && d.games.every(g => Array.isArray(g) &&
        [g[2],g[3]].every(s => typeof s === 'string' && s.trim())) &&
      Array.isArray(skip) && new Set(skip).size === skip.length &&
      skip.every(i => Number.isInteger(i) && i >= 0 && i < n) &&
      Array.isArray(d.results) && d.results.length === n &&
      d.results.every((g,i) => g === null || (!skip.includes(i) && Array.isArray(g) &&
        g.length === 2 && g.every(x => Number.isInteger(x) && x >= 0 && x < 100)));
  }
  function finished(d) {
    return d.results.every((g,i) => g || d.excluded?.includes(i));
  }
  function scores(d) {
    return d.games.map(([, , home, away], i) => {
      const row = node('li'), skip = d.excluded?.includes(i);
      row.append(node('span',home), node('b',skip ? '↷' : d.results[i]?.join(':') || '—'),
        node('span',away + (skip ? ' · вне зачёта' : i >= 10 ? ' · перенос' : '')));
      return row;
    });
  }
  function rating(d, list, note) {
    // Older responses have no proof that the previous round was carried over.
    const verified = d.rankingConfirmed === true && Array.isArray(d.top) &&
      d.top.length === 8 && d.top.every(r => Array.isArray(r) && typeof r[0] === 'string' &&
        r[0].trim() && Number.isSafeInteger(r[1]) && Number.isSafeInteger(r[2]) &&
        r[1] >= r[2] && r[2] >= 0);
    note.classList.toggle('pending', !verified);
    note.textContent = verified ? 'Топ-8 за все туры. В скобках — прибавка за этот тур.'
      : 'Баллы уточняются. Последний подтверждённый рейтинг — в архиве 5-го тура.';
    list.hidden = !verified;
    if (!verified) return list.replaceChildren();
    const previous = new Map([...list.children].map(row => [row.dataset.player,row.getBoundingClientRect().top]));
    list.replaceChildren(...d.top.map(([name,total,added]) => {
      const row = node('li');
      row.dataset.player = name;
      row.append(node('span',name + (added ? ' (+' + added + ')' : '')), node('b',String(total)));
      return row;
    }));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && list.offsetHeight) {
      for (const row of list.children) {
        const delta = previous.get(row.dataset.player) - row.getBoundingClientRect().top;
        if (delta && row.animate) row.animate([{transform:'translateY('+delta+'px)'},{transform:'translateY(0)'}],{duration:480,easing:'ease-in-out'});
      }
    }
  }
  function older(d) {
    const id = 'archive-' + d.number;
    let box = document.getElementById(id);
    if (!box) {
      box = node('details');
      box.id = id;
      box.append(node('summary',d.number+'-й тур · Результаты и рейтинг'));
      const grid = node('div',null,'bet-recap'), left = node('div'), right = node('div');
      left.append(node('h2','Результаты тура'),node('ul',null,'scores'));
      right.append(node('h2','Общий рейтинг после '+d.number+'-го тура'),node('p'),node('ul',null,'leaders'));
      grid.append(left,right);
      box.append(grid);
      if (d.number === 6) box.append(references);
      archive.insertBefore(box, [...archive.children].find(el => !el.dataset.round || +el.dataset.round < d.number));
      box.dataset.round = d.number;
    }
    box.querySelector('.scores').replaceChildren(...scores(d));
    rating(d,box.querySelector('.leaders'),box.querySelector('.bet-recap p'));
  }
  function show(d, cached) {
    if (Array.isArray(d.archives)) for (const item of d.archives) {
      if (valid(item) && item.number < d.number && finished(item)) history.set(item.number,item);
    }
    if (finished(d)) history.set(d.number,d);
    for (const item of history.values()) if (item.number < d.number) older(item);
    if (number !== d.number) current.open = true;
    number = d.number;
    current.querySelector('summary').textContent = number+'-й тур';
    $('#tour-title').textContent = number+'-Й ТУР';
    $('#live-round ul').replaceChildren(...scores(d));
    $('#total-title').textContent = (finished(d) ? 'Общий рейтинг после '+number+'-го тура' : 'Общий рейтинг · '+number+'-й тур');
    rating(d,current.querySelector('.leaders'),$('#total-note'));
    const total = d.games.length - (d.excluded || []).length;
    const time = new Date(d.updated).toLocaleString('ru-RU',{timeZone:'Europe/Moscow',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
    label = (cached ? 'Сохранённые результаты · ' : '') + 'Учтено матчей ' + d.results.filter(Boolean).length + ' из '+total+' · максимум за тур — '+(5*total)+' баллов · ' + time + ' МСК';
    if (!finished(d) && (d.ok !== 2 || Date.now()-d.updated > 2700000)) label += ' · Обновление задерживается';
    $('#ranking-status').textContent = label;
  }
  async function refresh() {
    if (busy || document.hidden) return;
    busy = true;
    try {
      const response = await fetch(endpoint,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(20000)});
      if (!response.ok) throw Error();
      const d = await response.json();
      if (!valid(d) || d.number < number || !Number.isFinite(d.updated) || d.updated < stamp) throw Error();
      stamp = d.updated;
      show(d,false);
      window.dispatchEvent(new CustomEvent('bet-round',{detail:d}));
    } catch {
      window.dispatchEvent(new Event('bet-offline'));
      $('#ranking-status').textContent = label + ' · Нет связи с сервером';
    } finally { busy = false; }
  }
  show(saved,true);
  refresh();
  setInterval(refresh,300000);
  document.addEventListener('visibilitychange',refresh);
})();
