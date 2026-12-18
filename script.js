/* ================================================================
   Atharv Bhuskat — portfolio interactions
   ================================================================ */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

$('#year').textContent = new Date().getFullYear();

/* ---------------- rulers ---------------- */
function buildRulers() {
  $$('[data-ruler]').forEach((r) => {
    const w = r.offsetWidth;
    let html = '';
    for (let x = 0; x <= w; x += 10) {
      const cls = x % 100 === 0 ? 'maj' : x % 50 === 0 ? 'mid' : 'min';
      html += `<i class="${cls}" style="left:${x}px"></i>`;
      if (x % 100 === 0 && x > 0) html += `<span style="left:${x}px">${x}</span>`;
    }
    r.innerHTML = html;
  });
}
buildRulers();
addEventListener('resize', buildRulers);

/* ---------------- live clock (Ottawa) ---------------- */
const clock = $('#clock');
const tick = () => {
  clock.textContent = new Date().toLocaleTimeString('en-US', { timeZone: 'America/Toronto' }) + ' · OTTAWA';
};
tick(); setInterval(tick, 1000);

/* ---------------- EAN-13 barcodes (real encoding) ---------------- */
const L = ['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
const R = ['1110010','1100110','1101100','1000010','1011100','1001110','1010000','1000100','1001000','1110100'];
const G = R.map((c) => [...c].reverse().join(''));
const PARITY = ['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
function ean13Bits(code) {
  if (!/^\d{13}$/.test(code)) { // not an EAN-13: just make a deterministic pattern
    let s = '101'; for (let i = 0; i < 89; i++) s += (code.charCodeAt(i % Math.max(1, code.length)) * (i + 7)) % 3 ? '1' : '0'; return s + '101';
  }
  const d = [...code].map(Number);
  let bits = '101';
  for (let i = 1; i <= 6; i++) bits += (PARITY[d[0]][i - 1] === 'L' ? L : G)[d[i]];
  bits += '01010';
  for (let i = 7; i <= 12; i++) bits += R[d[i]];
  return bits + '101';
}
function drawBarcode(svg, code, color) {
  const bits = ean13Bits(code);
  svg.setAttribute('viewBox', `0 0 ${bits.length} 30`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.innerHTML = [...bits].map((b, i) => (b === '1' ? `<rect x="${i}" y="0" width="1.02" height="30" fill="${color}"/>` : '')).join('');
}
drawBarcode($('#barcode'), '4006381333931', '#141418');

/* ================================================================
   HERO: clickable name letters + toolbar
   ================================================================ */
const STYLES = [
  { f: '"Bagel Fat One"', c: '#c6f432', r: -4 },
  { f: '"Archivo Black"', c: '#2a2140', bg: '#ff5a1f', r: -3 },
  { f: '"Fraunces"', w: 900, i: 1, c: '#2a2140', r: 0 },
  { f: '"Rubik Mono One"', c: '#2f3bd6', r: 0, s: .55 },
  { f: '"Pixelify Sans"', w: 700, c: '#ff5a1f', r: 3, s: .6 },
  { f: '"Anton"', c: '#d6197a', r: 2 },
  { f: '"Unbounded"', w: 900, c: '#26b277', r: -2, s: .7 },
  { f: '"Instrument Serif"', i: 1, c: '#141418', r: 0, s: 1.1 },
  { f: '"Monoton"', c: '#e3195a', r: 0, s: .75 },
  { f: '"Syne"', w: 800, c: '#141418', bg: '#f5c518', r: 4, s: .7 },
  { f: '"Bungee Shade"', c: '#2f3bd6', r: -2, s: .7 },
  { f: '"Climate Crisis"', c: '#26b277', r: 0, s: .6 },
];
const WORD = 'ATHARV';
const nameEl = $('#name');
let letters = [0, 1, 2, 3, 4, 5].map((s, k) => ({ s: [0, 1, 2, 3, 4, 5][k], color: null }));
const lowerFor = new Set([2]); // Fraunces italic looks nicer lowercase

function renderLetter(span, st, k) {
  const S = STYLES[st.s];
  span.style.fontFamily = `${S.f}, var(--sans)`;
  span.style.fontWeight = S.w || 400;
  span.style.fontStyle = S.i ? 'italic' : 'normal';
  span.style.fontSize = `calc(clamp(70px, 11vw, 168px) * ${S.s || 1})`;
  span.style.setProperty('--lr', `${S.r}deg`);
  span.style.transform = `rotate(${S.r}deg)`;
  const color = st.color || S.c;
  if (S.bg) {
    span.style.background = st.color || S.bg;
    span.style.color = st.color ? '#141418' : S.c;
    span.style.padding = '.02em .14em';
    span.style.boxShadow = '6px 7px 0 #2a2140';
  } else {
    span.style.background = 'none'; span.style.color = color; span.style.padding = '0 .02em'; span.style.boxShadow = 'none';
  }
  span.textContent = S.i && lowerFor.has(st.s) ? WORD[k].toLowerCase() : WORD[k];
}
function renderName(animate = -1) {
  if (!nameEl.children.length) nameEl.innerHTML = [...WORD].map(() => '<span class="letter" role="button" tabindex="0"></span>').join('');
  $$('.letter', nameEl).forEach((sp, k) => {
    renderLetter(sp, letters[k], k);
    if (animate === k || animate === 'all') { sp.classList.remove('pop'); void sp.offsetWidth; sp.classList.add('pop'); }
  });
}
renderName();

// size label on the frame
const frame = $('#nameFrame');
new ResizeObserver(() => { $('#frameSize').textContent = `${Math.round(frame.offsetWidth)} × ${Math.round(frame.offsetHeight)}`; }).observe(frame);

// paint colour from swatches
let paint = '';
$('#swatches').addEventListener('click', (e) => {
  const b = e.target.closest('.sw'); if (!b) return;
  $$('.sw').forEach((s) => s.classList.toggle('on', s === b));
  paint = b.dataset.c;
});

/* ---- history for undo ---- */
const hero = $('#hero');
const history = [];
const snapshot = () => ({
  letters: letters.map((l) => ({ ...l })),
  drags: $$('.drag', hero).map((el) => [el, el.style.translate]),
});
const pushHistory = () => { history.push(snapshot()); if (history.length > 60) history.shift(); };
function undo() {
  const snap = history.pop(); if (!snap) return;
  letters = snap.letters; renderName('all');
  const known = new Set(snap.drags.map(([el]) => el));
  $$('.drag', hero).forEach((el) => { if (!known.has(el)) el.remove(); });
  snap.drags.forEach(([el, t]) => (el.style.translate = t));
}

nameEl.addEventListener('click', (e) => {
  const sp = e.target.closest('.letter'); if (!sp) return;
  const k = $$('.letter', nameEl).indexOf(sp);
  pushHistory();
  if (paint) letters[k].color = paint;
  else letters[k] = { s: (letters[k].s + 1 + Math.floor(Math.random() * 3)) % STYLES.length, color: null };
  renderName(k);
});
nameEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.click(); } });

$('#tbRemix').addEventListener('click', () => {
  pushHistory();
  letters = letters.map(() => ({ s: Math.floor(Math.random() * STYLES.length), color: null }));
  renderName('all');
});
$('#tbUndo').addEventListener('click', undo);
$('#tbTidy').addEventListener('click', () => {
  pushHistory();
  $$('.drag', hero).forEach((el) => (el.style.translate = '0px 0px'));
  letters = [0, 1, 2, 3, 4, 5].map((s) => ({ s, color: null }));
  renderName('all');
});

const STICKERS = ['🐍 python', '⚡ fastapi', '🐳 docker', '☁️ aws', '👁️ opencv', '🧪 pytest', '🐘 postgres', '🤖 rag', '📱 expo', '🔌 i2c', '🦀 c++', '🚀 ship it'];
function spawn(el) {
  pushHistory();
  const mobile = innerWidth <= 860;
  el.classList.add('drag');
  el.style.setProperty('--x', `${rand(12, 72)}%`);
  el.style.setProperty('--y', `${rand(14, 70)}%`);
  el.style.setProperty('--r', `${rand(-12, 12)}deg`);
  if (mobile) { el.style.position = 'absolute'; el.style.left = `${rand(5, 55)}%`; el.style.top = `${rand(20, 60)}%`; el.style.zIndex = 30; }
  hero.appendChild(el);
  el.animate([{ scale: .3, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 350, easing: 'cubic-bezier(.3,1.6,.5,1)' });
}
$('#tbSticker').addEventListener('click', () => {
  const s = document.createElement('div');
  s.className = 'stk mini-stk';
  s.textContent = pick(STICKERS);
  spawn(s);
});
$('#tbNote').addEventListener('click', () => {
  const n = document.createElement('div');
  n.className = 'stk toast-note';
  n.contentEditable = 'true';
  n.spellcheck = false;
  n.textContent = pick(['hire this guy?', 'nice site ✦', 'write something…', 'ship it 🚀']);
  n.style.userSelect = 'text';
  spawn(n);
});

/* ---- drag anything with .drag (works for spawned items too) ---- */
let drag = null;
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.drag');
  if (!el || e.button !== 0 || e.target.closest('input, label')) return;
  if (el.isContentEditable && document.activeElement === el) return; // editing a note
  const [tx, ty] = (el.style.translate || '0px 0px').split(' ').map((v) => parseFloat(v) || 0);
  drag = { el, sx: e.clientX, sy: e.clientY, tx, ty, moved: false };
});
document.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
  if (!drag.moved && Math.hypot(dx, dy) < 4) return;
  if (!drag.moved) { drag.moved = true; if (drag.el.closest('#hero')) pushHistory(); drag.el.classList.add('dragging'); }
  e.preventDefault();
  drag.el.style.translate = `${drag.tx + dx}px ${drag.ty + dy}px`;
});
const endDrag = () => {
  if (!drag) return;
  drag.el.classList.remove('dragging');
  if (drag.moved) drag.el.addEventListener('click', (ev) => ev.preventDefault(), { once: true, capture: true });
  drag = null;
};
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);

// hide floating toolbar (mobile) when hero is off-screen
new IntersectionObserver(([en]) => $('#toolbar').classList.toggle('hidden', !en.isIntersecting), { threshold: 0.05 }).observe(hero);

/* ---------------- nav: active section ---------------- */
const navMap = { hero: '#top', about: '#about', work: '#work', experience: '#experience', toolbox: '#toolbox', contact: '#toolbox' };
const navLinks = $$('.nav-links a');
const spy = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const href = navMap[en.target.id];
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === href));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
['hero', 'about', 'work', 'experience', 'toolbox', 'contact'].forEach((id) => spy.observe(document.getElementById(id)));
// projects section spans the folders too
spy.observe(Object.assign($('.folders'), { id: $('.folders').id || 'work-folders' }));
navMap['work-folders'] = '#work';

/* ---------------- deck → folder scroll (sticky-safe) ---------------- */
$$('.folder').forEach((f) => {
  const a = document.createElement('div');
  a.className = 'folder-anchor';
  f.before(a);
  f._anchor = a;
});
$$('#deck .card').forEach((card) => {
  card.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const f = $(card.getAttribute('href'));
    const i = $$('.folder').indexOf(f);
    const sticky = getComputedStyle(f).position === 'sticky';
    const offset = sticky ? 48 + 16 + i * 30 : 70;
    const top = f._anchor.getBoundingClientRect().top + scrollY - offset;
    if (window.__lenis) window.__lenis.scrollTo(top, { duration: 1.4 }); else scrollTo({ top, behavior: 'smooth' });
  });
});

/* ---------------- dashed connectors: notes → device ---------------- */
function drawConnectors() {
  $$('.f-stage').forEach((stage) => {
    let svg = $('.connectors', stage);
    if (!svg) {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.classList.add('connectors');
      stage.prepend(svg);
    }
    // positions relative to the stage from layout offsets (ignores transforms, so animations can't skew the lines)
    const box = (el) => {
      let x = 0, y = 0, n = el;
      while (n && n !== stage) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      return { left: x, top: y, right: x + el.offsetWidth, bottom: y + el.offsetHeight, width: el.offsetWidth, height: el.offsetHeight };
    };
    const S = { left: 0, top: 0, width: stage.offsetWidth, height: stage.offsetHeight };
    const D = box($('.device', stage));
    if (!S.width || getComputedStyle(svg).display === 'none') return;
    svg.setAttribute('viewBox', `0 0 ${S.width} ${S.height}`);
    let html = '';
    $$('.fnote', stage).forEach((n, k) => {
      const N = box(n);
      const left = n.dataset.side === 'l';
      const x1 = (left ? N.right : N.left) - S.left;
      const y1 = N.top + N.height / 2 - S.top;
      const tx = (left ? D.left + 16 : D.right - 16) - S.left;
      const ty = Math.min(Math.max(y1 + (k % 2 ? 40 : -30), D.top + 40 - S.top), D.bottom - 40 - S.top);
      const mx = (x1 + tx) / 2;
      html += `<path d="M${x1} ${y1} C ${mx} ${y1}, ${mx} ${ty}, ${tx} ${ty}"/><circle cx="${tx}" cy="${ty}" r="5"/>`;
    });
    svg.innerHTML = html;
  });
}
addEventListener('resize', drawConnectors);
document.fonts.ready.then(drawConnectors);
addEventListener('load', drawConnectors);

/* ================================================================
   PROJECT DEMOS
   ================================================================ */
const markChip = (wrap, btn) => $$('button', wrap).forEach((b) => b.classList.toggle('on', b === btn));

/* ---- 01 · AisleGraph GS1 scanner with offline queue ---- */
(() => {
  const chips = $('#scanChips'), out = $('#scanOut'), log = $('#eventLog'), vf = $('#vfBars'), vfCode = $('#vfCode');
  const netBtn = $('#offlineBtn'), net = $('#netState');
  let seq = 1, online = true, queue = [];
  vf.innerHTML = '<svg width="170" height="52"></svg>';
  const vfSvg = $('svg', vf);
  drawBarcode(vfSvg, '0000000000000', 'rgba(255,255,255,.25)');

  const checkDigit = (body) => {
    let sum = 0;
    [...body].reverse().forEach((d, i) => (sum += +d * (i % 2 === 0 ? 3 : 1)));
    return (10 - (sum % 10)) % 10;
  };
  const addLog = (txt) => {
    const li = document.createElement('li');
    li.textContent = `#${String(seq++).padStart(4, '0')} ${new Date().toLocaleTimeString([], { hour12: false })} ${txt}`;
    log.prepend(li);
    while (log.children.length > 5) log.lastChild.remove();
  };
  const scan = (code) => {
    drawBarcode(vfSvg, code, '#fff');
    vfCode.textContent = code;
    let ok = false, msg;
    if (![8, 12, 13, 14].includes(code.length)) msg = `✕ rejected · not a valid GTIN length`;
    else {
      const exp = checkDigit(code.slice(0, -1)), got = +code.slice(-1);
      ok = exp === got;
      msg = ok ? `✓ accepted · check digit ${got} valid` : `✕ blocked at entry · expected ${exp}, got ${got}`;
    }
    if (!ok) { out.className = 'scan-result err'; out.textContent = msg; addLog(`SCAN_REJECTED ${code}`); return; }
    if (online) { out.className = 'scan-result ok'; out.textContent = msg; addLog(`SCAN_ACCEPTED ${code}`); }
    else { queue.push(code); out.className = 'scan-result q'; out.textContent = `⏸ offline · queued locally (${queue.length})`; addLog(`QUEUED ${code}`); }
  };
  chips.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; markChip(chips, b); scan(b.dataset.code); });
  netBtn.addEventListener('click', async () => {
    online = !online;
    net.textContent = online ? '● online' : '● offline';
    net.classList.toggle('off', !online);
    netBtn.textContent = online ? 'go offline' : 'back online';
    if (online && queue.length) {
      out.className = 'scan-result'; out.textContent = `syncing ${queue.length} queued event(s)…`;
      for (const c of queue) { await sleep(300); addLog(`SYNCED ${c}`); }
      out.className = 'scan-result ok'; out.textContent = `✓ synced ${queue.length} event(s) · no data lost`;
      queue = [];
    }
  });
})();

/* ---- 02 · DocuMind RAG ---- */
(() => {
  const data = [
    { chunks: [['0.91', 'p.2', 'Rent of $1,450 is payable on the 1st day of each calendar month…'], ['0.84', 'p.2', 'A late fee of $50 applies if rent is received after the 5th…'], ['0.41', 'p.7', 'Utilities, excluding water, are the tenant\'s responsibility…']],
      answer: 'Rent is due on the <b>1st of every month</b> <cite>p.2</cite>, and a $50 late fee applies after the 5th <cite>p.2</cite>.' },
    { chunks: [['0.88', 'p.5', 'Tenants may keep one cat or one dog under 25 lbs with written approval…'], ['0.79', 'p.5', 'A one-time pet deposit of $300 is required…'], ['0.36', 'p.9', 'No alterations to the unit may be made without consent…']],
      answer: 'Yes, <b>one cat or one dog under 25 lbs</b> with written approval <cite>p.5</cite>, plus a $300 pet deposit <cite>p.5</cite>.' },
    { chunks: [['0.90', 'p.8', 'Either party may terminate early with 60 days written notice…'], ['0.77', 'p.8', 'Early termination incurs a fee equal to one month of rent…'], ['0.44', 'p.3', 'The lease term begins on Sept 1 and runs for 12 months…']],
      answer: 'Yes. Give <b>60 days written notice</b> <cite>p.8</cite> and pay a fee of one month\'s rent <cite>p.8</cite>.' },
  ];
  const chips = $('#ragChips'), chunksEl = $('#ragChunks'), ans = $('#ragAnswer');
  let run = 0;
  chips.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    markChip(chips, b);
    const id = ++run, d = data[+b.dataset.q];
    chunksEl.innerHTML = '';
    ans.classList.remove('caret');
    ans.textContent = 'embedding query · searching FAISS index…';
    await sleep(500);
    for (const [sim, pg, txt] of d.chunks) {
      if (id !== run) return;
      chunksEl.insertAdjacentHTML('beforeend', `<div class="chunk"><span class="sim">${sim}</span><span>${txt}</span><span class="pg">${pg}</span></div>`);
      await sleep(220);
    }
    const tokens = d.answer.match(/<[^>]+>[^<]*<\/[^>]+>|[^\s<]+\s*|\s+/g);
    ans.innerHTML = ''; ans.classList.add('caret');
    let html = '';
    for (const tk of tokens) { if (id !== run) return; html += tk; ans.innerHTML = html; await sleep(45); }
    ans.classList.remove('caret');
  });
})();

/* ---- 03 · Code analyzer ---- */
(() => {
  const snippets = [
    { code: `var data = eval(input)\nfunction getUser(id){\n  if(id == null) return\n  var x = 1\n  console.log(data)\n  return users.find(u => u.id == id)\n}`,
      score: 38, issues: ['✕ no-eval', '✕ no-var (×2)', '✕ eqeqeq (×2)', '! no-unused-vars: x', '! no-console'] },
    { code: `export function getUser(id: string) {\n  if (!id) return undefined;\n  const user = users.find((u) => u.id === id);\n  console.log("found", user);\n  return user as any;\n}`,
      score: 74, issues: ['! no-console', '! no-explicit-any', '✓ eqeqeq', '✓ prefer-const'] },
    { code: `export function getUser(\n  id: string,\n  users: readonly User[],\n): User | undefined {\n  return users.find((u) => u.id === id);\n}`,
      score: 97, issues: ['✓ 100+ rules passed', '✓ explicit return type', '✓ pure function'] },
  ];
  const chips = $('#lintChips'), codeEl = $('#lintCode'), fill = $('#gaugeFill'), num = $('#gaugeNum'), list = $('#lintIssues');
  let raf;
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    markChip(chips, b);
    const s = snippets[+b.dataset.s];
    codeEl.textContent = s.code;
    fill.style.strokeDashoffset = 157 * (1 - s.score / 100);
    fill.style.stroke = s.score < 50 ? 'var(--red)' : s.score < 80 ? 'var(--amber)' : 'var(--green)';
    cancelAnimationFrame(raf);
    const start = performance.now(), from = +num.textContent || 0;
    const step = (t) => {
      const p = Math.min(1, (t - start) / 900);
      num.textContent = Math.round(from + (s.score - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    list.innerHTML = s.issues.map((i, k) => `<li class="${i[0] === '✕' ? 'err' : i[0] === '✓' ? 'ok' : 'warn'}" style="animation-delay:${k * 80}ms">${i}</li>`).join('');
  });
})();

/* ---- 04 · IoT room controller ---- */
(() => {
  const FAN_ON = 28, SHUTOFF = 40;
  const slider = $('#tSlider'), tVal = $('#tVal'), fan = $('#fan');
  const fanState = $('#fanState'), motionState = $('#motionState'), safeState = $('#safeState');
  const canvas = $('#spark'), ctx = canvas.getContext('2d');
  const hist = Array(52).fill(24);
  let motionTimer;
  const update = () => {
    const t = +slider.value;
    tVal.textContent = `${t}°C`;
    const shut = t >= SHUTOFF, on = t >= FAN_ON && !shut;
    fan.classList.toggle('on', on);
    $('.fan-blades', fan).style.animationDuration = on ? `${Math.max(0.25, 1.4 - (t - FAN_ON) * 0.1)}s` : '1s';
    fanState.textContent = shut ? 'CUTOFF' : on ? 'ON' : 'OFF';
    fanState.className = shut ? 'err' : on ? 'ok' : '';
    safeState.textContent = shut ? 'TRIPPED' : 'ok';
    safeState.className = shut ? 'err' : '';
  };
  slider.addEventListener('input', update);
  $('#motionBtn').addEventListener('click', () => {
    motionState.textContent = 'detected'; motionState.className = 'ok';
    clearTimeout(motionTimer);
    motionTimer = setTimeout(() => { motionState.textContent = 'none'; motionState.className = ''; }, 2500);
  });
  const draw = () => {
    const w = canvas.width, h = canvas.height, y = (v) => h - ((v - 14) / 32) * h;
    hist.push(+slider.value + (Math.random() - 0.5) * 0.8); hist.shift();
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#d4d4da'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, y(FAN_ON)); ctx.lineTo(w, y(FAN_ON)); ctx.stroke();
    ctx.setLineDash([]); ctx.strokeStyle = '#26b277'; ctx.lineWidth = 2;
    ctx.beginPath();
    hist.forEach((v, i) => { const x = (i / (hist.length - 1)) * w; i ? ctx.lineTo(x, y(v)) : ctx.moveTo(x, y(v)); });
    ctx.stroke();
  };
  update(); setInterval(draw, 250);
})();

/* ---- 02 · Serverless marketing platform: review → publish, plus AI assistant ---- */
(() => {
  const POSTS = [
    { title: 'Spring launch teaser', type: 'VIDEO · 0:24', body: 'Scan-first checkout is here. No more lost inventory, ever. 🚀' },
    { title: 'Customer story: Shelf 42', type: 'PHOTO · 3 images', body: 'How one store cut stock errors with real-time barcode validation.' },
    { title: 'We\'re hiring!', type: 'TEXT POST', body: 'Join us building offline-first retail tools. Python, React Native, AWS.' },
  ];
  const NETS = {
    fb: { name: 'Facebook', steps: ['POST /publish → Lambda', 'Graph API /feed', 'published ✓'] },
    ig: { name: 'Instagram', steps: ['POST /publish → Lambda', 'create media container', 'media_publish ✓'] },
    yt: { name: 'YouTube', steps: ['POST /publish → Lambda', 'resumable upload', 'video live ✓'] },
    li: { name: 'LinkedIn', steps: ['relay Lambda · OAuth token', 'register upload → UGC Posts API', 'post created ✓'] },
    tt: { name: 'TikTok', steps: ['relay Lambda · OAuth token', 'chunked upload 1/3 · 2/3 · 3/3', 'PUBLISH_COMPLETE ✓'] },
  };
  const tabs = $('#mktTabs'), panes = $$('.mkt-pane');
  const log = $('#pubLog'), status = $('#postStatus'), card = $('#postCard');
  let postIdx = 0, busy = false;

  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', tabs).forEach((x) => x.classList.toggle('on', x === b));
    panes.forEach((p) => (p.hidden = p.dataset.pane !== b.dataset.t));
    drawConnectors();
  });

  $('#nets').addEventListener('click', (e) => {
    const b = e.target.closest('.net'); if (!b || busy) return;
    b.classList.toggle('on');
  });

  const setStatus = (txt, cls) => { status.textContent = txt; status.className = 'post-status ' + (cls || ''); };
  const addLog = (html, cls = '') => {
    const li = document.createElement('li');
    li.className = cls; li.innerHTML = html;
    log.appendChild(li);
    while (log.children.length > 6) log.firstChild.remove();
    return li;
  };
  const nextPost = async () => {
    await sleep(1400);
    postIdx = (postIdx + 1) % POSTS.length;
    const p = POSTS[postIdx];
    card.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300 });
    $('#postTitle').textContent = p.title; $('#postType').textContent = p.type; $('#postBody').textContent = p.body;
    setStatus('PENDING REVIEW');
  };

  $('.mkt-actions').addEventListener('click', async (e) => {
    const b = e.target.closest('.act'); if (!b || busy) return;
    busy = true; log.innerHTML = '';
    const a = b.dataset.a;
    const chosen = $$('.net.on').map((n) => n.dataset.n);
    if (a === 'reject') {
      setStatus('REJECTED', 'bad');
      addLog('PATCH /content/:id → status=rejected <span class="ok">200</span>');
      addLog('DynamoDB · content item updated');
    } else if (!chosen.length) {
      addLog('<span class="err">pick at least one network first</span>');
      busy = false; return;
    } else if (a === 'schedule') {
      const t = new Date(Date.now() + 864e5); t.setHours(9, 30, 0, 0);
      setStatus('SCHEDULED', 'warn');
      addLog(`POST /scheduled-posts <span class="ok">201</span>`);
      addLog(`DynamoDB · ${chosen.length} network(s) @ ${t.toLocaleDateString([], { weekday: 'short' })} 9:30 AM`);
    } else {
      setStatus('PUBLISHING…', 'warn');
      for (const n of chosen) {
        const li = addLog(`<b>${NETS[n].name}</b> · ${NETS[n].steps[0]}`);
        for (const step of NETS[n].steps.slice(1)) {
          await sleep(320);
          li.innerHTML = `<b>${NETS[n].name}</b> · ${step.endsWith('✓') ? `<span class="ok">${step}</span>` : step}`;
        }
      }
      setStatus(`LIVE ON ${chosen.length}`, 'good');
    }
    await nextPost();
    busy = false;
  });

  // AI assistant (scripted replies to show the multi-turn flow)
  const chat = $('#chat');
  const REPLIES = [
    ['Write a LinkedIn caption', 'Retail teams lose hours to bad scans. We built a scan-first platform that blocks invalid barcodes at entry and keeps a full audit trail. Curious how? 👇 #RetailTech #Inventory'],
    ['Make it shorter', 'Bad scans, blocked at entry. Every change, on the record. That\'s scan-first retail. 👇 #RetailTech'],
    ['Best time to post?', 'For B2B on LinkedIn, Tuesday to Thursday around 9 to 10 AM usually does best. I can schedule it for Wed 9:30 AM.'],
  ];
  let turn = 0;
  $('#aiChips').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    $$('#aiChips button').forEach((x) => (x.disabled = true));
    const [q, a] = REPLIES[+b.dataset.p];
    chat.insertAdjacentHTML('beforeend', `<div class="msg me">${q}</div>`);
    const bot = document.createElement('div');
    bot.className = 'msg bot typing';
    bot.innerHTML = `<small>converse · turn ${++turn} · history ${turn * 2 - 1} msgs</small><span>…</span>`;
    chat.appendChild(bot);
    chat.scrollTop = chat.scrollHeight;
    await sleep(700);
    const span = $('span', bot); span.textContent = '';
    bot.classList.remove('typing');
    for (const w of a.split(' ')) { span.textContent += w + ' '; chat.scrollTop = chat.scrollHeight; await sleep(35); }
    while (chat.children.length > 7) chat.firstElementChild.remove();
    $$('#aiChips button').forEach((x) => (x.disabled = false));
  });
})();

/* ---- 06 · Intrusion scanner ---- */
(() => {
  const N = 48, grid = $('#idsGrid'), count = $('#idsCount'), report = $('#idsReport'), btn = $('#idsBtn');
  if (!grid) return;
  const types = ['smurf (DoS)', 'neptune (SYN flood)', 'portsweep (probe)', 'guess_passwd (R2L)'];
  grid.innerHTML = '<i></i>'.repeat(N);
  const cells = [...grid.children];
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    cells.forEach((c) => (c.className = ''));
    const threats = new Set();
    while (threats.size < 3 + Math.floor(Math.random() * 3)) threats.add(Math.floor(Math.random() * N));
    report.textContent = 'scanning…';
    for (let i = 0; i < N; i++) {
      cells[i].className = threats.has(i) ? 'threat' : 'scanned';
      count.textContent = `${i + 1}/${N}`;
      await sleep(35);
    }
    report.innerHTML = `<span class="err">${threats.size} anomalies</span> · likely ${pick(types)} · report written`;
    btn.disabled = false;
  });
})();

/* ================================================================
   TOOLBOX marquee, mascot, contact
   ================================================================ */
const MARQUEE = ['PYTHON', 'FASTAPI', 'TYPESCRIPT', 'REACT NATIVE', 'POSTGRESQL', 'DOCKER', 'AWS LAMBDA', 'DYNAMODB', 'BEDROCK', 'LANGCHAIN', 'OPENCV', 'PYTORCH', 'C++', 'QNX RTOS', 'GITHUB ACTIONS', 'NEXT.JS'];
$('#marquee').innerHTML = [...MARQUEE, ...MARQUEE].map((t) => `<span>${t}</span>`).join('');

// blob mascot: scalloped shape + eyes that follow the cursor
(() => {
  let d = '';
  for (let k = 0; k <= 360; k += 2) {
    const a = (k * Math.PI) / 180, r = 128 + 16 * Math.sin(6 * a);
    d += `${k ? 'L' : 'M'}${(160 + r * Math.cos(a)).toFixed(1)} ${(160 + r * Math.sin(a)).toFixed(1)} `;
  }
  $('#blobPath').setAttribute('d', d + 'Z');
  const mascot = $('#mascot'), pupils = $$('.pupil', mascot);
  const base = pupils.map((p) => [+p.getAttribute('cx'), +p.getAttribute('cy')]);
  addEventListener('pointermove', (e) => {
    const r = mascot.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.45;
    const ang = Math.atan2(e.clientY - cy, e.clientX - cx);
    const dist = Math.min(1, Math.hypot(e.clientX - cx, e.clientY - cy) / 300);
    pupils.forEach((p, i) => { p.setAttribute('cx', base[i][0] + Math.cos(ang) * 7 * dist); p.setAttribute('cy', base[i][1] + Math.sin(ang) * 13 * dist); });
  });
  mascot.addEventListener('click', () => { mascot.classList.remove('boing'); void mascot.offsetWidth; mascot.classList.add('boing'); });
})();

$('#copyEmail').addEventListener('click', async (e) => {
  const b = e.currentTarget, small = $('small', b);
  try { await navigator.clipboard.writeText('atharv.softwareengineer@gmail.com'); small.textContent = 'copied ✓'; }
  catch { small.textContent = 'copy failed'; }
  setTimeout(() => (small.textContent = 'copy'), 1800);
});

/* ---------------- reveal on scroll ---------------- */
const revealIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); } });
}, { threshold: 0.12 });
$$('.statement, .blocks, .wi-left p, .pick-line, .wi-right, .job, .tool-card, .mascot, .talk p').forEach((el) => {
  el.classList.add('reveal'); revealIO.observe(el);
});
