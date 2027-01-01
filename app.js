// ---- Save logic (no DOM, tested by test.js) ----
var SAVE_VERSION = 1;

function serialize(game, done) {
  return JSON.stringify({ app: 'banjo-completionist', version: SAVE_VERSION, game: game.id, done: [...done] });
}

// Returns the array of ticked IDs, or throws if the text is not a save for this game.
function parseSave(game, text) {
  const save = JSON.parse(text);
  if (!save || save.app !== 'banjo-completionist' || save.version !== SAVE_VERSION || save.game !== game.id ||
      !Array.isArray(save.done) || !save.done.every((id) => typeof id === 'string')) {
    throw new Error('invalid save');
  }
  return [...new Set(save.done)];
}

function count(items, done) {
  const sum = (list) => list.reduce((n, item) => n + (item.value || 1), 0);
  return { done: sum(items.filter((i) => done.has(i.id))), total: sum(items) };
}

// Every checkbox weighs the same here, so 900 notes do not drown everything else.
function percent(items, done) {
  return Math.floor((items.filter((i) => done.has(i.id)).length / items.length) * 100);
}

function fill(text, values) {
  return text.replace(/\{(\w+)\}/g, (_, key) => values[key]);
}

// With text, asks the browser to jump to it on the page. If the text is not there, the page opens at the top.
function guideUrl(world, text) {
  const url = 'https://strategywiki.org/wiki/Banjo-Tooie/' + GAME.guides[world];
  // A bare hyphen has its own meaning in a text fragment.
  return text ? url + '#:~:text=' + encodeURIComponent(text).replace(/-/g, '%2D') : url;
}

// ---- Page ----
if (typeof document !== 'undefined') {
  const KEY = 'banjo-completionist:' + GAME.id;
  const SPOILER_KEY = KEY + ':no-spoilers';
  const T = LANG.ui;
  const $ = (id) => document.getElementById(id);
  const known = new Set(GAME.items.map((i) => i.id));
  let done = new Set();
  let canSave = true;

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const picture = (src, className, alt = '') => {
    const img = el('img', className);
    img.src = 'img/' + src + '.webp';
    img.alt = alt;
    return img;
  };
  const ratio = (c) => fill(T.ratio, c);
  const spoken = (name, c) => name + ', ' + fill(T.ratioSpoken, c);
  const warn = (text) => { $('warning').textContent = text; $('warning').hidden = !text; };
  const say = (text) => { $('status').textContent = text; };

  function load() {
    let text;
    try { text = localStorage.getItem(KEY); } catch { return warn(T.saveFailed); }
    if (text === null) return void (done = new Set());
    try {
      done = new Set(parseSave(GAME, text));
    } catch {
      try {
        localStorage.setItem(KEY + ':damaged-' + Date.now(), text);
        warn(T.saveDamaged);
      } catch {
        canSave = false; // never overwrite a save we could not copy
        warn(T.saveDamagedStuck);
      }
    }
  }

  function store() {
    if (!canSave) return;
    try {
      localStorage.setItem(KEY, serialize(GAME, done));
      warn('');
    } catch {
      warn(T.saveFailed);
    }
  }

  const currentWorld = () => {
    const world = location.hash.slice(1);
    return GAME.worlds.includes(world) ? world : GAME.worlds[0];
  };

  function buildFrame() {
    document.documentElement.lang = LANG.code;
    document.title = T.pageTitle;
    document.querySelectorAll('[data-text]').forEach((n) => { n.textContent = T[n.dataset.text]; });
    document.querySelectorAll('[data-alt]').forEach((n) => { n.alt = T[n.dataset.alt]; });
    document.querySelectorAll('[data-label]').forEach((n) => n.setAttribute('aria-label', T[n.dataset.label]));

    for (const category of GAME.categories) {
      const li = el('li', 'flex items-center gap-1.5');
      li.title = LANG.categories[category];
      const total = el('span', 'font-bold');
      total.id = 'total-' + category;
      li.append(picture('icons/' + category, 'size-7'), el('span', 'sr-only', LANG.categories[category]), total);
      $('totals').append(li);
    }
    for (const world of GAME.worlds) {
      const a = el('a', 'tab');
      a.href = '#' + world;
      a.id = 'tab-' + world;
      a.append(el('span', '', LANG.worlds[world]), el('span', 'tab-count'));
      const li = el('li', 'shrink-0');
      li.append(a);
      $('tabs').append(li);
    }
    for (let i = 0; i < 20; i++) $('meter').append(el('span', 'cell'));
  }

  function renderWorld() {
    const world = currentWorld();
    document.body.dataset.world = world;
    for (const w of GAME.worlds) {
      if (w === world) $('tab-' + w).setAttribute('aria-current', 'page');
      else $('tab-' + w).removeAttribute('aria-current');
    }
    // The guide has no lettering for Spiral Mountain, so its name stays as text.
    $('world-name').replaceChildren(world === 'sm' ? el('span', 'world-title', LANG.worlds[world])
      : picture('titles/' + world, 'max-h-24 w-auto max-w-full', LANG.worlds[world]));
    $('world-art').src = 'img/worlds/' + world + '.webp';
    $('guide').href = guideUrl(world);
    $('panels').replaceChildren();
    for (const category of GAME.categories) {
      const items = GAME.items.filter((i) => i.world === world && i.category === category);
      if (!items.length) continue;
      const panel = el('section', 'panel');
      panel.dataset.category = category;
      panel.style.setProperty('--icon', 'url("img/icons/' + category + '.webp")');
      const title = el('h3', 'panel-title', LANG.categories[category]);
      title.id = 'title-' + category;
      title.tabIndex = -1;
      title.prepend(picture('icons/' + category, 'size-9 shrink-0'));
      title.append(el('span', 'panel-count'));
      panel.setAttribute('aria-labelledby', title.id);
      const list = el('ul', 'px-1 py-2');
      for (const item of items) {
        const [name, hint] = LANG.items[item.id];
        const label = el('label', 'row');
        const box = el('input', 'tick');
        box.type = 'checkbox';
        box.value = item.id;
        const words = el('span', 'min-w-0 flex-1');
        const nameText = el('span', 'name', name);
        nameText.id = 'name-' + item.id;
        box.setAttribute('aria-labelledby', nameText.id);
        words.append(nameText);
        if (!$('no-spoilers').checked) {
          const hintText = el('span', 'block text-[0.95rem] leading-snug text-dim', hint);
          hintText.id = 'hint-' + item.id;
          box.setAttribute('aria-describedby', hintText.id);
          words.append(hintText);
        }
        label.append(box, words);
        if (item.value) label.append(el('span', 'font-bold text-honey', fill(T.noteValue, { n: item.value })));
        if (!$('no-spoilers').checked) {
          const link = el('a', 'text-honey underline', T.itemGuide);
          link.href = guideUrl(world, name);
          link.target = '_blank';
          link.rel = 'noopener';
          link.setAttribute('aria-label', fill(T.itemGuideSpoken, { name }));
          label.append(link);
        }
        const li = el('li');
        li.append(label);
        list.append(li);
      }
      panel.append(title, list, el('p', 'all-done', T.allDone));
      $('panels').append(panel);
    }
    update();
    // After update(), which sets the tab widths. Scroll the strip only: scrollIntoView would also move the page.
    const strip = $('tabs'), tab = $('tab-' + world);
    strip.scrollLeft = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2;
  }

  // Refresh ticks and numbers without rebuilding, so keyboard focus stays put.
  function update() {
    const pct = percent(GAME.items, done);
    $('percent').textContent = fill(T.percent, { n: pct });
    $('meter').setAttribute('aria-valuenow', pct);
    [...$('meter').children].forEach((cell, i) => cell.classList.toggle('full', pct >= (i + 1) * 5));
    for (const category of GAME.categories) {
      $('total-' + category).textContent = ratio(count(GAME.items.filter((i) => i.category === category), done));
    }
    for (const w of GAME.worlds) {
      const items = GAME.items.filter((i) => i.world === w);
      const c = { done: items.filter((i) => done.has(i.id)).length, total: items.length };
      const tab = $('tab-' + w);
      tab.lastChild.textContent = ratio(c);
      tab.setAttribute('aria-label', spoken(LANG.worlds[w], c));
      tab.classList.toggle('complete', c.done === c.total);
      if (w === currentWorld()) $('world-count').textContent = ratio(c);
    }
    document.querySelectorAll('.tick').forEach((box) => { box.checked = done.has(box.value); });
    document.querySelectorAll('.panel').forEach((panel) => {
      const items = GAME.items.filter((i) => i.world === currentWorld() && i.category === panel.dataset.category);
      const c = count(items, done);
      panel.querySelector('.panel-count').textContent = ratio(c);
      panel.classList.toggle('complete', c.done === c.total);
    });
  }

  $('panels').addEventListener('change', (event) => {
    const box = event.target;
    if (box.checked) done.add(box.value); else done.delete(box.value);
    store();
    if (box.checked && $('hide').checked) {
      // The row is about to vanish: hand focus to a neighbour instead of losing it.
      const panel = box.closest('.panel');
      const open = [...panel.querySelectorAll('.tick')];
      const at = open.indexOf(box);
      const next = open.slice(at + 1).find((b) => !b.checked) || open.slice(0, at).reverse().find((b) => !b.checked);
      (next || panel.querySelector('h3')).focus({ preventScroll: true });
    }
    update();
  });

  $('hide').addEventListener('change', (e) => document.body.classList.toggle('hide-done', e.target.checked));

  $('no-spoilers').addEventListener('change', (e) => {
    try { localStorage.setItem(SPOILER_KEY, e.target.checked ? '1' : ''); } catch { /* still applies until reload */ }
    renderWorld();
  });

  $('export').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([serialize(GAME, done)], { type: 'application/json' }));
    const a = el('a');
    a.href = url;
    a.download = 'banjo-' + GAME.id + '-' + new Date().toLocaleDateString('sv') + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    say(T.exported);
  });

  $('import').addEventListener('click', () => $('file').click());
  $('file').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    let text;
    try { text = await file.text(); } catch { return say(T.importUnreadable); } finally { event.target.value = ''; }
    let ids;
    try { ids = parseSave(GAME, text); } catch { return say(T.importInvalid); }
    const incoming = ids.filter((id) => known.has(id));
    let question = fill(T.confirmImport, { current: done.size, incoming: incoming.length });
    if (incoming.length < ids.length) question += '\n' + fill(T.confirmUnknown, { n: ids.length - incoming.length });
    if (!confirm(question)) return;
    done = new Set(incoming);
    store();
    update();
    say(fill(T.imported, { n: incoming.length }));
  });

  window.addEventListener('hashchange', () => {
    renderWorld();
    if ($('main').getBoundingClientRect().top < 0) $('main').scrollIntoView(); // start of the new list
  });
  // Another tab saved: take its progress, or this tab would overwrite it on the next tick.
  window.addEventListener('storage', (event) => {
    if (event.key === KEY || event.key === null) { load(); update(); }
  });

  buildFrame();
  load();
  $('hide').checked = false; // Firefox restores form state on reload
  // On unless the player turned it off, which stores an empty string.
  try { $('no-spoilers').checked = localStorage.getItem(SPOILER_KEY) !== ''; } catch { $('no-spoilers').checked = true; }
  renderWorld();
}
