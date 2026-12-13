/* LAUDAY site interactions: smooth scroll, reveals, the scroll-driven 3D serum sequence
   (frames rendered with HyperFrames + Three.js), the ritual gallery, product grid, bag and checkout. */
(() => {
  'use strict';
  const C = window.LAUDAY;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const money = new Intl.NumberFormat(C.currency.locale, { style: 'currency', currency: C.currency.code, minimumFractionDigits: 0, maximumFractionDigits: 0 });
  const fmt = (n) => money.format(n);
  const byId = Object.fromEntries(C.products.map((p) => [p.id, p]));
  const setWas = C.products.reduce((a, p) => a + p.price, 0);
  byId.set = { ...C.set };
  document.documentElement.classList.remove('no-js');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo(0, 0);

  /* ---------- prices ---------- */
  $$('[data-price]').forEach((el) => { const p = byId[el.dataset.price]; if (p) el.textContent = fmt(p.price); });
  $$('[data-price-was="set"]').forEach((el) => (el.textContent = fmt(setWas)));
  $$('[data-save="set"]').forEach((el) => (el.textContent = `Save ${fmt(setWas - C.set.price)}`));
  $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- split headings into lines (on <br>) ---------- */
  $$('[data-split]').forEach((el) => {
    const lines = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = lines.map((l) => `<span class="split-line"><span>${l.trim()}</span></span>`).join('');
  });

  /* ---------- product grid ---------- */
  const grid = $('[data-products]');
  grid.innerHTML = C.products.map((p) => `
    <article class="card" data-card="${p.id}" data-time="${p.time.join(' ')}">
      <div class="card-inner">
        <div class="card-media" data-quick="${p.id}" role="button" tabindex="0" aria-label="Quick view ${p.name}">
          ${p.hero ? '<span class="card-badge">Bestseller</span>' : ''}
          <img src="${p.image}" alt="LAUDAY ${p.name}" loading="lazy" width="1000" height="1000" />
          <span class="card-shine"></span>
          <button class="btn btn-gold btn-block card-quick" data-add="${p.id}">Add to bag <span class="arrow">+</span></button>
        </div>
        <div class="card-body">
          <span class="card-tag">${String(p.step).padStart(2, '0')} · ${p.tag}</span>
          <h3 class="card-name">${p.name}</h3>
          <span class="card-price">${fmt(p.price)}</span>
          <p class="card-short">${p.short}</p>
          <button class="card-add-sm" data-add="${p.id}" aria-label="Add ${p.name} to bag">Add to bag +</button>
        </div>
      </div>
    </article>`).join('');

  $$('[data-filter]').forEach((chip) => chip.addEventListener('click', () => {
    $$('[data-filter]').forEach((c) => { c.classList.toggle('is-active', c === chip); c.setAttribute('aria-selected', c === chip); });
    const f = chip.dataset.filter;
    $$('[data-card]').forEach((card) => card.classList.toggle('is-hidden', f !== 'all' && !card.dataset.time.includes(f)));
    if (hasGsap) {
      ScrollTrigger.refresh();
      gsap.fromTo($$('[data-card]:not(.is-hidden)'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'power3.out' });
    }
  }));

  // 3D tilt + light on cards and the ingredients portrait
  const tilt = (el, inner, max) => {
    if (reduce || window.matchMedia('(hover: none)').matches) return;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      inner.style.transform = `rotateY(${(x - 0.5) * max}deg) rotateX(${(0.5 - y) * max}deg) translateZ(0)`;
      el.style.setProperty('--mx', `${x * 100}%`);
      el.style.setProperty('--my', `${y * 100}%`);
    });
    el.addEventListener('pointerleave', () => { inner.style.transform = ''; });
  };
  $$('[data-card]').forEach((card) => tilt(card, $('.card-inner', card), 9));
  $$('[data-tilt]').forEach((el) => tilt(el.parentElement, el, 10));

  /* ---------- ritual steps ---------- */
  const track = $('[data-ritual-track]');
  track.innerHTML = C.ritual.map((s) => {
    const p = byId[s.product];
    return `
    <article class="step">
      <div class="step-media"><span class="step-n">${s.n}</span><img src="${s.image}" alt="${s.title}: LAUDAY ${p.name}" loading="lazy" /></div>
      <h3>${s.title}</h3>
      <p>${s.text}</p>
      <button class="step-link" data-quick="${p.id}">${p.name} · ${fmt(p.price)} <span class="arrow">→</span></button>
    </article>`;
  }).join('');

  /* ---------- bag ---------- */
  const KEY = 'lauday-bag-v1';
  let bag = [];
  try { bag = JSON.parse(localStorage.getItem(KEY)) || []; } catch { bag = []; }
  bag = bag.filter((i) => byId[i.id]);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch { /* private mode */ } };
  const countEl = $('[data-cart-count]');
  const itemsEl = $('[data-cart-items]');
  const subEl = $('[data-cart-subtotal]');
  const toastEl = $('[data-toast]');
  let toastTimer;
  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
  };
  const renderBag = () => {
    const count = bag.reduce((a, i) => a + i.qty, 0);
    countEl.textContent = count;
    subEl.textContent = fmt(bag.reduce((a, i) => a + i.qty * byId[i.id].price, 0));
    if (!bag.length) {
      itemsEl.innerHTML = '<div class="cart-empty"><p>Your bag is empty.</p><a class="btn btn-gold" href="#shop" data-cart-close>Shop the collection</a></div>';
      return;
    }
    itemsEl.innerHTML = bag.map((i) => {
      const p = byId[i.id];
      return `<div class="cart-item">
        <img src="${p.image}" alt="" />
        <div><h4>${p.name}</h4><small>${p.size}</small>
          <div class="qty"><button data-qty="-1" data-id="${p.id}" aria-label="Decrease">−</button><span>${i.qty}</span><button data-qty="1" data-id="${p.id}" aria-label="Increase">+</button></div>
        </div>
        <div class="cart-item-price">${fmt(p.price * i.qty)}<button class="cart-remove" data-remove="${p.id}">Remove</button></div>
      </div>`;
    }).join('');
  };
  const add = (id) => {
    const line = bag.find((i) => i.id === id);
    if (line) line.qty += 1; else bag.push({ id, qty: 1 });
    save(); renderBag();
    countEl.classList.remove('bump'); void countEl.offsetWidth; countEl.classList.add('bump');
    toast(`${byId[id].name} added to your bag`);
  };
  const openCart = () => { document.body.classList.add('cart-open'); $('[data-cart]').setAttribute('aria-hidden', 'false'); };
  const closeCart = () => { document.body.classList.remove('cart-open'); $('[data-cart]').setAttribute('aria-hidden', 'true'); };

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-add],[data-qty],[data-remove],[data-cart-open],[data-cart-close],[data-quick],[data-qv-close],[data-checkout]');
    if (!t) return;
    if (t.matches('[data-add]')) { e.stopPropagation(); add(t.dataset.add); }
    else if (t.matches('[data-qty]')) {
      const line = bag.find((i) => i.id === t.dataset.id);
      if (line) { line.qty += Number(t.dataset.qty); if (line.qty < 1) bag = bag.filter((i) => i !== line); save(); renderBag(); }
    } else if (t.matches('[data-remove]')) { bag = bag.filter((i) => i.id !== t.dataset.remove); save(); renderBag(); }
    else if (t.matches('[data-cart-open]')) openCart();
    else if (t.matches('[data-cart-close]')) closeCart();
    else if (t.matches('[data-quick]')) openQuick(t.dataset.quick);
    else if (t.matches('[data-qv-close]')) closeQuick();
    else if (t.matches('[data-checkout]')) checkout();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeCart(); closeQuick(); setMenu(false); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.card-media[data-quick]')) { e.preventDefault(); openQuick(e.target.dataset.quick); }
  });

  function checkout() {
    if (!bag.length) { toast('Your bag is empty'); return; }
    const lines = bag.map((i) => `• ${i.qty} × ${byId[i.id].name} — ${fmt(byId[i.id].price * i.qty)}`);
    const total = fmt(bag.reduce((a, i) => a + i.qty * byId[i.id].price, 0));
    const msg = `Hello LAUDAY, I'd like to order:\n${lines.join('\n')}\nSubtotal: ${total}\n\nName:\nShipping address:`;
    const { whatsapp, email } = C.checkout;
    if (whatsapp) window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    else window.location.href = `mailto:${email}?subject=${encodeURIComponent('LAUDAY order')}&body=${encodeURIComponent(msg)}`;
  }

  /* ---------- quick view ---------- */
  const qv = $('[data-qv]');
  let qvId = null;
  function openQuick(id) {
    const p = byId[id];
    if (!p || id === 'set') return;
    qvId = id;
    $('[data-qv-img]').src = p.image;
    $('[data-qv-img]').alt = `LAUDAY ${p.name}`;
    $('[data-qv-tag]').textContent = `${String(p.step).padStart(2, '0')} · ${p.tag}`;
    $('[data-qv-title]').textContent = p.name;
    $('[data-qv-desc]').textContent = p.desc;
    $('[data-qv-ing]').textContent = p.ingredients;
    $('[data-qv-how]').textContent = p.how;
    $('[data-qv-size]').textContent = p.size;
    $('[data-qv-price]').textContent = fmt(p.price);
    qv.classList.add('is-open');
    qv.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    lenis && lenis.stop();
    setTimeout(() => $('.qv-close').focus(), 50);
  }
  function closeQuick() {
    if (!qv.classList.contains('is-open')) return;
    qv.classList.remove('is-open');
    qv.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    lenis && lenis.start();
  }
  $('[data-qv-add]').addEventListener('click', () => { if (qvId) { add(qvId); closeQuick(); openCart(); } });

  /* ---------- club form ---------- */
  $('[data-club-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = e.target.email;
    const note = $('[data-club-note]');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) { note.textContent = 'Please enter a valid email address.'; input.focus(); return; }
    note.textContent = "Thank you — you're on the list. Your 10% code is on its way.";
    input.value = '';
  });

  /* ---------- mobile menu ---------- */
  const toggle = $('[data-menu-toggle]');
  const setMenu = (on) => {
    document.body.classList.toggle('menu-open', on);
    toggle.setAttribute('aria-expanded', on);
    toggle.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('[data-mobile-menu] a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  renderBag();

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  // in-page links glide with Lenis and clear the fixed header
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = id === '#top' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    closeCart();
    if (lenis) lenis.scrollTo(target, { offset: id === '#serum' || id === '#ritual' ? 0 : -60 });
    else (target === 0 ? window : target).scrollIntoView?.({ behavior: reduce ? 'auto' : 'smooth' }) ?? window.scrollTo(0, 0);
  }));

  /* ---------- hero video (plays once, then rests on the last frame) ---------- */
  const video = $('[data-hero-video]');
  const startHeroVideo = () => {
    if (reduce || !video) return;
    const conn = navigator.connection;
    if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ''))) return;
    const source = $('source', video);
    source.src = window.innerWidth < 768 ? source.dataset.srcMobile : source.dataset.srcDesktop;
    video.load();
    video.addEventListener('playing', () => video.classList.add('is-playing'), { once: true });
    video.play().catch(() => {});
  };

  /* ---------- meet LAUDAY: presenter video (HeyGen) ----------
     In view it plays muted on a loop with captions; "Tap for sound" restarts it with sound.
     Captions come from the <track> files and are drawn in our own styled box, in ID or EN. */
  const meet = $('[data-meet]');
  if (meet) {
    const v = $('[data-meet-video]', meet);
    const source = $('source', v);
    const cap = $('[data-meet-caption]', meet);
    const playBtn = $('[data-meet-play]', meet);
    const playLabel = $('[data-meet-play-label]', meet);
    const soundBtn = $('[data-meet-sound]', meet);
    const bar = $('[data-meet-progress]', meet);
    const conn = navigator.connection;
    const lite = reduce || (conn && (conn.saveData || /2g/.test(conn.effectiveType || '')));
    let lang = 'id', loaded = false, mode = 'idle', raf = 0;
    const load = () => {
      if (loaded) return;
      loaded = true;
      source.src = window.innerWidth < 768 ? source.dataset.srcMobile : source.dataset.srcDesktop;
      v.load();
    };
    const labels = { idle: 'Play with sound', preview: 'Tap for sound', ended: 'Watch again', paused: 'Resume' };
    const setMode = (m) => {
      mode = m;
      meet.classList.toggle('is-preview', m === 'preview');
      meet.classList.toggle('is-sound', m === 'sound');
      meet.classList.toggle('is-ended', m === 'ended');
      meet.classList.remove('is-paused');
      playLabel.textContent = labels[m] || labels.idle;
    };
    const syncSound = () => {
      const on = mode === 'sound' && !v.muted;
      soundBtn.textContent = on ? 'Sound on' : 'Sound off';
      soundBtn.setAttribute('aria-pressed', String(on));
      soundBtn.classList.toggle('is-active', on);
    };
    const showCue = () => {
      const track = [...v.textTracks].find((t) => t.language === lang);
      const cue = track && track.activeCues && track.activeCues[0];
      cap.replaceChildren();
      if (cue) { const s = document.createElement('span'); s.textContent = cue.text; cap.append(s); }
    };
    const setLang = (l) => {
      lang = l;
      $$('[data-meet-lang]', meet).forEach((b) => { const on = b.dataset.meetLang === l; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
      showCue();
    };
    [...v.textTracks].forEach((t) => { t.mode = 'hidden'; t.addEventListener('cuechange', showCue); });

    const tick = () => { bar.style.transform = `scaleX(${v.duration ? v.currentTime / v.duration : 0})`; raf = requestAnimationFrame(tick); };
    v.addEventListener('play', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); meet.classList.remove('is-paused'); });
    v.addEventListener('pause', () => {
      cancelAnimationFrame(raf);
      if (mode === 'sound' && !v.ended) { meet.classList.add('is-paused'); playLabel.textContent = labels.paused; }
    });
    v.addEventListener('ended', () => { cap.replaceChildren(); if (mode === 'sound') { setMode('ended'); syncSound(); } });

    const playWithSound = () => {
      load();
      v.loop = false;
      v.muted = false;
      v.currentTime = 0;
      setMode('sound');
      syncSound();
      // If the browser refuses sound, fall back to muted playback with captions.
      v.play().catch(() => { v.muted = true; syncSound(); v.play().catch(() => {}); });
    };
    const toggle = () => {
      if (mode === 'sound') { if (v.paused) v.play().catch(() => {}); else v.pause(); }
      else playWithSound();
    };
    playBtn.addEventListener('click', toggle);
    v.addEventListener('click', toggle);
    soundBtn.addEventListener('click', () => {
      if (mode !== 'sound') return playWithSound();
      v.muted = !v.muted;
      syncSound();
    });
    $$('[data-meet-lang]', meet).forEach((b) => b.addEventListener('click', () => setLang(b.dataset.meetLang)));

    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (mode === 'idle' && !lite) {
          load();
          v.muted = true;
          v.loop = true;
          v.play().then(() => { if (mode === 'idle') { setMode('preview'); syncSound(); } }).catch(() => {});
        } else if (mode === 'preview') v.play().catch(() => {});
      } else if (!v.paused) v.pause();
    }, { threshold: 0.45 }).observe(meet);
  }

  /* ---------- hero motes: a few drifting gold sparks ---------- */
  const motes = $('[data-motes]');
  let motesOn = true;
  if (motes && !reduce) {
    const ctx = motes.getContext('2d');
    let w = 0, h = 0, dpr = 1;
    const seed = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
    const dots = Array.from({ length: 46 }, (_, i) => ({ x: seed(i + 1), y: seed(i + 50), r: 0.6 + seed(i + 99) * 1.8, s: 0.004 + seed(i + 7) * 0.012, p: seed(i + 3) * 6.28 }));
    const size = () => { dpr = Math.min(2, window.devicePixelRatio || 1); w = motes.clientWidth; h = motes.clientHeight; motes.width = w * dpr; motes.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); window.addEventListener('resize', size);
    const draw = (t) => {
      if (motesOn) {
        ctx.clearRect(0, 0, w, h);
        for (const d of dots) {
          const y = ((d.y - t * 0.00002 * (d.s * 900)) % 1 + 1) % 1;
          const x = d.x + Math.sin(t * 0.0004 + d.p) * 0.01;
          const a = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.002 + d.p));
          const g = ctx.createRadialGradient(x * w, y * h, 0, x * w, y * h, d.r * 4);
          g.addColorStop(0, `rgba(255,236,190,${a})`);
          g.addColorStop(1, 'rgba(253,198,109,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(x * w, y * h, d.r * 4, 0, Math.PI * 2); ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  /* ---------- 3D serum sequence (HyperFrames render, 120 frames) ---------- */
  const SEQ = { count: 120, path: (i) => `assets/seq/serum/${String(i + 1).padStart(3, '0')}.webp` };
  const canvas = $('[data-serum-canvas]');
  const sctx = canvas.getContext('2d');
  const frames = new Array(SEQ.count);
  let current = 0;
  let loadedFirst = null;
  const loadFrame = (i) => new Promise((res) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { frames[i] = img; res(img); };
    img.onerror = () => res(null);
    img.src = SEQ.path(i);
  });
  const preloadSequence = async () => {
    loadedFirst = loadFrame(0);
    await loadedFirst;
    drawFrame(0);
    // load in a spread order so scrubbing early anywhere finds a near frame
    const order = [];
    for (let step = 16; step >= 1; step = Math.floor(step / 2)) for (let i = 0; i < SEQ.count; i += step) if (!order.includes(i)) order.push(i);
    for (let k = 0; k < order.length; k += 6) await Promise.all(order.slice(k, k + 6).map((i) => (frames[i] ? null : loadFrame(i))));
  };
  const nearest = (i) => { for (let d = 0; d < SEQ.count; d += 1) { if (frames[i - d]) return frames[i - d]; if (frames[i + d]) return frames[i + d]; } return null; };
  // How far the dropper is lifted at a frame (matches the timing in film-3d/compositions/serum.html)
  const openAt = (i) => {
    const t = (i / (SEQ.count - 1)) * 8;
    const e = (x) => { const c = Math.min(1, Math.max(0, x)); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };
    return t < 6.3 ? e((t - 2.4) / 1.4) : 1 - e((t - 6.3) / 1.15);
  };
  let cw = 0, ch = 0;
  const sizeCanvas = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = canvas.clientWidth; ch = canvas.clientHeight;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawFrame(current);
  };
  function drawFrame(i) {
    current = i;
    const img = frames[i] || nearest(i);
    if (!img || !cw) return;
    const fw = img.naturalWidth, fh = img.naturalHeight;
    sctx.fillStyle = '#071534';
    sctx.fillRect(0, 0, cw, ch);
    if (cw / ch >= 1) {
      const s = Math.max(cw / fw, ch / fh);
      const shift = cw > 900 ? Math.min(cw * 0.1, 170) : 0;
      sctx.drawImage(img, (cw - fw * s) / 2 + shift, (ch - fh * s) / 2, fw * s, fh * s);
    } else {
      // portrait: frame fills ~64% of the height; follow the dropper as it lifts
      const s = (ch * 0.64) / fh;
      const fx = 0.5 + 0.075 * openAt(i);
      sctx.drawImage(img, cw / 2 - fw * s * fx, ch * 0.08, fw * s, fh * s);
    }
  }
  window.addEventListener('resize', sizeCanvas);

  /* ---------- loader, then everything that animates ---------- */
  const loader = $('.loader');
  const heroImg = $('.hero-img');
  const heroReady = new Promise((res) => (heroImg.complete ? res() : (heroImg.onload = heroImg.onerror = res)));
  const minTime = new Promise((res) => setTimeout(res, reduce ? 0 : 1100));

  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.to('.loader-mark span', { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out' });
    gsap.to('.loader-bar i', { scaleX: 0.85, duration: 1.4, ease: 'power2.out' });
  }
  sizeCanvas();
  preloadSequence();

  Promise.all([heroReady, minTime, loadedFirst || Promise.resolve()]).then(() => {
    if (!hasGsap) { loader.remove(); startHeroVideo(); return; }
    const tl = gsap.timeline();
    tl.to('.loader-bar i', { scaleX: 1, duration: 0.3, ease: 'power2.out' })
      .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1.0, ease: 'expo.inOut' })
      .set('.loader', { display: 'none' })
      .fromTo('[data-hero-media]', { scale: 1.12 }, { scale: 1, duration: 2.2, ease: 'expo.out' }, '-=0.75')
      .fromTo('.hero-title .split-line > span', { yPercent: 110 }, { yPercent: 0, duration: 1.2, stagger: 0.09, ease: 'expo.out' }, '-=1.9')
      .fromTo('[data-hero-reveal]', { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.1, ease: 'power3.out' }, '-=1.0')
      .fromTo('.site-header', { yPercent: -100 }, { yPercent: 0, duration: 1, ease: 'expo.out', clearProps: 'transform' }, '-=1.1')
      .add(startHeroVideo, '-=0.6');
    initScroll();
  });

  function initScroll() {
    const header = $('[data-header]');
    // header: solid after leaving the top, hides on scroll down, dark over navy sections
    const darkSections = $$('.serum, .marquee, .promise, .club, .site-footer');
    const headerState = (self) => {
      const y = self ? self.scroll() : window.scrollY;
      header.classList.toggle('is-solid', y > 40);
      if (self && !document.body.classList.contains('menu-open')) header.classList.toggle('is-hidden', self.direction === 1 && y > 600);
      header.classList.toggle('is-dark', darkSections.some((s) => { const r = s.getBoundingClientRect(); return r.top <= 38 && r.bottom >= 38; }));
    };
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: headerState });
    headerState();

    // hero: scroll parallax and pointer depth
    gsap.to('[data-hero-media] picture, [data-hero-video]', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-copy', { yPercent: -18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onToggle: (s) => { motesOn = s.isActive; } });
    if (!reduce && window.matchMedia('(hover: hover)').matches) {
      const qx = gsap.quickTo('[data-hero-media]', 'x', { duration: 1.2, ease: 'power3.out' });
      const qy = gsap.quickTo('[data-hero-media]', 'y', { duration: 1.2, ease: 'power3.out' });
      $('.hero').addEventListener('pointermove', (e) => { qx((e.clientX / window.innerWidth - 0.5) * -22); qy((e.clientY / window.innerHeight - 0.5) * -14); });
    }

    // marquee: endless, nudged by scroll velocity
    const mq = gsap.to('[data-marquee]', { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
    let mqRest;
    ScrollTrigger.create({ onUpdate: (s) => {
      mq.timeScale(Math.min(4, 1 + Math.abs(s.getVelocity()) / 900));
      clearTimeout(mqRest);
      mqRest = setTimeout(() => gsap.to(mq, { timeScale: 1, duration: 1.2, ease: 'power2.out' }), 120);
    } });

    // the 3D serum: scroll drives the frame, and the copy beats in and out
    const state = { f: 0 };
    const beats = $$('[data-beat]');
    const dots = $$('[data-dot]');
    const seq = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '[data-serum]', start: 'top top', end: 'bottom bottom', scrub: reduce ? true : 0.6,
        onUpdate: (self) => {
          const p = self.progress;
          const active = p < 0.29 ? 0 : p < 0.52 ? 1 : p < 0.76 ? 2 : 3;
          dots.forEach((d, i) => d.classList.toggle('is-active', i === active));
        },
      },
    });
    seq.to(state, { f: SEQ.count - 1, duration: 0.92, onUpdate: () => drawFrame(Math.round(state.f)) }, 0);
    const show = (el, at) => seq.fromTo(el, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.05, ease: 'power2.out' }, at);
    const hide = (el, at) => seq.to(el, { autoAlpha: 0, y: -40, duration: 0.05, ease: 'power2.in' }, at);
    gsap.set(beats[0], { autoAlpha: 1, y: 0 });
    hide(beats[0], 0.24);
    show(beats[1], 0.3); hide(beats[1], 0.47);
    show(beats[2], 0.53); hide(beats[2], 0.7);
    show(beats[3], 0.77);
    seq.to({}, { duration: 0.08 }, 0.92);

    // ritual: horizontal travel while pinned (desktop); native swipe on small screens
    const mm = gsap.matchMedia();
    mm.add('(min-width: 861px)', () => {
      const trackEl = $('[data-ritual-track]');
      const dist = () => trackEl.scrollWidth - window.innerWidth;
      const move = gsap.to(trackEl, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '[data-ritual]', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      $$('.step', trackEl).forEach((step) => {
        gsap.fromTo(step, { rotateY: -14, z: -60 }, { rotateY: 10, z: 0, ease: 'none', scrollTrigger: { trigger: step, containerAnimation: move, start: 'left right', end: 'right left', scrub: true } });
        gsap.fromTo($('img', step), { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: step, containerAnimation: move, start: 'left right', end: 'right left', scrub: true } });
      });
    });

    // parallax images
    $$('[data-parallax]').forEach((el) => {
      const media = $('img', el);
      gsap.fromTo(media, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // headings rise line by line, blocks fade up
    $$('[data-split]').forEach((el) => {
      if (el.closest('.hero')) return;
      gsap.fromTo($$('.split-line > span', el), { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
    });
    $$('[data-reveal]').forEach((el) => {
      gsap.fromTo(el, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    gsap.set('[data-card]', { opacity: 0 });
    ScrollTrigger.batch('[data-card]', {
      start: 'top 90%',
      onEnter: (els) => gsap.fromTo(els, { y: 50, opacity: 0, rotateX: 8 }, { y: 0, opacity: 1, rotateX: 0, duration: 1.1, stagger: 0.09, ease: 'power3.out', transformPerspective: 900 }),
    });

    window.addEventListener('load', () => ScrollTrigger.refresh());
  }
})();
