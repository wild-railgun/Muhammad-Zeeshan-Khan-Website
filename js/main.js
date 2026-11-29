(() => {
  const $ = s => document.querySelector(s);
  const photos = window.PHOTOS || [];
  const site = window.SITE || {};
  const LABELS = {
    portraits: 'Portraits', traditional: 'Traditional', formal: 'Formal',
    editorial: 'Editorial', casual: 'Casual & Active'
  };
  const PAGE = 16;

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };

  /* Portfolio grid */
  const grid = $('#grid');
  const more = $('#more');
  const filters = document.querySelectorAll('[data-filter]');
  let current = photos;
  let shown = 0;

  function appendPage() {
    const next = current.slice(shown, shown + PAGE);
    next.forEach((p, i) => {
      const index = shown + i;
      const img = el('img', { src: `assets/img/thumb/${p.file}`, alt: p.alt, loading: 'lazy', decoding: 'async' });
      const button = el('button', { type: 'button' }, img);
      button.setAttribute('aria-label', `Enlarge: ${p.alt}`);
      button.addEventListener('click', () => openAt(index));
      const li = el('li', { className: p.wide ? 'wide' : '' }, button);
      li.style.animationDelay = `${Math.min(i, 8) * 40}ms`;
      grid.append(li);
    });
    shown += next.length;
    more.hidden = shown >= current.length;
  }

  function setFilter(name) {
    current = name === 'all' ? photos : photos.filter(p => p.cat === name);
    shown = 0;
    grid.replaceChildren();
    filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === name)));
    appendPage();
  }

  filters.forEach(b => b.addEventListener('click', () => setFilter(b.dataset.filter)));
  more.addEventListener('click', () => {
    const first = shown;
    appendPage();
    grid.children[first]?.querySelector('button').focus({ preventScroll: true });
  });
  setFilter('all');

  /* Lightbox */
  const box = $('#lightbox');
  const boxImg = $('#lbImg');
  let at = 0;

  function show(i) {
    at = (i + current.length) % current.length;
    const p = current[at];
    boxImg.src = `assets/img/full/${p.file}`;
    boxImg.alt = p.alt;
    $('#lbCaption').textContent = LABELS[p.cat] || '';
    $('#lbCount').textContent = `${at + 1} / ${current.length}`;
    // preload neighbours
    [1, -1].forEach(d => {
      new Image().src = `assets/img/full/${current[(at + d + current.length) % current.length].file}`;
    });
  }

  function openAt(i) {
    show(i);
    box.showModal();
    document.body.classList.add('locked');
  }

  box.addEventListener('close', () => document.body.classList.remove('locked'));
  $('.lb-close').addEventListener('click', () => box.close());
  $('.lb-prev').addEventListener('click', () => show(at - 1));
  $('.lb-next').addEventListener('click', () => show(at + 1));
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });

  let startX = null;
  box.addEventListener('touchstart', e => { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', e => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
    startX = null;
  }, { passive: true });

  /* Measurements (only filled values) */
  const stats = $('#stats');
  Object.entries(site.measurements || {})
    .filter(([, value]) => value)
    .forEach(([name, value]) => {
      stats.append(el('div', {}, el('dt', { textContent: name }), el('dd', { textContent: value })));
    });
  stats.hidden = !stats.children.length;

  /* Contact details (only filled values) */
  const c = site.contact || {};
  const list = $('#contactList');
  const add = (label, text, href) => {
    const value = href && !site.sample
      ? el('a', { href, textContent: text, ...(href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {}) })
      : el('span', { textContent: text });
    list.append(el('li', {}, el('small', { textContent: label }), value));
  };
  if (c.email) add('Email', c.email, `mailto:${c.email}`);
  if (c.phone) add('Phone', c.phone, `tel:${c.phone.replace(/[^+\d]/g, '')}`);
  if (c.whatsapp) add('WhatsApp', 'Send a message', `https://wa.me/${c.whatsapp.replace(/\D/g, '')}`);
  if (c.instagram) add('Instagram', `@${c.instagram}`, `https://instagram.com/${encodeURIComponent(c.instagram)}`);
  if (c.location) add('Based in', c.location);
  $('#contactEmpty').hidden = list.children.length > 0;

  /* Misc */
  $('#year').textContent = new Date().getFullYear();
  const header = $('.header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
