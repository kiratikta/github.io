// Your social links: paste your URLs between the quotes, save, and the icons appear in the sidebar.
const SOCIALS = {
  facebook: 'https://www.facebook.com/bibekhorpaxa',
  instagram: 'https://www.instagram.com/bibekhorpaxa',
};
const SOCIAL_ICONS = {
  facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.3-1.5 1.6-1.5h1.6V4.6c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.4H7.8V14h2.7v8h3z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" stroke="none"/></svg>',
};

(async function () {
  const grid = document.getElementById('grid');
  const emptyMsg = document.getElementById('empty');
  const uploadBtn = document.getElementById('uploadBtn');
  const nav = document.getElementById('nav');
  const albumTitle = document.getElementById('albumTitle');
  const lightbox = document.getElementById('lightbox');
  const stage = lightbox.querySelector('.lb-stage');
  const caption = lightbox.querySelector('.lb-caption');

  let config = {};
  try { config = await (await fetch('config.json')).json(); } catch (e) {}
  if (config.owner && config.repo) {
    uploadBtn.href = 'https://github.com/' + config.owner + '/' + config.repo + '/upload/main/media';
  } else {
    uploadBtn.style.display = 'none';
  }

  const socialsBox = document.getElementById('socials');
  Object.keys(SOCIALS).forEach((name) => {
    const url = SOCIALS[name].trim();
    if (!url) return;
    const a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', name);
    a.innerHTML = SOCIAL_ICONS[name];
    socialsBox.appendChild(a);
  });

  let albums = [];
  try {
    const m = await (await fetch('manifest.json')).json();
    albums = m.albums || [];
  } catch (e) {}

  function pretty(slug) {
    return slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function currentSlug() {
    const h = location.hash;
    const m = h.match(/^#\/album\/(.+)$/);
    return m ? decodeURIComponent(m[1]) : null;
  }

  function currentItems() {
    const slug = currentSlug();
    if (!slug) return albums.flatMap((a) => a.items);
    const a = albums.find((x) => x.slug === slug);
    return a ? a.items : [];
  }

  function renderNav() {
    nav.innerHTML = '';
    const slug = currentSlug();
    const all = document.createElement('a');
    all.href = '#/';
    all.textContent = 'All photos';
    if (!slug) all.className = 'active';
    nav.appendChild(all);
    albums.forEach((a) => {
      const link = document.createElement('a');
      link.href = '#/album/' + encodeURIComponent(a.slug);
      link.textContent = pretty(a.slug);
      if (a.slug === slug) link.className = 'active';
      nav.appendChild(link);
    });
  }

  let view = [];
  function render() {
    renderNav();
    const slug = currentSlug();
    if (slug) {
      albumTitle.textContent = pretty(slug);
      albumTitle.hidden = false;
    } else {
      albumTitle.hidden = true;
    }
    view = currentItems();
    grid.innerHTML = '';
    emptyMsg.hidden = view.length > 0;
    view.forEach((it, i) => {
      const card = document.createElement('div');
      card.className = 'card';
      if (it.kind === 'video') {
        const v = document.createElement('video');
        v.src = it.file; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'metadata';
        card.appendChild(v);
        const b = document.createElement('span'); b.className = 'badge'; b.textContent = 'VIDEO';
        card.appendChild(b);
        card.addEventListener('mouseenter', () => v.play().catch(() => {}));
        card.addEventListener('mouseleave', () => v.pause());
      } else {
        const img = document.createElement('img');
        img.src = it.file; img.alt = it.name || ''; img.loading = 'lazy';
        card.appendChild(img);
      }
      card.addEventListener('click', () => open(i));
      grid.appendChild(card);
    });
  }

  let cur = 0;
  function open(i) {
    cur = i;
    show();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function close() {
    lightbox.hidden = true;
    stage.innerHTML = '';
    document.body.style.overflow = '';
  }
  function show() {
    const it = view[cur];
    stage.innerHTML = '';
    let el;
    if (it.kind === 'video') {
      el = document.createElement('video');
      el.src = it.file; el.controls = true; el.autoplay = true; el.playsInline = true;
    } else {
      el = document.createElement('img');
      el.src = it.file; el.alt = it.name || '';
    }
    stage.appendChild(el);
    caption.textContent = it.name || '';
  }
  function step(d) { cur = (cur + d + view.length) % view.length; show(); }

  lightbox.querySelector('.lb-close').addEventListener('click', close);
  lightbox.querySelector('.lb-prev').addEventListener('click', () => step(-1));
  lightbox.querySelector('.lb-next').addEventListener('click', () => step(1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) close(); });
  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

  window.addEventListener('hashchange', render);
  render();
})();
