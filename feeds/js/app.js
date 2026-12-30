(() => {
  const root = new URL('../', document.currentScript.src);
  if (root.pathname === '/fc-status/' && 'serviceWorker' in navigator && isSecureContext) {
    navigator.serviceWorker.register(new URL('sw.js', root), {
      scope:root.pathname, updateViaCache:'none'
    }).catch(err => console.warn('Офлайн-страница недоступна', err));
  }

  const note = document.createElement('div');
  note.className = 'club-offline';
  note.setAttribute('role','status');
  document.querySelector('.roof').after(note);
  const key = 'fc-status:last-sync';
  function connection() {
    note.hidden = navigator.onLine;
    const t = window.clubBoard?.t;
    let last = '';
    if (t && Number.isFinite(t.updated) && t.updated > 0 && t.updated <= Date.now()) {
      last = 'Последняя синхронизация · ' + t.title + ' · ' +
        new Date(t.updated).toLocaleString('ru-RU', {
          timeZone:'Europe/Moscow', dateStyle:'short', timeStyle:'short'
        }) + ' МСК';
      try { localStorage.setItem(key, last); } catch {}
    }
    try { last ||= localStorage.getItem(key); } catch {}
    note.textContent = 'Нет сети. ' + (last || 'Дата обновления неизвестна.');
  }
  connection();
  addEventListener('online', connection);
  addEventListener('offline', connection);
  document.addEventListener('club-board', connection);

  const install = document.createElement('button');
  install.type = 'button';
  install.className = 'club-install';
  install.textContent = 'Установить приложение';
  document.querySelector('#roof-extra').prepend(install);
  const standalone = matchMedia('(display-mode: standalone)');
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let prompt, installed = false;
  function update() {
    install.hidden = installed || standalone.matches || !!navigator.standalone;
  }
  update();
  standalone.addEventListener('change', update);
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    prompt = e;
  });
  addEventListener('appinstalled', () => {
    installed = true;
    prompt = null;
    update();
  });
  function guide() {
    const dialog = document.createElement('dialog');
    dialog.id = 'club-guide';
    dialog.setAttribute('aria-labelledby', 'guide-title');
    dialog.innerHTML = '<h2 id="guide-title">На главный экран</h2><p></p><button type="button" autofocus>Понятно</button>';
    dialog.querySelector('p').textContent = apple
      ? 'Откройте сайт в Safari. Нажмите «Поделиться» → «На экран Домой». Если есть переключатель «Открыть как веб-приложение», включите его. Нажмите «Добавить».'
      : 'Откройте меню браузера и выберите «Добавить на главный экран» или «Установить приложение». Если такого пункта нет, откройте ссылку в Chrome.';
    document.body.append(dialog);
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.addEventListener('close', () => {
      dialog.remove();
      document.querySelector('.roof-menu').focus({preventScroll:true});
    });
    dialog.showModal();
  }
  install.onclick = async () => {
    if (!prompt || apple) return guide();
    const event = prompt;
    prompt = null;
    try {
      await event.prompt();
      await event.userChoice;
    } catch { guide(); }
    document.querySelector('.roof-menu').focus({preventScroll:true});
  };
})();
