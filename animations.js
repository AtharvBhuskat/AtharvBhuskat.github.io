/* ================================================================
   Atharv Bhuskat — motion layer
   (runs after script.js and reuses its helpers: $, $$, sleep, rand, letters, renderName…)
   ================================================================ */
(() => {
  const root = document.documentElement;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MOBILE = () => innerWidth <= 860;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const BOUNCE = 'cubic-bezier(.3,1.5,.5,1)';

  /* ---------------- smooth scrolling (Lenis) ---------------- */
  let lenis = null;
  if (!REDUCE && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, anchors: { offset: -64 } });
    window.__lenis = lenis;
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  /* ================================================================
     1 · INTRO — a design-file canvas that zooms into the hero frame
     ================================================================ */
  const FRAMES = [
    // [label, x, y, w, h, colour]  (world coords, hero frame is centred on 0,0)
    ['About', -650, -130, 300, 240, '#f5c518'],
    ['Contact', -120, -430, 250, 165, '#8b5cf6'],
    ['AisleGraph', 300, -210, 300, 225, '#27bdf0'],
    ['Marketing CRM', 300, 110, 270, 195, '#e3195a'],
    ['DocuMind', -620, 185, 240, 170, '#141418'],
    ['Code Analyzer', -250, 225, 330, 170, '#eaa823'],
    ['Sensors', 650, -95, 220, 175, '#26b277'],
    ['Intrusion', 640, 160, 210, 150, '#8b5cf6'],
  ];
  const HW = 480, HH = 300; // hero frame size in world units

  function skeleton([label, x, y, w, h, c], i) {
    return `<div class="if" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;--c:${c};--d:${i * 90}ms">
      <span class="if-label">${label}</span>
      <div class="sk"><i class="sk-line"></i><div class="sk-row"><i class="sk-big"></i><div class="sk-col"><i></i><i></i></div></div>
      <i class="sk-line s"></i><i class="sk-line xs"></i><div class="sk-row"><i class="sk-btn"></i><i class="sk-btn ghost"></i></div></div>
    </div>`;
  }
  function miniHero() {
    const cols = ['#c6f432', '#ff5a1f', '#2a2140', '#2f3bd6', '#ff5a1f', '#d6197a'];
    const fonts = ['Bagel Fat One', 'Archivo Black', 'Fraunces', 'Rubik Mono One', 'Pixelify Sans', 'Anton'];
    const word = [...'ATHARV'].map((ch, k) => `<span style="font-family:'${fonts[k]}';color:${k === 1 ? '#2a2140' : cols[k]};${k === 1 ? 'background:#ff5a1f;padding:0 3px;' : ''}">${k === 2 ? 'h' : ch}</span>`).join('');
    return `<div class="if if-hero" style="left:${-HW / 2}px;top:${-HH / 2}px;width:${HW}px;height:${HH}px;--d:0ms">
      <span class="if-label">atharv.fig / Hero</span>
      <div class="mh">
        <i class="mh-note"></i><i class="mh-term"></i><i class="mh-year"></i>
        <div class="mh-badge"><img src="assets/me.jpg" alt=""><i></i><i></i></div>
        <div class="mh-name">${word}</div>
        <div class="mh-tapes"><i style="background:#e3195a"></i><i style="background:#141418"></i><i style="background:#2f3bd6"></i><i style="background:#26b277"></i></div>
        <div class="mh-tb"></div>
      </div>
    </div>`;
  }

  async function playIntro() {
    const intro = $('#intro'), world = $('#introWorld'), cursor = $('#introCursor'), zoomEl = $('#introZoom');
    world.innerHTML = FRAMES.map(skeleton).join('') + miniHero();
    lenis?.stop();
    scrollTo(0, 0);

    const vw = innerWidth, vh = innerHeight;
    const s0 = vw < 700 ? Math.min(vw / 900, vh / 1050) : Math.min(vw / 1750, vh / 1050); // whole board in view (phones: crop the edges so it stays readable)
    const s1 = Math.max(vw / HW, vh / HH) * 1.02;          // hero frame fills the screen
    let skipped = false, current = s0 * 0.8;
    const setScale = (s) => { current = s; world.style.transform = `translate(${vw / 2}px, ${vh / 2}px) scale(${s})`; zoomEl.textContent = `${Math.round((s / s1) * 100)}%`; };
    const tween = (from, to, ms, fn = ease) => new Promise((res) => {
      const t0 = performance.now();
      const step = (t) => {
        if (skipped) return res();
        const p = clamp((t - t0) / ms);
        setScale(from + (to - from) * fn(p));
        p < 1 ? requestAnimationFrame(step) : res();
      };
      requestAnimationFrame(step);
    });
    const skip = () => { skipped = true; };
    intro.addEventListener('pointerdown', skip, { once: true });
    addEventListener('keydown', skip, { once: true });

    setScale(current);
    requestAnimationFrame(() => intro.classList.add('show'));

    // frames appear while the board eases in
    await tween(current, s0, 1300);
    // the "Atharv" cursor glides to the hero frame and clicks it
    if (!skipped) {
      cursor.style.translate = `${vw * 0.82}px ${vh * 0.88}px`;
      cursor.classList.add('on');
      await sleep(60);
      cursor.style.translate = `${vw / 2 - 40}px ${vh / 2 + 10}px`;
      await sleep(850);
      cursor.classList.add('click');
      $('.if-hero', world).classList.add('sel');
      await sleep(350);
    }
    // zoom into the hero
    if (!skipped) {
      intro.classList.add('zooming');
      cursor.classList.remove('on');
      await tween(s0, s1, 1000, (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2));
    }
    sessionStorage.setItem('introSeen', '1');
    intro.classList.add('out');
    root.classList.remove('intro');
    lenis?.start();
    heroEntrance();
    await sleep(600);
    intro.remove();
  }

  /* ================================================================
     2 · HERO entrance + the wandering "Atharv" cursor
     ================================================================ */
  function heroEntrance() {
    if (REDUCE) return;
    const pop = (el, delay, from = { opacity: 0, scale: 0.4 }, dur = 650) =>
      el && el.animate([from, { opacity: 1, scale: 1, translate: el.style.translate || '0 0' }], { duration: dur, delay, easing: BOUNCE, fill: 'backwards' });

    const order = ['.clock', '.sticky', '.stk-term', '.stk-board', '.stk-bug', '.stk-year', '.resume-stk'];
    order.forEach((sel, i) => pop($(sel, hero), 250 + i * 90));
    // badge drops in on its lanyard
    $('.badge-wrap')?.animate([{ translate: '0 -120%' }, { translate: '0 0' }], { duration: 1100, delay: 200, easing: 'cubic-bezier(.25,1.45,.45,1)', fill: 'backwards' });
    // name letters fall in one by one
    $$('.letter').forEach((l, k) => l.animate(
      [{ translate: '0 -140px', opacity: 0 }, { translate: '0 0', opacity: 1 }],
      { duration: 700, delay: 120 + k * 85, easing: BOUNCE, fill: 'backwards' }));
    // frame becomes "selected", like clicking a layer in a design tool
    const frameWrap = $('.frame-wrap');
    frameWrap.classList.add('selected');
    setTimeout(() => frameWrap.classList.remove('selected'), 4200);
    $$('.tape-label').forEach((t, k) => t.animate(
      [{ opacity: 0, scale: 1.6, rotate: '0deg' }, { opacity: 1, scale: 1 }],
      { duration: 500, delay: 900 + k * 110, easing: BOUNCE, fill: 'backwards' }));
    $('.available')?.animate([{ opacity: 0, translate: '-50% 16px' }, { opacity: 1, translate: '-50% 0' }], { duration: 600, delay: 800, easing: 'ease-out', fill: 'backwards' });
    const tbx = MOBILE() ? '-50%' : '0px'; // phones centre the toolbar with translate, so keep that while it slides up
    $('#toolbar')?.animate([{ opacity: 0, translate: `${tbx} 40px` }, { opacity: 1, translate: `${tbx} 0px` }], { duration: 700, delay: 1300, easing: BOUNCE, fill: 'backwards' });
    // the curve draws itself
    const curve = $('.hero-curve path');
    if (curve) {
      const len = curve.getTotalLength();
      curve.animate([{ strokeDasharray: len, strokeDashoffset: len }, { strokeDasharray: len, strokeDashoffset: 0 }], { duration: 1600, delay: 500, easing: 'ease-in-out', fill: 'backwards' });
    }
    if (!MOBILE()) setTimeout(startPeerCursor, 2600);
  }

  function startPeerCursor() {
    const c = document.createElement('div');
    c.className = 'peer-cursor';
    c.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M3 2l7.5 19 2.6-7.9L21 10.5z" fill="#e3195a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg><span>Atharv</span>`;
    hero.appendChild(c);
    let userTouched = false;
    ['#name', '#toolbar'].forEach((s) => $(s).addEventListener('pointerdown', () => (userTouched = true)));
    const spots = () => {
      const H = hero.getBoundingClientRect();
      const rel = (el, fx = 0.5, fy = 0.5) => { const r = el.getBoundingClientRect(); return [r.left - H.left + r.width * fx, r.top - H.top + r.height * fy]; };
      return [rel($('.sticky'), 0.7, 0.8), rel($('.id-card'), 0.3, 0.6), rel($('.resume-stk'), 0.4, 0.5), rel($('.available mark'), 0.6, 0.6), rel($('.stk-term'), 0.6, 0.7)];
    };
    let n = 0;
    const loop = async () => {
      if (!document.body.contains(c)) return;
      const H = hero.getBoundingClientRect();
      if (H.bottom > 0 && H.top < innerHeight) {
        if (n % 3 === 1 && !userTouched) {
          // visit a letter and restyle it, like a collaborator playing with the file
          const ls = $$('.letter'), k = Math.floor(Math.random() * ls.length), r = ls[k].getBoundingClientRect();
          c.style.translate = `${r.left - H.left + r.width * 0.5}px ${r.top - H.top + r.height * 0.6}px`;
          await sleep(1300);
          c.classList.add('click');
          letters[k] = { s: (letters[k].s + 1 + Math.floor(Math.random() * 4)) % STYLES.length, color: null };
          renderName(k);
          setTimeout(() => c.classList.remove('click'), 300);
        } else {
          const [x, y] = spots()[Math.floor(Math.random() * 5)];
          c.style.translate = `${x}px ${y}px`;
        }
        n++;
      }
      setTimeout(loop, 2600 + Math.random() * 1600);
    };
    const [x, y] = spots()[0];
    c.style.translate = `${x}px ${y}px`;
    requestAnimationFrame(() => c.classList.add('on'));
    setTimeout(loop, 900);
  }

  /* ================================================================
     3 · TEXT effects: line reveals + word-by-word statement
     ================================================================ */
  function splitLines(el) {
    const parts = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = parts.map((p, i) => `<span class="ln"><span class="ln-in" style="transition-delay:${i * 110}ms">${p.trim()}</span></span>`).join('');
    el.classList.add('lines');
  }
  $$('.mega, .mega-2, .talk h2').forEach(splitLines);

  // statement: wrap every word so it can light up as you scroll
  const statement = $('.statement');
  const wordSpans = [];
  if (statement) {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.appendChild(s); wordSpans.push(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) { n.classList.add('w'); wordSpans.push(n); }
      });
    };
    walk(statement);
    statement.classList.add('words');
  }

  // generic "in view" observer for the CSS-driven effects
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
  $$('.lines, .f-stage, .folder, .blocks, .hand.big-hand, .about-hand, .whatsup, .deck-end .outline-btn, .stripes, .comment, .marquee').forEach((el) => io.observe(el));
  $$('.blocks .blk').forEach((b, k) => b.style.setProperty('--k', k));
  $$('.tool-card').forEach((c, k) => (c.style.transitionDelay = `${k * 90}ms`));
  $$('.job').forEach((j, k) => (j.style.transitionDelay = `${k * 60}ms`));
  $$('.f-stage').forEach((st) => $$('.fnote', st).forEach((n, k) => n.style.setProperty('--k', k)));

  /* ================================================================
     4 · SCROLL-LINKED: deck fan, word highlight, parallax, folder depth
     ================================================================ */
  const deck = $('#deck'), workIntro = $('.work-intro');
  const polaroids = $$('.polaroid');
  const folders = $$('.folder');
  const bar = $('#scrollProgress');
  let ticking = false;

  function onScroll() {
    ticking = false;
    const vh = innerHeight;
    // reading progress bar
    const max = document.documentElement.scrollHeight - vh;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;

    // deck fans open as it scrolls into view
    if (deck && workIntro) {
      const r = workIntro.getBoundingClientRect();
      const p = clamp((vh - r.top) / (vh * 0.85));
      deck.style.setProperty('--fan', ease(p).toFixed(3));
    }
    // statement words light up as you read down
    if (statement && wordSpans.length) {
      const r = statement.getBoundingClientRect();
      const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.25));
      const lit = Math.floor(p * (wordSpans.length + 1));
      wordSpans.forEach((w, i) => w.classList.toggle('lit', i < lit));
    }
    // polaroids drift (parallax)
    polaroids.forEach((pol, i) => {
      const r = pol.getBoundingClientRect();
      const d = (r.top + r.height / 2 - vh / 2) / vh;
      pol.style.transform = `translateY(${(d * (i ? -60 : -90)).toFixed(1)}px)`;
    });
    // stacked folders, dealt like cards: each new folder flies in from the side, spinning,
    // and lands on the pile; the one underneath tips back in 3D and stays slightly crooked
    folders.forEach((f, i) => {
      const body = $('.folder-body', f);
      if (getComputedStyle(f).position !== 'sticky') { f.style.transform = ''; body.style.filter = ''; return; }
      const myTop = parseFloat(getComputedStyle(f).top);
      const raw = i === 0 ? 1 : clamp(1 - (f.getBoundingClientRect().top - myTop) / (vh * 0.8));
      const e = 1 - Math.pow(1 - raw, 3);            // ease-out: fast throw, soft landing
      const side = i % 2 ? -1 : 1;                    // deal from right, then left, alternating
      const next = folders[i + 1];
      let q = 0;
      if (next) {
        const nTop = parseFloat(getComputedStyle(next).top);
        q = clamp(1 - (next.getBoundingClientRect().top - nTop) / (vh * 0.8));
      }
      const tx = (1 - e) * side * innerWidth * 0.55;
      const ty = (1 - e) * 140;
      const spin = (1 - e) * side * 14 + q * side * -1.6;   // spin in, then rest a little crooked on the pile
      const tipBack = q * 14;                                // 3D tilt away once covered
      const sc = (0.9 + e * 0.1) * (1 - q * 0.06);
      const t = `perspective(1600px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotateX(${tipBack.toFixed(2)}deg) rotate(${spin.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      f.style.transform = (e >= 1 && q <= 0) ? '' : t;
      f.style.boxShadow = '';
      body.style.transform = '';
      body.style.filter = q > 0.01 ? `brightness(${(1 - q * 0.32).toFixed(3)})` : '';
    });
  }
  function fitFolders() {
    folders.forEach((f) => {
      const body = $('.folder-body', f);
      body.style.zoom = '';
      if (getComputedStyle(f).position !== 'sticky') return;
      const avail = innerHeight - parseFloat(getComputedStyle(f).top) - 44 - 14;
      const h = body.offsetHeight;
      if (h > avail) body.style.zoom = (avail / h).toFixed(4);
    });
    if (typeof drawConnectors === 'function') drawConnectors();
  }
  fitFolders();
  addEventListener('resize', fitFolders);
  document.fonts.ready.then(fitFolders);
  const requestTick = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', requestTick, { passive: true });
  addEventListener('resize', requestTick);
  onScroll();

  /* ================================================================
     5 · little touches
     ================================================================ */
  // mascot blinks every few seconds
  const eyes = $('#eyes');
  if (eyes && !REDUCE) setInterval(() => {
    eyes.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)' }, { transform: 'scaleY(1)' }], { duration: 220, easing: 'ease-in-out' });
  }, 3800);

  // magnetic pull on the main call-to-action buttons
  if (!REDUCE && matchMedia('(pointer:fine)').matches) {
    $$('.nav-cta, .outline-btn, .contact-btn, .resume-stk .dl, .reply').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * 10}px, ${((e.clientY - r.top) / r.height - 0.5) * 8}px)`;
      });
      el.addEventListener('pointerleave', () => (el.style.transform = ''));
    });
  }

  /* ---------------- go ---------------- */
  if (root.classList.contains('intro')) {
    // wait for fonts so the mini hero looks right, but never longer than ~0.9s
    Promise.race([document.fonts.ready, sleep(900)]).then(playIntro);
  } else {
    heroEntrance();
  }
})();
