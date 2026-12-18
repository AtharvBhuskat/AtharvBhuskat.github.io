/* ================================================================
   mini-Atharv: a small interactive character that talks about me
   ================================================================ */
(() => {
  const buddy = document.getElementById('buddy');
  if (!buddy) return;
  const q = (s) => buddy.querySelector(s);
  const bubble = q('#bdBubble'), textEl = q('#bdText'), linksEl = q('#bdLinks'), chipsEl = q('#bdChips');
  const charBtn = q('#bdChar'), dot = q('#bdDot'), svg = q('.bd-svg'), head = q('.bd-head');
  const pupils = [...buddy.querySelectorAll('.bd-pupil')];
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------------- what he says ---------------- */
  const EMAIL = 'mailto:atharv.softwareengineer@gmail.com';
  const ANSWERS = {
    who: { q: 'Who are you?', a: "I'm Atharv Bhuskat, a software developer in Ottawa, studying Computer Engineering Technology at Algonquin College. This is the tiny version of me." },
    now: { q: 'What are you building?', a: "Right now: AisleGraph, a scan-first retail platform. FastAPI on the backend, a 57-screen React Native app, and an OpenCV cart camera." },
    stack: { q: 'Your tech stack?', a: 'Python and TypeScript every day: FastAPI, React / React Native, PostgreSQL, Docker and AWS. Plus C/C++ when hardware is involved.' },
    ai: { q: 'Do you do AI?', a: "Yes! RAG pipelines with LangChain and FAISS, AWS Bedrock assistants, and computer vision with OpenCV, YOLOX and SAM2." },
    work: { q: 'Open to work?', a: "Yes. I'm open to software developer roles and freelance projects. Here's how to reach me:", links: [['Email me', EMAIL], ['LinkedIn', 'https://www.linkedin.com/in/atharvbhuskat'], ['Resume', 'assets/Atharv_Bhuskat_Resume.pdf']] },
    fun: { q: 'Fun fact?', a: null },
  };
  const FUN = [
    'One project of mine has 2,550 pytest tests. I really like green checkmarks.',
    'I write firmware for Arduino boards and also deploy to AWS Lambda. Hardware to cloud!',
    "Check my to-do list up top: '3rd cup of coffee' is already ticked. ☕",
    'Try dragging the stickers in the hero. They move!',
    'Click the letters of my name to restyle them. Hit Remix for chaos.',
  ];
  const SECTIONS = {
    hero: 'Hey! I\'m mini-Atharv 👋 Click the big letters of my name to restyle them, or ask me something below.',
    about: "That's me! I like building systems that keep working when the network, the data or the user don't behave.",
    work: 'Pick a card! Every project below has a small live demo you can play with.',
    p1: 'AisleGraph is my current freelance work. Pick a barcode, then go offline and watch the scans queue up.',
    p2: 'This one runs on AWS serverless: Lambda, DynamoDB, Bedrock and SES. Try approving a post!',
    p3: 'DocuMind answers questions about a PDF and cites the page. Ask it something.',
    p4: 'My code analyzer scores JS and TS from 0 to 100. Try messy.js… it hurts a little.',
    p5: 'Two Arduino boards talking over I2C. Drag the temperature past 28°C and the fan kicks in.',
    p6: "Machine learning for network security. Hit 'run scan' and watch the anomalies light up.",
    experience: "Here's where I've worked. Right now I'm building AisleGraph.",
    toolbox: 'Python and TypeScript are my daily drivers. I like C/C++ for embedded work too.',
    contact: "That's the end! If you liked what you saw, let's talk. The email button is right there.",
  };

  /* ---------------- speech ---------------- */
  let typing = 0, hideTimer = null, muted = false, open = false, funIdx = 0;
  const mouthTalk = (on) => buddy.classList.toggle('talking', on);

  async function say(text, links = [], withChips = false) {
    const id = ++typing;
    showBubble();
    buddy.classList.toggle('show-chips', withChips);
    linksEl.innerHTML = '';
    textEl.textContent = '';
    mouthTalk(true);
    if (REDUCE) textEl.textContent = text;
    else for (let i = 0; i < text.length; i++) {
      if (id !== typing) return;
      textEl.textContent += text[i];
      await wait(text[i] === ' ' ? 12 : 18);
    }
    if (id !== typing) return;
    mouthTalk(false);
    linksEl.innerHTML = links.map(([l, h]) => `<a href="${h}" ${h.startsWith('http') || h.endsWith('.pdf') ? 'target="_blank" rel="noopener"' : ''}>${l} ↗</a>`).join('');
    scheduleHide();
  }
  function showBubble() {
    open = true;
    buddy.classList.add('open');
    dot.classList.remove('on');
    clearTimeout(hideTimer);
  }
  function hideBubble() {
    open = false;
    typing++;
    mouthTalk(false);
    buddy.classList.remove('open');
  }
  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { if (!bubble.matches(':hover')) hideBubble(); else scheduleHide(); }, 11000);
  }

  chipsEl.innerHTML = Object.entries(ANSWERS).map(([k, v]) => `<button data-k="${k}">${v.q}</button>`).join('');
  chipsEl.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const item = ANSWERS[b.dataset.k];
    hop();
    if (b.dataset.k === 'fun') say(FUN[funIdx++ % FUN.length], [], true);
    else say(item.a, item.links, true);
  });
  q('#bdAsk').addEventListener('click', () => { buddy.classList.add('show-chips'); scheduleHide(); });
  q('#bdClose').addEventListener('click', () => { muted = true; hideBubble(); });

  /* ---------------- body language ---------------- */
  function hop() {
    if (REDUCE) return;
    svg.animate([{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }, { translate: '0 -4px' }, { translate: '0 0' }],
      { duration: 650, easing: 'ease-out' });
  }
  function wave() {
    buddy.classList.remove('waving');
    void buddy.offsetWidth;
    buddy.classList.add('waving');
  }
  buddy.addEventListener('animationend', (e) => { if (e.animationName === 'bdWave') buddy.classList.remove('waving'); });

  charBtn.addEventListener('click', () => {
    hop();
    if (pendingLine) { const l = pendingLine; pendingLine = null; say(l); return; }
    muted = false;
    say(FUN[funIdx++ % FUN.length], [], true);
  });
  charBtn.addEventListener('pointerenter', wave);

  // blinking
  const eyes = q('.bd-eyes');
  (function blink() {
    if (!REDUCE) eyes.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.1)' }, { transform: 'scaleY(1)' }], { duration: 180 });
    setTimeout(blink, 2500 + Math.random() * 3000);
  })();

  // eyes follow the cursor, head tilts a little toward it
  addEventListener('pointermove', (e) => {
    const r = charBtn.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.33;
    const dx = e.clientX - cx, dy = e.clientY - cy;
    const a = Math.atan2(dy, dx), d = Math.min(1, Math.hypot(dx, dy) / 250);
    pupils.forEach((p) => p.setAttribute('transform', `translate(${(Math.cos(a) * 2 * d).toFixed(2)} ${(Math.sin(a) * 1.6 * d).toFixed(2)})`));
    head.style.rotate = `${Math.max(-7, Math.min(7, dx / 60)).toFixed(1)}deg`;
  }, { passive: true });

  /* ---------------- reacts to where you are on the page ---------------- */
  let pendingLine = null;
  const said = new Set();
  const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting || !buddy.classList.contains('on')) return;
    const key = en.target.id;
    if (said.has(key) || !SECTIONS[key]) return;
    said.add(key);
    if (muted) { pendingLine = SECTIONS[key]; dot.classList.add('on'); return; }
    say(SECTIONS[key]);
  }), { rootMargin: '-40% 0px -45% 0px' });
  ['hero', 'about', 'work', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'experience', 'toolbox', 'contact']
    .forEach((id) => { const el = document.getElementById(id); if (el) spy.observe(el); });

  // on phones, step out of the way of the hero toolbar
  const hero = document.getElementById('hero');
  new IntersectionObserver(([en]) => buddy.classList.toggle('lift', en.isIntersecting), { threshold: 0.05 }).observe(hero);

  /* ---------------- entrance (after the intro, if it plays) ---------------- */
  function appear() {
    setTimeout(() => {
      buddy.classList.add('on');
      setTimeout(() => { wave(); said.add('hero'); say(SECTIONS.hero, [], true); }, 700);
    }, 1600);
  }
  const root = document.documentElement;
  if (root.classList.contains('intro')) {
    const mo = new MutationObserver(() => { if (!root.classList.contains('intro')) { mo.disconnect(); appear(); } });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
  } else appear();
})();
