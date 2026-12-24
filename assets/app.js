/* ============================================================
   BOSS ARISE ESP — Shared App Logic
   - Visual effects (loader, particles, reveals, counters)
   - Floating music player (WebAudio ambient loop, no files)
   - Data layer: Firebase mode when configured, demo mode
     (localStorage) otherwise — every feature works in both.
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- config ---------------- */
  const FB = window.BSA_FIREBASE_CONFIG || {};
  const FIREBASE_READY = !!(FB.apiKey && FB.projectId && FB.appId);
  const ADMIN_EMAILS = (window.BSA_ADMIN_EMAILS || []).map(e => String(e).toLowerCase());
  const DEMO_PASSCODE = window.BSA_DEMO_ADMIN_PASSCODE || 'bsa-admin';

  window.BSA = { FIREBASE_READY, ADMIN_EMAILS };

  /* ---------------- default real team data ---------------- */
  const DEFAULT_PLAYERS = [
    {
      id: 'cheeta', ign: 'BSA CHEETA', verified: true, name: 'Cheeta', role: 'Allrounder · Team Owner',
      bio: 'Cheeta for a reason. The team owner and allrounder — sniper clutch specialist and in-game leader whose collab reels bring in 76% non-follower reach. 67 posts deep and still grinding toward 1K followers, one headshot at a time.',
      stats: [ { num: 289, lbl: 'IG Followers' }, { num: 67, lbl: 'Posts' }, { num: 581759, lbl: 'Best Reel Views' } ],
      skills: [ { name: 'Sniping', val: 94 }, { name: 'Clutch Play', val: 90 }, { name: 'Game Sense (IGL)', val: 89 } ],
      chips: ['\u{1F3AF} Road to 1K', '\u{1F480} Cheeta for a reason'],
      socials: [
        { label: '@bsa_cheeta', url: 'https://www.instagram.com/bsa_cheeta/' },
        { label: 'YouTube @bsacheeta', url: 'https://www.youtube.com/@bsacheeta' }
      ],
      achievements: ['Team Owner — BOSS ARISE ESP', 'FFIC OPEN QLY #217 (team credential)', 'Best reel: 5,81,759 views']
    },
    {
      id: 'falcon', ign: 'BSA FALCON', verified: true, name: 'Falcon', role: 'Sniper / Rusher',
      bio: 'Falcon on fire. The squad\u2019s headshot machine — his 296-damage headshot opened and closed the team\u2019s showcase edit. Fast, fearless, and always hunting the next knock. When Falcon\u2019s scope locks in, the lobby goes quiet.',
      stats: [ { num: 296, lbl: 'Signature Headshot' }, { num: 4, lbl: 'Showcase Cuts' } ],
      skills: [ { name: 'Headshots', val: 96 }, { name: 'Speed', val: 91 }, { name: 'Aggression', val: 93 } ],
      chips: ['\u{1F3AE} IGN: BSA FALCON', '\u{1F480} 296 Headshot', '\u26A1 Scope Kills'],
      socials: [ { label: '@ig.bsa_falcon', url: 'https://www.instagram.com/ig.bsa_falcon/' } ],
      achievements: ['FFIC OPEN QLY #217 (team credential)', 'Signature 296-damage headshot']
    },
    {
      id: 'rafter', ign: 'BSA RAFTER', verified: true, name: 'Rafter', role: 'Rusher',
      bio: 'BSA Rafter \u2014 the squad\u2019s rusher. First man in, first knock down. When Rafter pushes, the whole squad moves with him.',
      stats: [],
      skills: [],
      chips: ['\u{1F525} Entry Fragger'],
      socials: [],
      achievements: ['FFIC OPEN QLY #217 (team credential)']
    },
    {
      id: 'bsa-secure', ign: 'BSA SECURE', verified: true, name: 'Ujjwal Kumar', role: 'Leader / Assaulter',
      bio: 'BSA Secure — the squad\u2019s steady hand. His 18 Dec reel \u2018Bhai jaisa hai apna\u2019 pulled 95% of its views from non-followers in the first hour. Quiet grind, loud results.',
      stats: [ { num: 32, lbl: 'IG Followers' }, { num: 189, lbl: 'Reel Views (First Hour)' } ],
      skills: [ { name: 'Consistency', val: 88 } ],
      chips: ['\u{1F981} BSA', '\u{1F525} 95% Non-Follower Reach'],
      socials: [ { label: '@securee.01', url: 'https://www.instagram.com/securee.01/' } ],
      achievements: ['FFIC OPEN QLY #217 (team credential)']
    }
  ];
  window.BSA.DEFAULT_PLAYERS = DEFAULT_PLAYERS;

  /* ---------------- tiny utilities ---------------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.BSA.$ = $; window.BSA.$$ = $$; window.BSA.esc = esc;

  window.BSA.toast = function (msg) {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove('show'), 3400);
  };

  window.BSA.newApplicationId = function () {
    const y = new Date().getFullYear();
    const r = Math.random().toString(36).slice(2, 8).toUpperCase().replace(/[^A-Z0-9]/g, 'X');
    return 'BSA-' + y + '-' + r;
  };

  function randCode(n) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < n; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }
  window.BSA.newBsaPlayerId = function () { return 'BSA-' + new Date().getFullYear() + '-' + randCode(6); };
  window.BSA.newPartnerTeamId = function () { return 'BSA-ORG-' + randCode(6); };
  window.BSA.newPartnerApplicationId = function () { return 'BSA-PA-' + new Date().getFullYear() + '-' + randCode(6); };

  window.BSA.ROLES = ['Primary', 'Secondary', 'Sniper', 'Rusher', 'Assaulter', 'Support', 'IGL'];
  window.BSA.APP_STATUSES = ['Pending', 'Under Review', 'Shortlisted', 'Trial Scheduled', 'Approved', 'Rejected'];
  window.BSA.PARTNER_STATUSES = ['Submitted', 'Under Review', 'Meeting Required', 'Approved', 'Rejected'];
  window.BSA.STAFF_ROLES = ['Super Admin', 'Management', 'Team Manager', 'Coach'];
  window.BSA.DEFAULT_ANNOUNCEMENTS = [
    { id: 'default-ffic', title: 'FFIC Open Qualifiers — #217', body: 'BOSS ARISE finished #217 in the Free Fire India Championship open qualifiers — our first official credential and the standard we now grind to beat.', tag: 'Milestone', createdAt: '2026-12-17T00:00:00+05:30' }
  ];
  window.BSA.statusClass = function (status) {
    switch (String(status || '')) {
      case 'Approved': case 'Accepted': return 'status-accepted';
      case 'Rejected': return 'status-rejected';
      case 'Trial Scheduled': return 'status-trial';
      case 'Shortlisted': return 'status-shortlisted';
      case 'Under Review': return 'status-review';
      case 'Meeting Required': return 'status-meeting';
      case 'Submitted': return 'status-submitted';
      case 'Active': return 'status-active';
      case 'Inactive': return 'status-inactive';
      default: return 'status-pending';
    }
  };
  window.BSA.statusPill = function (status) {
    return '<span class="status-pill ' + window.BSA.statusClass(status) + '">' + esc(String(status || 'Pending').toUpperCase()) + '</span>';
  };
  window.BSA.fmtDate = function (v) {
    if (!v) return '';
    const d = v && v.toDate ? v.toDate() : new Date(v);
    return isNaN(d) ? String(v) : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  window.BSA.relDate = function (v) {
    if (!v) return '';
    const d = v && v.toDate ? v.toDate() : new Date(v);
    if (isNaN(d)) return '';
    const days = Math.floor((Date.now() - d.getTime()) / 86400000);
    if (days <= 0) return 'Aaj';
    if (days === 1) return 'Kal';
    if (days < 30) return days + ' din pehle';
    const m = Math.floor(days / 30);
    return m === 1 ? '1 mahina pehle' : m + ' mahine pehle';
  };
  window.BSA.copyText = async function (text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e2) {}
      ta.remove(); return ok;
    }
  };
  window.BSA.sharePage = async function (title) {
    const data = { title: title || document.title, text: 'BOSS ARISE ESP — BUILD. COMPETE. DOMINATE.', url: location.href };
    if (navigator.share) { try { await navigator.share(data); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    const ok = await window.BSA.copyText(location.href);
    window.BSA.toast(ok ? 'Link copy ho gaya 🔗' : 'Link copy nahi hua');
  };

  /* ---------------- logo + favicon injection ---------------- */
  function injectLogo() {
    if (!window.BSA_LOGO) return;
    $$('img[data-logo]').forEach(img => { img.src = window.BSA_LOGO; });
    let fav = document.querySelector('link[rel="icon"]');
    if (!fav) { fav = document.createElement('link'); fav.rel = 'icon'; document.head.appendChild(fav); }
    fav.href = window.BSA_LOGO;
  }

  /* ---------------- loader ---------------- */
  function initLoader() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const l = document.createElement('div');
    l.id = 'loader';
    l.innerHTML = '<img data-logo alt="BOSS ARISE ESP logo"><div class="load-txt">BOSS ARISE ESP</div><div class="bar-wrap"><div class="bar-fill"></div></div>';
    document.body.appendChild(l);
    injectLogo();
    const done = () => l.classList.add('done');
    if (document.readyState === 'complete') setTimeout(done, 250);
    else window.addEventListener('load', () => setTimeout(done, 250));
    setTimeout(done, 900); // brand loader never exceeds ~900ms
  }

  /* ---------------- nav ---------------- */
  function initNav() {
    const burger = $('#burger'), links = $('#navLinks');
    if (burger && links) {
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-controls', 'navLinks');
      burger.addEventListener('click', () => {
        const open = links.classList.toggle('open');
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      links.addEventListener('click', e => {
        if (e.target.closest('a')) { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
      });
    }
    if (links && !links.querySelector('a[href="account-check.html"]')) {
      const ac = document.createElement('a');
      ac.href = 'account-check.html'; ac.textContent = 'Account Check';
      const cta = links.querySelector('.nav-cta');
      if (cta) links.insertBefore(ac, cta); else links.appendChild(ac);
    }
    const page = location.pathname.split('/').pop() || 'index.html';
    $$('.nav-links a').forEach(a => {
      const href = (a.getAttribute('href') || '').split('#')[0];
      if (href === page) { a.classList.add('active'); a.setAttribute('aria-current', 'page'); }
    });
  }

  /* ---------------- particles ---------------- */
  function initParticles() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas');
    c.id = 'particles';
    document.body.prepend(c);
    const x = c.getContext('2d');
    let W, H;
    const rs = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
    rs(); addEventListener('resize', rs);
    const ps = [];
    const pCount = innerWidth < 700 ? 26 : 55;
    for (let i = 0; i < pCount; i++) ps.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 2 + .6, s: Math.random() * .5 + .15, o: Math.random() * .5 + .18, hue: Math.random() < .7 ? '229,9,20' : '255,255,255' });
    (function loop() {
      x.clearRect(0, 0, W, H);
      ps.forEach(p => { p.y -= p.s; if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; } x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fillStyle = 'rgba(' + p.hue + ',' + p.o + ')'; x.fill(); });
      requestAnimationFrame(loop);
    })();
  }

  /* ---------------- reveals, counters, bars, tilt ---------------- */
  function animateCount(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    const to = +el.dataset.to || 0; let n = 0;
    const step = Math.max(1, Math.round(to / 55));
    const iv = setInterval(() => { n += step; if (n >= to) { n = to; clearInterval(iv); } el.textContent = n.toLocaleString('en-IN'); }, 24);
  }
  window.BSA.animateCount = animateCount;

  function initReveals() {
    const els = $$('.reveal:not(.in)');
    if (window.gsap && window.ScrollTrigger && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.classList.add('gsap-on');
      gsap.registerPlugin(ScrollTrigger);
      els.forEach(el => {
        gsap.fromTo(el, { opacity: 0, y: 44 }, {
          opacity: 1, y: 0, duration: 1.05, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          onStart: () => { el.classList.add('in'); $$('.count', el).forEach(animateCount); $$('.bar i', el).forEach(b => { b.style.width = b.dataset.w + '%'; }); }
        });
      });
      ScrollTrigger.refresh();
      return;
    }
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        $$('.count', e.target).forEach(animateCount);
        $$('.bar i', e.target).forEach(b => { b.style.width = b.dataset.w + '%'; });
        io.unobserve(e.target);
      });
    }, { threshold: .15 });
    els.forEach(el => io.observe(el));
  }
  window.BSA.initReveals = initReveals;

  function initTilt() {
    if (matchMedia('(hover: none)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    $$('.card.tilt, .player.tilt3d, .tilt3d').forEach(card => {
      if (card.dataset.tiltBound) return; card.dataset.tiltBound = 1;
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - .5) * -6;
        const ry = ((e.clientX - r.left) / r.width - .5) * 6;
        card.style.transform = 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-3px)';
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }
  window.BSA.initTilt = initTilt;

  /* ---------------- smooth scroll + cinematic motion ---------------- */
  function initMotion() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.Lenis) {
      try {
        const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
        window.BSA._lenis = lenis;
        window.BSA.stopScroll = () => { try { lenis.stop(); } catch (e) {} };
        window.BSA.startScroll = () => { try { lenis.start(); } catch (e) {} };
        if (window.gsap && window.ScrollTrigger) {
          lenis.on('scroll', ScrollTrigger.update);
          gsap.ticker.add(t => lenis.raf(t * 1000));
          gsap.ticker.lagSmoothing(0);
        } else {
          const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
          requestAnimationFrame(raf);
        }
        // anchor links through Lenis
        $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
          const id = a.getAttribute('href');
          if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: -80 }); }
        }));
      } catch (e) { /* native scroll fallback */ }
    }
    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      $$('[data-parallax]').forEach(el => {
        const amt = parseFloat(el.dataset.parallax) || 40;
        gsap.fromTo(el, { y: -amt / 2 }, { y: amt / 2, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
      });
    }
  }

  /* ---------------- Three.js cinematic hero ---------------- */
  /* Scroll-driven 3D moon planet behind all public pages */
  function initPlanet() {
    if (/admin\.html/.test(location.pathname)) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = document.createElement('canvas');
    canvas.id = 'planet3d';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, document.body.firstChild);
    const start = () => {
      if (!window.THREE || !window.WebGLRenderingContext) { canvas.remove(); return; }
      try {
        const mobile = innerWidth < 700;
        const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: !mobile });
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.75));
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 100);
        camera.position.set(0, 0, 10);
        // procedural moon texture (craters, no external asset) — detailed on homepage
        const isHome = /(^\/$|index\.html$)/.test(location.pathname);
        const TW = isHome ? 1024 : 512, TH = TW / 2;
        const tc = document.createElement('canvas'); tc.width = TW; tc.height = TH;
        const g = tc.getContext('2d');
        const grad = g.createLinearGradient(0, 0, TW, TH);
        grad.addColorStop(0, '#a8a8ac'); grad.addColorStop(.5, '#838387'); grad.addColorStop(1, '#606064');
        g.fillStyle = grad; g.fillRect(0, 0, TW, TH);
        // dark maria patches
        for (let i = 0; i < (isHome ? 26 : 12); i++) { g.fillStyle = 'rgba(30,30,34,' + (Math.random() * .16 + .06) + ')'; g.beginPath(); g.ellipse(Math.random() * TW, Math.random() * TH, Math.random() * TW * .09 + 18, Math.random() * TH * .12 + 10, Math.random() * 3, 0, 7); g.fill(); }
        for (let i = 0; i < (isHome ? 2600 : 900); i++) { g.fillStyle = 'rgba(' + (Math.random() > .5 ? '255,255,255' : '0,0,0') + ',' + (Math.random() * .06) + ')'; g.beginPath(); g.arc(Math.random() * TW, Math.random() * TH, Math.random() * (isHome ? 20 : 14) + 2, 0, 7); g.fill(); }
        for (let i = 0; i < (isHome ? 130 : 46); i++) {
          const x = Math.random() * TW, y = Math.random() * TH, r = Math.random() * (isHome ? 30 : 16) + 3;
          const cg = g.createRadialGradient(x - r * .3, y - r * .3, r * .12, x, y, r);
          cg.addColorStop(0, 'rgba(0,0,0,.45)'); cg.addColorStop(.7, 'rgba(0,0,0,.20)'); cg.addColorStop(.88, 'rgba(255,255,255,.16)'); cg.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = cg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
          g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = Math.max(1, r * .07); g.beginPath(); g.arc(x, y, r * .94, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
        }
        const tex = new THREE.CanvasTexture(tc);
        const moon = new THREE.Mesh(
          new THREE.SphereGeometry(isHome ? 3.05 : 2.15, mobile ? 40 : 72, mobile ? 28 : 52),
          new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: isHome ? .9 : .5, roughness: .95, metalness: .05, color: 0x7d7d7d })
        );
        scene.add(moon);
        // starfield (homepage richer)
        const starCount = isHome ? 700 : 260;
        const sp = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount; i++) { sp[i * 3] = (Math.random() - .5) * 46; sp[i * 3 + 1] = (Math.random() - .5) * 26; sp[i * 3 + 2] = -8 - Math.random() * 14; }
        const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
        scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: .055, transparent: true, opacity: .8 })));
        // atmosphere glow sprite
        const gc = document.createElement('canvas'); gc.width = gc.height = 256;
        const gg = gc.getContext('2d');
        const rg = gg.createRadialGradient(128, 128, 40, 128, 128, 128);
        rg.addColorStop(0, 'rgba(229,9,20,.34)'); rg.addColorStop(.55, 'rgba(229,9,20,.12)'); rg.addColorStop(1, 'rgba(229,9,20,0)');
        gg.fillStyle = rg; gg.fillRect(0, 0, 256, 256);
        const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, depthWrite: false, opacity: .5 }));
        glow.scale.set(isHome ? 11 : 8, isHome ? 11 : 8, 1); scene.add(glow);
        scene.add(new THREE.AmbientLight(0xffffff, .32));
        const sun = new THREE.DirectionalLight(0xffffff, 1.55); sun.position.set(5, 3, 6); scene.add(sun);
        const red = new THREE.PointLight(0xe50914, 55, 40); red.position.set(-6, -2, 4); scene.add(red);
        const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
        resize(); addEventListener('resize', resize);
        const halfW = () => Math.tan((42 * Math.PI / 180) / 2) * 10 * (innerWidth / innerHeight);
        const startX = (isHome ? 1 : -1) * Math.min(isHome ? 2.35 : 2.6, halfW() * .62), startY = isHome ? 1.35 : 1.15;
        let tx = startX, ty = startY, trot = 0, visible = true;
        moon.position.set(startX, startY, 0); glow.position.copy(moon.position);
        document.addEventListener('visibilitychange', () => { visible = !document.hidden; });
        const onScroll = () => {
          const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
          const p = Math.min(1, Math.max(0, scrollY / max));
          tx = isHome ? startX - p * startX * 2 : startX - p * startX * 2;   // travels across the visible width
          ty = startY - Math.sin(p * Math.PI) * (isHome ? 2.1 : 1.5);
          trot = p * Math.PI * (isHome ? 3.4 : 2.4);        // rotation driven by scroll
        };
        onScroll(); addEventListener('scroll', onScroll, { passive: true });
        let t = 0;
        const loop = () => {
          requestAnimationFrame(loop);
          if (!visible) return;
          t += .0035;
          moon.position.x += (tx - moon.position.x) * .045;
          moon.position.y += (ty - moon.position.y) * .045;
          moon.rotation.y += ((trot + (reduced ? 0 : t * .6)) - moon.rotation.y) * .05;
          moon.rotation.x = .12 + Math.sin(t * .7) * .03;
          glow.position.copy(moon.position);
          camera.position.x = moon.position.x * .08;
          camera.lookAt(moon.position.x * .55, moon.position.y * .5, 0);
          renderer.render(scene, camera);
        };
        if (reduced) { moon.position.set(startX, startY, 0); glow.position.copy(moon.position); renderer.render(scene, camera); }
        else loop();
      } catch (e) { canvas.remove(); }
    };
    if (window.THREE) start();
    else {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js';
      s.onload = start; s.onerror = () => canvas.remove();
      document.head.appendChild(s);
    }
  }

  function initHero3D() {
    const canvas = $('#hero3d');
    if (!canvas) return;
    const small = innerWidth < 700;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || small || !window.WebGLRenderingContext) { canvas.remove(); return; }
    const start = () => {
      if (!window.THREE) { canvas.remove(); return; }
      try {
        const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x050505, 0.055);
        const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
        camera.position.set(0, 0, 9);
        // red atmospheric lighting
        scene.add(new THREE.AmbientLight(0xffffff, 0.35));
        const redLight = new THREE.PointLight(0xe50914, 60, 30); redLight.position.set(-4, 2.5, 4); scene.add(redLight);
        const deepLight = new THREE.PointLight(0x790000, 45, 30); deepLight.position.set(4.5, -2, 3); scene.add(deepLight);
        // logo plane
        let logoMesh = null;
        if (window.BSA_LOGO) {
          const tex = new THREE.TextureLoader().load(window.BSA_LOGO);
          tex.colorSpace = THREE.SRGBColorSpace;
          logoMesh = new THREE.Mesh(new THREE.CircleGeometry(1.65, 64), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.35, metalness: 0.25 }));
          logoMesh.position.set(0, 1.15, 0);
          scene.add(logoMesh);
          const ring = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.035, 12, 90), new THREE.MeshStandardMaterial({ color: 0xe50914, emissive: 0xe50914, emissiveIntensity: 0.7, roughness: 0.3 }));
          ring.position.copy(logoMesh.position); scene.add(ring);
          logoMesh.userData.ring = ring;
        }
        // particle field
        const pCount = 420, pos = new Float32Array(pCount * 3);
        for (let i = 0; i < pCount; i++) { pos[i * 3] = (Math.random() - 0.5) * 22; pos[i * 3 + 1] = (Math.random() - 0.5) * 13; pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2; }
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xff4d55, size: 0.045, transparent: true, opacity: 0.75 }));
        scene.add(particles);
        // floating shards
        const shards = [];
        const shardGeo = new THREE.IcosahedronGeometry(0.16, 0);
        const shardMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, emissive: 0x790000, emissiveIntensity: 0.55, roughness: 0.4, metalness: 0.6 });
        for (let i = 0; i < 14; i++) {
          const m = new THREE.Mesh(shardGeo, shardMat);
          m.position.set((Math.random() - 0.5) * 13, (Math.random() - 0.5) * 7, -1 - Math.random() * 4);
          m.userData.s = 0.3 + Math.random() * 0.8;
          scene.add(m); shards.push(m);
        }
        const resize = () => {
          const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
          renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
          if (logoMesh) { const s = camera.aspect < 1 ? .62 : 1; logoMesh.scale.set(s, s, 1); logoMesh.userData.ring.scale.set(s, s, 1); }
        };
        resize(); addEventListener('resize', resize);
        let running = true, scrollP = 0;
        new IntersectionObserver(es => { running = es[0].isIntersecting; }, { threshold: 0.02 }).observe(canvas);
        const onScroll = () => {
          const hero = canvas.parentElement;
          const r = hero.getBoundingClientRect();
          scrollP = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
        };
        addEventListener('scroll', onScroll, { passive: true }); onScroll();
        const clock = new THREE.Clock();
        (function animate() {
          requestAnimationFrame(animate);
          if (!running) return;
          const t = clock.getElapsedTime();
          if (logoMesh) {
            logoMesh.rotation.y = Math.sin(t * 0.45) * 0.28 + scrollP * 0.9;
            logoMesh.rotation.x = Math.cos(t * 0.35) * 0.08;
            logoMesh.position.y = (camera.aspect < 1 ? 1.85 : 1.15) + Math.sin(t * 0.7) * 0.07 - scrollP * 0.7;
            logoMesh.userData.ring.rotation.z = t * 0.25;
            logoMesh.userData.ring.position.y = logoMesh.position.y;
            logoMesh.userData.ring.rotation.y = logoMesh.rotation.y;
          }
          particles.rotation.y = t * 0.02;
          shards.forEach((m, i) => { m.rotation.x = t * m.userData.s; m.rotation.y = t * m.userData.s * 0.8; m.position.y += Math.sin(t * m.userData.s + i) * 0.0016; });
          camera.position.z = 9 - scrollP * 2.4;
          camera.position.y = scrollP * -0.9;
          camera.lookAt(0, 0.4, 0);
          renderer.render(scene, camera);
        })();
      } catch (e) { canvas.remove(); }
    };
    if (document.readyState === 'complete') start();
    else addEventListener('load', start);
  }

  /* ---------------- ticker + typewriter ---------------- */
  function initTicker() {
    const t = $('#ticker');
    if (t) t.innerHTML += t.innerHTML;
  }
  function initTypewriter() {
    const tl = $('#typeLine');
    if (!tl) return;
    const lines = ['BUILD. COMPETE. DOMINATE.', 'PLAY FOR INDIA \u{1F1EE}\u{1F1F3}', 'CHEETA FOR A REASON \u{1F480}', 'FALCON ON FIRE \u{1F985}', 'BOOYAH IS A HABIT \u{1F525}'];
    let li = 0, ci = 0, del = false;
    (function type() {
      const s = lines[li];
      tl.textContent = s.slice(0, ci);
      if (!del) { ci++; if (ci > s.length) { del = true; setTimeout(type, 1600); return; } }
      else { ci--; if (ci === 0) { del = false; li = (li + 1) % lines.length; } }
      setTimeout(type, del ? 30 : 62);
    })();
  }

  /* ============================================================
     DATA LAYER
     ============================================================ */
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  let fbApp = null, fbAuth = null, fbDb = null, fbReady = null;
  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  function initFirebase() {
    if (!FIREBASE_READY) return Promise.resolve(false);
    if (fbReady) return fbReady;
    fbReady = (async () => {
      const V = '10.12.2';
      await loadScript('https://www.gstatic.com/firebasejs/' + V + '/firebase-app-compat.js');
      await loadScript('https://www.gstatic.com/firebasejs/' + V + '/firebase-auth-compat.js');
      await loadScript('https://www.gstatic.com/firebasejs/' + V + '/firebase-firestore-compat.js');
      fbApp = firebase.initializeApp(FB);
      fbAuth = firebase.auth();
      fbDb = firebase.firestore();
      return true;
    })().catch(err => { console.warn('Firebase init failed, falling back to demo mode', err); return false; });
    return fbReady;
  }

  const Store = {
    mode: FIREBASE_READY ? 'firebase' : 'demo',

    /* ----- auth ----- */
    async signInGoogle() {
      if (!(await initFirebase())) throw new Error('Firebase is not configured');
      const provider = new firebase.auth.GoogleAuthProvider();
      const cred = await fbAuth.signInWithPopup(provider);
      return { uid: cred.user.uid, email: cred.user.email, name: cred.user.displayName || '' };
    },
    async signOut() { if (fbAuth) await fbAuth.signOut(); },
    setDemoUser(u) { try { sessionStorage.setItem('bsa_demo_user', JSON.stringify(u)); } catch (e) {} },
    currentUser() {
      if (FIREBASE_READY && fbAuth && fbAuth.currentUser) {
        const u = fbAuth.currentUser;
        return { uid: u.uid, email: u.email, name: u.displayName || '' };
      }
      if (!FIREBASE_READY) {
        try { const v = sessionStorage.getItem('bsa_demo_user'); return v ? JSON.parse(v) : null; } catch (e) { return null; }
      }
      return null;
    },
    onAuth(cb) {
      if (!FIREBASE_READY) { cb(null); return; }
      initFirebase().then(ok => { if (ok) fbAuth.onAuthStateChanged(u => cb(u ? { uid: u.uid, email: u.email, name: u.displayName || '' } : null)); else cb(null); });
    },
    isAdminUser(user) { return !!(user && user.email && ADMIN_EMAILS.includes(user.email.toLowerCase())); },

    /* ----- applications ----- */
    async findApplicationByEmail(email) {
      email = String(email || '').toLowerCase();
      if (await initFirebase()) {
        // Applicants cannot run list queries (rules allow list only
        // for admins), so duplicate checks go through the caller's
        // own applicationsByUid marker instead of a where() query.
        return this.findMyApplication();
      }
      return LS.get('bsa_applications', []).find(a => (a.email || '').toLowerCase() === email) || null;
    },
    async findMyApplication() {
      if (await initFirebase()) {
        const u = fbAuth && fbAuth.currentUser;
        if (!u) return null;
        const m = await fbDb.collection('applicationsByUid').doc(u.uid).get();
        if (!m.exists) return null;
        const appId = m.data() && m.data().appId;
        if (!appId) return { id: null };
        const doc = await fbDb.collection('applications').doc(appId).get();
        return doc.exists ? Object.assign({ id: doc.id }, doc.data()) : { id: appId };
      }
      const du = this.currentUser();
      if (!du) return null;
      return LS.get('bsa_applications', []).find(a => a.uid === du.uid || (a.email || '').toLowerCase() === (du.email || '').toLowerCase()) || null;
    },
    async submitApplication(app) {
      if (await initFirebase()) {
        // Write the application and the duplicate-protection marker
        // atomically, so one Google account can apply only once.
        const batch = fbDb.batch();
        batch.set(fbDb.collection('applications').doc(app.id), Object.assign({}, app, {
          emailLower: app.email.toLowerCase(),
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        }));
        batch.set(fbDb.collection('applicationsByUid').doc(app.uid), {
          appId: app.id,
          emailLower: app.email.toLowerCase(),
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        await batch.commit();
        return app;
      }
      const all = LS.get('bsa_applications', []);
      all.push(app);
      LS.set('bsa_applications', all);
      return app;
    },
    async getApplication(id) {
      if (await initFirebase()) {
        const doc = await fbDb.collection('applications').doc(id).get();
        return doc.exists ? Object.assign({ id: doc.id }, doc.data()) : null;
      }
      return LS.get('bsa_applications', []).find(a => a.id === id) || null;
    },
    async listApplications() {
      if (await initFirebase()) {
        const snap = await fbDb.collection('applications').orderBy('createdAt', 'desc').get();
        return snap.docs.map(d => Object.assign({ id: d.id }, d.data(), { createdAt: d.data().createdAt && d.data().createdAt.toDate ? d.data().createdAt.toDate().toISOString() : d.data().createdAt }));
      }
      return LS.get('bsa_applications', []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },
    async updateApplication(id, patch) {
      if (await initFirebase()) {
        await fbDb.collection('applications').doc(id).update(Object.assign({}, patch, { updatedAt: firebase.firestore.FieldValue.serverTimestamp() }));
        return;
      }
      const all = LS.get('bsa_applications', []);
      const i = all.findIndex(a => a.id === id);
      if (i >= 0) { all[i] = Object.assign({}, all[i], patch, { updatedAt: new Date().toISOString() }); LS.set('bsa_applications', all); }
    },
    async deleteApplication(id) {
      if (await initFirebase()) {
        const ref = fbDb.collection('applications').doc(id);
        const doc = await ref.get();
        const uid = doc.exists ? doc.data().uid : null;
        await ref.delete();
        if (uid) { try { await fbDb.collection('applicationsByUid').doc(uid).delete(); } catch (e) { /* marker cleanup is best-effort */ } }
        return;
      }
      LS.set('bsa_applications', LS.get('bsa_applications', []).filter(a => a.id !== id));
    },

    /* ----- settings (recruitment toggle) ----- */
    async getRecruitmentOpen() {
      if (await initFirebase()) {
        const doc = await fbDb.collection('settings').doc('recruitment').get();
        return doc.exists ? doc.data().open !== false : true;
      }
      const s = LS.get('bsa_settings', { recruitmentOpen: true });
      return s.recruitmentOpen !== false;
    },
    async setRecruitmentOpen(open) {
      if (await initFirebase()) {
        await fbDb.collection('settings').doc('recruitment').set({ open: !!open, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
        return;
      }
      const s = LS.get('bsa_settings', {}); s.recruitmentOpen = !!open; LS.set('bsa_settings', s);
    },

    /* ----- players ----- */
    async listPlayers() {
      const order = ['BSA CHEETA', 'BSA FALCON', 'BSA RAFTER', 'BSA SECURE'];
      const sortPlayers = list => list.slice().sort((a, b) => {
        const sa = a.sortOrder != null ? a.sortOrder : null, sb = b.sortOrder != null ? b.sortOrder : null;
        if (sa != null && sb != null) return sa - sb;
        const ia = order.indexOf(String(a.ign || '').toUpperCase()), ib = order.indexOf(String(b.ign || '').toUpperCase());
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      });
      if (await initFirebase()) {
        const snap = await fbDb.collection('players').get();
        if (!snap.empty) return sortPlayers(snap.docs.map(d => Object.assign({ id: d.id }, d.data())));
        return sortPlayers(DEFAULT_PLAYERS);
      }
      const saved = LS.get('bsa_players', null);
      return saved && saved.length ? sortPlayers(saved) : sortPlayers(DEFAULT_PLAYERS);
    },
    async savePlayers(players) {
      if (await initFirebase()) {
        const batch = fbDb.batch();
        players.forEach(p => batch.set(fbDb.collection('players').doc(p.id), p));
        await batch.commit();
      } else {
        LS.set('bsa_players', players);
      }
      for (const p of players) { await this._syncProfileStatus(p.ign, p.active !== false); }
    },
    async deletePlayer(id) {
      if (await initFirebase()) { await fbDb.collection('players').doc(id).delete(); return; }
      LS.set('bsa_players', LS.get('bsa_players', DEFAULT_PLAYERS).filter(p => p.id !== id));
    },
    async setPlayerActive(id, active) {
      const next = !!active;
      if (await initFirebase()) {
        const ref = fbDb.collection('players').doc(id);
        const snap = await ref.get();
        await ref.set({ active: next }, { merge: true });
        await this._syncProfileStatus(snap.exists ? snap.data().ign : '', next);
        return;
      }
      const list = LS.get('bsa_players', DEFAULT_PLAYERS).map(p => p.id === id ? Object.assign({}, p, { active: next }) : p);
      LS.set('bsa_players', list);
      const me = list.find(p => p.id === id);
      await this._syncProfileStatus(me ? me.ign : '', next);
    },

    /* ----- contact messages ----- */
    async submitMessage(msg) {
      if (await initFirebase()) {
        await fbDb.collection('messages').add(Object.assign({}, msg, { createdAt: firebase.firestore.FieldValue.serverTimestamp() }));
        return;
      }
      const all = LS.get('bsa_messages', []); all.push(msg); LS.set('bsa_messages', all);
    },


    /* ----- Phase 1: organization platform ----- */
    async _fb() { return initFirebase(); },
    _ts(v) { return v && v.toDate ? v.toDate().toISOString() : v; },
    _doc(d) { const o = Object.assign({ id: d.id }, d.data()); if (o.createdAt) o.createdAt = this._ts(o.createdAt); if (o.updatedAt) o.updatedAt = this._ts(o.updatedAt); return o; },
    _demoList(key) { return LS.get(key, []); },
    _demoSave(key, list) { LS.set(key, list); },
    _demoUpsert(key, item) { const all = LS.get(key, []); const i = all.findIndex(x => x.id === item.id); if (i >= 0) all[i] = Object.assign({}, all[i], item); else all.push(item); LS.set(key, all); return item; },
    _demoRemove(key, id) { LS.set(key, LS.get(key, []).filter(x => x.id !== id)); },
    _newId(prefix) { return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); },

    async getSettings() {
      if (await this._fb()) {
        const doc = await fbDb.collection('settings').doc('recruitment').get();
        const d = doc.exists ? doc.data() : {};
        return { open: d.open !== false, scrimsText: d.scrimsText || '', siteOpen: d.siteOpen !== false, closedMessage: d.closedMessage || 'Website is closed. Come tomorrow.', pages: Object.assign({}, DEFAULT_PAGES, d.pages || {}) };
      }
      const s = LS.get('bsa_settings', {});
      return { open: s.recruitmentOpen !== false, scrimsText: s.scrimsText || '', siteOpen: s.siteOpen !== false, closedMessage: s.closedMessage || 'Website is closed. Come tomorrow.', pages: Object.assign({}, DEFAULT_PAGES, s.pages || {}) };
    },
    async setSettings(patch) {
      if (await this._fb()) {
        await fbDb.collection('settings').doc('recruitment').set(Object.assign({}, patch, { updatedAt: firebase.firestore.FieldValue.serverTimestamp() }), { merge: true });
        return;
      }
      const s = LS.get('bsa_settings', {});
      if (patch.open != null) s.recruitmentOpen = !!patch.open;
      if (patch.scrimsText != null) s.scrimsText = patch.scrimsText;
      if (patch.siteOpen != null) s.siteOpen = !!patch.siteOpen;
      if (patch.closedMessage != null) s.closedMessage = patch.closedMessage;
      if (patch.pages != null) s.pages = Object.assign({}, DEFAULT_PAGES, s.pages || {}, patch.pages);
      LS.set('bsa_settings', s);
    },

    /* ----- paid scrims account (public balance, admin-updated) ----- */
    async getScrimsAccount() {
      if (await this._fb()) {
        const doc = await fbDb.collection('settings').doc('scrims').get();
        const d = doc.exists ? doc.data() : {};
        return { accountId: d.accountId || 'BSA-SCRIM-Y2NBYA', balance: typeof d.balance === 'number' ? d.balance : 0, updatedAt: d.updatedAt || null, logoData: d.logoData || '' };
      }
      const s = LS.get('bsa_scrims_account', {});
      return { accountId: s.accountId || 'BSA-SCRIM-Y2NBYA', balance: typeof s.balance === 'number' ? s.balance : 0, updatedAt: s.updatedAt || null, logoData: s.logoData || '' };
    },
    async setScrimsBalance(balance) {
      const cur = await this.getScrimsAccount();
      const value = Math.max(0, Math.round(Number(balance) || 0));
      if (await this._fb()) {
        await fbDb.collection('settings').doc('scrims').set({ accountId: cur.accountId, balance: value, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
        return this.getScrimsAccount();
      }
      LS.set('bsa_scrims_account', { accountId: cur.accountId, balance: value, updatedAt: new Date().toISOString(), logoData: cur.logoData || '' });
      return this.getScrimsAccount();
    },
    async addScrimsBalance(amount) {
      const cur = await this.getScrimsAccount();
      return this.setScrimsBalance(cur.balance + (Number(amount) || 0));
    },
    async setScrimsLogo(logoData) {
      const cur = await this.getScrimsAccount();
      const value = typeof logoData === 'string' ? logoData : '';
      if (await this._fb()) {
        await fbDb.collection('settings').doc('scrims').set({ accountId: cur.accountId, logoData: value, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
        return this.getScrimsAccount();
      }
      LS.set('bsa_scrims_account', { accountId: cur.accountId, balance: cur.balance, updatedAt: new Date().toISOString(), logoData: value });
      return this.getScrimsAccount();
    },

    async logAudit(action, target) {
      const u = this.currentUser();
      const rec = { actorEmail: u && u.email ? u.email.toLowerCase() : 'demo-admin', action: String(action || ''), target: String(target || '') };
      try {
        if (await this._fb()) { await fbDb.collection('auditLogs').add(Object.assign({}, rec, { createdAt: firebase.firestore.FieldValue.serverTimestamp() })); return; }
        const all = LS.get('bsa_audit', []); all.unshift(Object.assign({ id: this._newId('audit'), createdAt: new Date().toISOString() }, rec)); LS.set('bsa_audit', all.slice(0, 200));
      } catch (e) { /* audit is best-effort in the client; rules still enforce permissions */ }
    },
    async listAuditLogs(limit) {
      limit = limit || 50;
      if (await this._fb()) {
        const snap = await fbDb.collection('auditLogs').orderBy('createdAt', 'desc').limit(limit).get();
        return snap.docs.map(d => this._doc(d));
      }
      return LS.get('bsa_audit', []).slice(0, limit);
    },

    async getMyRole() {
      const u = this.currentUser();
      if (!u) return 'Guest';
      if (this.isAdminUser(u)) return 'Super Admin';
      if (await this._fb()) {
        try {
          const doc = await fbDb.collection('user_roles').doc(u.email.toLowerCase()).get();
          return doc.exists ? (doc.data().role || 'Member') : 'Member';
        } catch (e) { return 'Member'; }
      }
      const r = LS.get('bsa_roles', []).find(x => x.emailLower === u.email.toLowerCase());
      return r ? r.role : 'Member';
    },
    async isStaffUser() {
      const role = await this.getMyRole();
      return ['Super Admin', 'Management', 'Team Manager', 'Coach'].includes(role);
    },
    async listUserRoles() {
      if (await this._fb()) {
        const snap = await fbDb.collection('user_roles').get();
        return snap.docs.map(d => this._doc(d));
      }
      return LS.get('bsa_roles', []);
    },
    async setUserRole(email, role) {
      email = String(email || '').trim().toLowerCase();
      if (await this._fb()) {
        await fbDb.collection('user_roles').doc(email).set({ emailLower: email, role: role, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
        return;
      }
      this._demoUpsert('bsa_roles', { id: email, emailLower: email, role: role, createdAt: new Date().toISOString() });
    },
    async deleteUserRole(email) {
      email = String(email || '').trim().toLowerCase();
      if (await this._fb()) { await fbDb.collection('user_roles').doc(email).delete(); return; }
      this._demoRemove('bsa_roles', email);
    },

    async listAnnouncements(limit) {
      if (await this._fb()) {
        let q = fbDb.collection('announcements').orderBy('createdAt', 'desc');
        if (limit) q = q.limit(limit);
        const snap = await q.get();
        return snap.docs.map(d => this._doc(d));
      }
      const all = LS.get('bsa_announcements', []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return limit ? all.slice(0, limit) : all;
    },
    async saveAnnouncement(a) {
      if (await this._fb()) {
        const data = { title: a.title, body: a.body, tag: a.tag || 'Announcement', image: a.image || '', authorEmail: (this.currentUser() || {}).email ? this.currentUser().email.toLowerCase() : '' };
        if (a.id) { await fbDb.collection('announcements').doc(a.id).update(Object.assign({}, data, { updatedAt: firebase.firestore.FieldValue.serverTimestamp() })); return Object.assign({}, a, data); }
        const ref = await fbDb.collection('announcements').add(Object.assign({}, data, { createdAt: firebase.firestore.FieldValue.serverTimestamp() }));
        return Object.assign({ id: ref.id }, data);
      }
      return this._demoUpsert('bsa_announcements', Object.assign({}, a, { id: a.id || this._newId('ann'), createdAt: a.createdAt || new Date().toISOString() }));
    },
    async deleteAnnouncement(id) {
      if (await this._fb()) { await fbDb.collection('announcements').doc(id).delete(); return; }
      this._demoRemove('bsa_announcements', id);
    },


    async submitPartnerApplication(app) {
      if (await this._fb()) {
        const batch = fbDb.batch();
        batch.set(fbDb.collection('partnerApplications').doc(app.id), Object.assign({}, app, { emailLower: app.email.toLowerCase(), createdAt: firebase.firestore.FieldValue.serverTimestamp() }));
        batch.set(fbDb.collection('partnerApplicationsByUid').doc(app.uid), { appId: app.id, emailLower: app.email.toLowerCase(), createdAt: firebase.firestore.FieldValue.serverTimestamp() });
        await batch.commit();
        return app;
      }
      const all = LS.get('bsa_partner_apps', []); all.push(app); LS.set('bsa_partner_apps', all);
      return app;
    },
    async findMyPartnerApplication() {
      if (await this._fb()) {
        const u = fbAuth && fbAuth.currentUser;
        if (!u) return null;
        const m = await fbDb.collection('partnerApplicationsByUid').doc(u.uid).get();
        if (!m.exists) return null;
        const appId = m.data() && m.data().appId;
        if (!appId) return { id: null };
        const doc = await fbDb.collection('partnerApplications').doc(appId).get();
        return doc.exists ? this._doc(doc) : { id: appId };
      }
      const u = this.currentUser();
      return u ? (LS.get('bsa_partner_apps', []).find(a => a.uid === u.uid) || null) : null;
    },
    async listPartnerApplications() {
      if (await this._fb()) {
        const snap = await fbDb.collection('partnerApplications').orderBy('createdAt', 'desc').get();
        return snap.docs.map(d => this._doc(d));
      }
      return LS.get('bsa_partner_apps', []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },
    async updatePartnerApplication(id, patch) {
      if (await this._fb()) { await fbDb.collection('partnerApplications').doc(id).update(Object.assign({}, patch, { updatedAt: firebase.firestore.FieldValue.serverTimestamp() })); return; }
      const all = LS.get('bsa_partner_apps', []); const i = all.findIndex(a => a.id === id);
      if (i >= 0) { all[i] = Object.assign({}, all[i], patch, { updatedAt: new Date().toISOString() }); LS.set('bsa_partner_apps', all); }
    },
    async deletePartnerApplication(id) {
      if (await this._fb()) {
        const ref = fbDb.collection('partnerApplications').doc(id);
        const doc = await ref.get();
        const uid = doc.exists ? doc.data().uid : null;
        await ref.delete();
        if (uid) { try { await fbDb.collection('partnerApplicationsByUid').doc(uid).delete(); } catch (e) {} }
        try {
          const teams = await fbDb.collection('partnerTeams').where('applicationId', '==', id).get();
          const batch = fbDb.batch();
          teams.docs.forEach(d => batch.delete(d.ref));
          await batch.commit();
        } catch (e) {}
        return;
      }
      LS.set('bsa_partner_apps', LS.get('bsa_partner_apps', []).filter(a => a.id !== id));
    },
    async listPartnerTeams() {
      if (await this._fb()) {
        const snap = await fbDb.collection('partnerTeams').orderBy('createdAt', 'desc').get();
        return snap.docs.map(d => this._doc(d));
      }
      return LS.get('bsa_partner_teams', []);
    },
    async createPartnerTeam(team) {
      if (await this._fb()) {
        await fbDb.collection('partnerTeams').doc(team.partnerTeamId).set(Object.assign({}, team, { createdAt: firebase.firestore.FieldValue.serverTimestamp() }));
        return team;
      }
      return this._demoUpsert('bsa_partner_teams', Object.assign({ id: team.partnerTeamId }, team, { createdAt: new Date().toISOString() }));
    },
    async deletePartnerTeam(partnerTeamId) {
      if (await this._fb()) { await fbDb.collection('partnerTeams').doc(partnerTeamId).delete(); return; }
      this._demoRemove('bsa_partner_teams', partnerTeamId);
    },


    _ignSlug(ign) { return String(ign || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); },
    async approvePlayerApplication(app) {
      const existing = await this.getPlayerProfileForUid(app.uid);
      if (existing) return existing.bsaId;
      const bsaId = window.BSA.newBsaPlayerId();
      const profile = {
        bsaId: bsaId, uid: app.uid || '', name: app.fullName || '', ign: app.ign || '',
        ffUid: app.ffUid || '', primaryRole: app.mainRole || '', secondaryRole: app.secondaryRole || '',
        experienceYears: app.experienceYears != null ? app.experienceYears : null,
        previousTeam: app.previousTeam || '', team: 'BOSS ARISE', status: 'Active',
        photoUrl: app.photoUrl || ''
      };
      if (await this._fb()) {
        const batch = fbDb.batch();
        batch.set(fbDb.collection('playerProfiles').doc(bsaId), Object.assign({}, profile, { createdAt: firebase.firestore.FieldValue.serverTimestamp() }));
        if (app.uid) batch.set(fbDb.collection('playerProfilesByUid').doc(app.uid), { bsaId: bsaId });
        const slug = this._ignSlug(app.ign);
        if (slug) batch.set(fbDb.collection('playerProfilesByIgn').doc(slug), { bsaId: bsaId });
        await batch.commit();
        return bsaId;
      }
      const all = LS.get('bsa_player_profiles', {});
      all[bsaId] = Object.assign({}, profile, { createdAt: new Date().toISOString() });
      LS.set('bsa_player_profiles', all);
      return bsaId;
    },
    async createRosterPlayerId(player) {
      const existing = await this.getPlayerProfileByIgn(player.ign);
      if (existing) return existing.bsaId;
      const bsaId = window.BSA.newBsaPlayerId();
      const parts = String(player.role || '').split('·').map(s => s.trim());
      const profile = {
        bsaId: bsaId, uid: player.uid || '', name: player.name || '', ign: player.ign || '',
        ffUid: player.ffUid || '', primaryRole: parts[0] || '', secondaryRole: parts[1] || '',
        experienceYears: null, previousTeam: '', team: 'BOSS ARISE', status: player.active === false ? 'Inactive' : 'Active',
        photoUrl: player.photoUrl || ''
      };
      if (await this._fb()) {
        const batch = fbDb.batch();
        batch.set(fbDb.collection('playerProfiles').doc(bsaId), Object.assign({}, profile, { createdAt: firebase.firestore.FieldValue.serverTimestamp() }));
        if (profile.uid) batch.set(fbDb.collection('playerProfilesByUid').doc(profile.uid), { bsaId: bsaId });
        const slug = this._ignSlug(profile.ign);
        if (slug) batch.set(fbDb.collection('playerProfilesByIgn').doc(slug), { bsaId: bsaId });
        await batch.commit();
        return bsaId;
      }
      const all = LS.get('bsa_player_profiles', {});
      all[bsaId] = Object.assign({}, profile, { createdAt: new Date().toISOString() });
      LS.set('bsa_player_profiles', all);
      return bsaId;
    },
    async getPlayerProfileForUid(uid) {
      if (!uid) return null;
      if (await this._fb()) {
        const m = await fbDb.collection('playerProfilesByUid').doc(uid).get();
        if (!m.exists) return null;
        const bsaId = m.data() && m.data().bsaId;
        return bsaId ? this.getPlayerProfileById(bsaId) : null;
      }
      const all = LS.get('bsa_player_profiles', {});
      return Object.values(all).find(p => p.uid === uid) || null;
    },
    async getMyPlayerProfile() {
      const u = this.currentUser();
      if (!u) return null;
      if (await this._fb()) return this.getPlayerProfileForUid(u.uid);
      const all = LS.get('bsa_player_profiles', {});
      return Object.values(all).find(p => p.uid === u.uid) || null;
    },
    async getPlayerProfileById(bsaId) {
      bsaId = String(bsaId || '').trim().toUpperCase();
      if (!bsaId) return null;
      if (await this._fb()) {
        const doc = await fbDb.collection('playerProfiles').doc(bsaId).get();
        return doc.exists ? this._doc(doc) : null;
      }
      const all = LS.get('bsa_player_profiles', {});
      return all[bsaId] || null;
    },
    async getPlayerProfileByIgn(ign) {
      const slug = this._ignSlug(ign);
      if (!slug) return null;
      if (await this._fb()) {
        try {
          const m = await fbDb.collection('playerProfilesByIgn').doc(slug).get();
          if (!m.exists) return null;
          const bsaId = m.data() && m.data().bsaId;
          return bsaId ? this.getPlayerProfileById(bsaId) : null;
        } catch (e) { return null; }
      }
      const all = LS.get('bsa_player_profiles', {});
      return Object.values(all).find(p => this._ignSlug(p.ign) === slug) || null;
    },
    async _syncProfileStatus(ign, active) {
      if (!ign) return false;
      const prof = await this.getPlayerProfileByIgn(ign);
      if (!prof || !prof.bsaId) return false;
      const status = active ? 'Active' : 'Inactive';
      if (prof.status === status) return true;
      if (await this._fb()) {
        await fbDb.collection('playerProfiles').doc(prof.bsaId).update({ status: status });
        return true;
      }
      const all = LS.get('bsa_player_profiles', {});
      if (all[prof.bsaId]) { all[prof.bsaId].status = status; LS.set('bsa_player_profiles', all); }
      return true;
    },
    async setPlayerFfUid(ign, ffUid) {
      const prof = await this.getPlayerProfileByIgn(ign);
      if (!prof || !prof.bsaId) return false;
      const val = String(ffUid || '').trim();
      if (await this._fb()) {
        await fbDb.collection('playerProfiles').doc(prof.bsaId).update({ ffUid: val });
        return true;
      }
      const all = LS.get('bsa_player_profiles', {});
      if (all[prof.bsaId]) { all[prof.bsaId].ffUid = val; LS.set('bsa_player_profiles', all); }
      return true;
    },

    async addAttendance(rec) {
      const data = { playerEmail: String(rec.playerEmail || '').trim().toLowerCase(), date: rec.date || '', type: rec.type || 'Attendance', note: rec.note || '' };
      if (await this._fb()) {
        const ref = await fbDb.collection('attendance').add(Object.assign({}, data, { createdAt: firebase.firestore.FieldValue.serverTimestamp() }));
        return Object.assign({ id: ref.id }, data);
      }
      return this._demoUpsert('bsa_attendance', Object.assign({}, data, { id: this._newId('att'), createdAt: new Date().toISOString() }));
    },
    async listAttendanceFor(email) {
      email = String(email || '').trim().toLowerCase();
      if (await this._fb()) {
        const snap = await fbDb.collection('attendance').where('playerEmail', '==', email).get();
        return snap.docs.map(d => this._doc(d)).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
      }
      return LS.get('bsa_attendance', []).filter(r => r.playerEmail === email).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    },
    async listRecentAttendance(limit) {
      limit = limit || 30;
      if (await this._fb()) {
        const snap = await fbDb.collection('attendance').orderBy('createdAt', 'desc').limit(limit).get();
        return snap.docs.map(d => this._doc(d));
      }
      return LS.get('bsa_attendance', []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, limit);
    },
    async deleteAttendance(id) {
      if (await this._fb()) { await fbDb.collection('attendance').doc(id).delete(); return; }
      this._demoRemove('bsa_attendance', id);
    },

    async listMessages() {
      if (await this._fb()) {
        const snap = await fbDb.collection('messages').orderBy('createdAt', 'desc').limit(50).get();
        return snap.docs.map(d => this._doc(d));
      }
      return LS.get('bsa_messages', []).slice().reverse();
    },
    async deleteMessage(id) {
      if (await this._fb()) { await fbDb.collection('messages').doc(id).delete(); return; }
      LS.set('bsa_messages', LS.get('bsa_messages', []).filter(m => m.id !== id));
    },

    /* ----- demo admin gate ----- */
    demoAdminUnlocked() { return sessionStorage.getItem('bsa_admin') === '1'; },
    demoAdminUnlock(pass) {
      if (pass === DEMO_PASSCODE) { sessionStorage.setItem('bsa_admin', '1'); return true; }
      return false;
    },
    demoAdminLock() { sessionStorage.removeItem('bsa_admin'); }
  };
  window.BSA.Store = Store;


  /* ---------------- page access (per-page ON/OFF) ---------------- */
  const PAGE_DEFS = [
    { key: 'home', label: 'Home', href: 'index.html' },
    { key: 'players', label: 'Players (Player Cards)', href: 'players.html' },
    { key: 'player', label: 'Player Profile', href: 'player.html' },
    { key: 'verify', label: 'BSA ID Card Verify', href: 'verify.html' },
    { key: 'news', label: 'News', href: 'news.html' },
    { key: 'organization', label: 'Organization', href: 'organization.html' },
    { key: 'about', label: 'About BOSS ARISE', href: 'about.html' },
    { key: 'contact', label: 'Contact', href: 'contact.html' },
    { key: 'dashboard', label: 'Dashboard', href: 'dashboard.html' },
    { key: 'legal', label: 'Legal', href: 'legal.html' },
    { key: 'account', label: 'Account Check', href: 'account-check.html' }
  ];
  const DEFAULT_PAGES = { home: true, players: true, player: true, verify: true, news: true, organization: true, about: true, contact: true, dashboard: true, legal: true, account: true };
  window.BSA.PAGE_DEFS = PAGE_DEFS;
  window.BSA.DEFAULT_PAGES = DEFAULT_PAGES;
  function currentPageKey() {
    const f = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const d = PAGE_DEFS.find(p => p.href === f);
    return d ? d.key : null;
  }
  function hideOffNavLinks(pages) {
    $$('.nav-links a, footer a, a.btn[href], a.nav-cta').forEach(a => {
      const href = (a.getAttribute('href') || '').split('#')[0].split('?')[0];
      const d = PAGE_DEFS.find(p => p.href === href);
      if (!d) return;
      /* Restore links whose page is ON again, so an OFF -> ON switch
         shows up live without a manual reload. */
      a.style.display = pages[d.key] === false ? 'none' : '';
    });
  }
  function showPageOff(pages) {
    document.body.dataset.bsaGateOff = '1';
    document.documentElement.style.visibility = '';
    const on = PAGE_DEFS.filter(p => pages[p.key] !== false && ['home','news','account','players','verify','about'].includes(p.key));
    const links = on.map(p => '<a class="btn btn-ghost" href="' + p.href + '">' + p.label.replace(' (Player Cards)','') + '</a>').join('');
    document.title = 'BOSS ARISE — Page Unavailable';
    document.body.innerHTML =
      '<div class="site-closed">' +
      '<div class="sc-brand">BSA ESPORTS</div>' +
      '<h1>This page is <span class="hero-red">unavailable</span></h1>' +
      '<p class="sc-msg">This section is currently closed. Explore the open sections of BOSS ARISE below.</p>' +
      '<p class="sc-tag">BUILD. COMPETE. DOMINATE.</p>' +
      '<div class="btns" style="justify-content:center;flex-wrap:wrap">' + links + '<a class="btn btn-sky" href="https://www.instagram.com/bsa_esports_/" target="_blank" rel="noopener">Follow @bsa_esports_</a></div>' +
      '<p class="sc-admin"><a href="admin.html">Admin login</a></p>' +
      '</div>';
  }

  /* ---------------- site on/off gate ---------------- */
  async function applySiteGate() {
    if (/admin\.html$/i.test(location.pathname)) return;
    let s = null;
    try { s = await Store.getSettings(); } catch (e) { document.documentElement.style.visibility = ''; return; }
    if (!s) return;
    const pages = Object.assign({}, DEFAULT_PAGES, s.pages || {});
    try { localStorage.setItem('bsa_pages_cache', JSON.stringify(pages)); } catch (e) {}
    /* Cache site open/closed so the early gate can hide the page before
       first paint on the next load instead of flashing content first. */
    try { localStorage.setItem('bsa_site_open', s.siteOpen === false ? '0' : '1'); } catch (e) {}
    hideOffNavLinks(pages);
    const pk = currentPageKey();
    if (s.siteOpen !== false) {
      if (pk && pages[pk] === false) { showPageOff(pages); }
      else {
        /* Page was OFF and got switched back ON — reload to restore full content */
        if (document.body && document.body.dataset.bsaGateOff === '1') { location.reload(); return; }
        document.documentElement.style.visibility = ''; var eg = document.getElementById('bsa-early-gate'); if (eg) eg.remove(); hideOffNavLinks(pages);
      }
      return;
    }
    document.body.dataset.bsaGateOff = '1';
    const msg = String(s.closedMessage || 'Website is closed. Come tomorrow.').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
    document.documentElement.style.visibility = '';
    document.title = 'BOSS ARISE — Website Closed';
    document.body.innerHTML =
      '<div class="site-closed">' +
      '<div class="sc-brand">BSA ESPORTS</div>' +
      '<h1>Website is <span class="hero-red">closed</span></h1>' +
      '<p class="sc-msg">' + msg + '</p>' +
      '<p class="sc-tag">BUILD. COMPETE. DOMINATE.</p>' +
      '<div class="btns" style="justify-content:center"><a class="btn btn-sky" href="https://www.instagram.com/bsa_esports_/" target="_blank" rel="noopener">Follow @bsa_esports_</a></div>' +
      '<p class="sc-admin"><a href="admin.html">Admin login</a></p>' +
      '</div>';
  }


  /* ---------------- small polish + BSA Assistant ---------------- */
  function initPolish() {
    const page = location.pathname.split('/').pop() || 'index.html';
    const isAdmin = page === 'admin.html' || page === 'dashboard.html';
    /* footer year + line */
    $$('.footer-bottom').forEach(el => {
      el.innerHTML = '© ' + new Date().getFullYear() + ' BOSS ARISE ESPORTS &amp; ORGANIZATION. All rights reserved.<br><span class="footer-made">Made for BOSS ARISE ESP · BUILD. COMPETE. DOMINATE.</span>';
    });
    /* lazy images (not logo/hero) */
    $$('img:not([data-logo]):not(.hero-logo)').forEach(img => { if (!img.loading) img.loading = 'lazy'; });
    /* share + copy buttons (delegated, works for dynamic cards) */
    document.addEventListener('click', async e => {
      const sh = e.target.closest('[data-share]');
      if (sh) { window.BSA.sharePage(sh.dataset.shareTitle); return; }
      const cp = e.target.closest('[data-copy]');
      if (cp) {
        const ok = await window.BSA.copyText(cp.dataset.copy);
        window.BSA.toast(ok ? 'BSA ID copy ho gaya: ' + cp.dataset.copy : 'Copy nahi hua');
      }
    });
    if (isAdmin) return;
    /* back to top */
    const top = document.createElement('button');
    top.type = 'button'; top.id = 'backTop'; top.textContent = '↑';
    top.setAttribute('aria-label', 'Back to top');
    top.addEventListener('click', () => {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
    document.body.appendChild(top);
    const onScroll = () => top.classList.toggle('show', scrollY > 600);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    initAssistant();
  }

  function initAssistant() {
    if ($('#bsaAssistantBtn')) return;
    const IG = 'https://www.instagram.com/bsa_esports_/';
    const btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'bsaAssistantBtn';
    btn.setAttribute('aria-label', 'BSA Assistant se baat karo');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span aria-hidden="true">💬</span><span class="asst-label">BSA Assistant</span><span class="asst-dot" aria-hidden="true"></span>';
    const panel = document.createElement('div');
    panel.id = 'bsaAssistant'; panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'BSA Assistant chat'); panel.hidden = true;
    panel.innerHTML =
      '<div class="asst-head"><div><strong>BSA Assistant</strong><small>Players ki help ke liye</small></div>' +
      '<button type="button" class="asst-close" aria-label="Chat band karo">✕</button></div>' +
      '<div class="asst-msgs" aria-live="polite"></div>' +
      '<div class="asst-chips"></div>' +
      '<form class="asst-form"><label class="sr-only" for="asstInput">Apna sawal likho</label>' +
      '<input id="asstInput" type="text" placeholder="Sawal likho… e.g. players kaun hain?" autocomplete="off" maxlength="300">' +
      '<button type="submit" aria-label="Message bhejo">➤</button></form>';
    document.body.appendChild(btn);
    document.body.appendChild(panel);
    const msgs = panel.querySelector('.asst-msgs');
    const chipsBox = panel.querySelector('.asst-chips');
    const input = panel.querySelector('#asstInput');
    const CHIPS = ['Team ke baare me', 'Players', 'Scrims / Account Check', 'Latest News', 'Contact'];
    let greeted = false;
    function addMsg(text, who, links) {
      const m = document.createElement('div');
      m.className = 'asst-msg ' + who;
      const p = document.createElement('p'); p.textContent = text; m.appendChild(p);
      (links || []).forEach(l => {
        const a = document.createElement('a');
        a.href = l.href; a.textContent = l.label; a.className = 'asst-link';
        if (/^https:/.test(l.href)) { a.target = '_blank'; a.rel = 'noopener'; }
        m.appendChild(a);
      });
      const t = document.createElement('time');
      t.textContent = new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
      m.appendChild(t);
      msgs.appendChild(m); msgs.scrollTop = msgs.scrollHeight;
      return m;
    }
    function answer(qRaw) {
      const q = ' ' + String(qRaw || '').toLowerCase() + ' ';
      const has = (...ws) => ws.some(w => q.includes(w));
      if (has('pin', 'balance', 'paisa kitna', 'kitna paisa', 'upi', 'mobile number', 'phone number', 'gmail', 'email id'))
        return { text: 'Ye private details main share nahi kar sakta. Account Check ka PIN aur balance sirf team ke paas hai. Kuch aur help chahiye to Instagram par DM karo.', links: [{ label: 'Instagram DM @bsa_esports_', href: IG }] };
      if (has('dusri team', 'doosri team', 'other team', 'enemy team'))
        return { text: 'Main sirf BOSS ARISE aur is website ke baare me help kar sakta hu. Team, players, scrims ya latest news ke baare me pucho — ya neeche diye topic chuno.', links: [{ label: 'Home page', href: 'index.html' }, { label: 'Latest News', href: 'news.html' }] };
      if (has('join', 'registration', 'register', 'trial', 'apply', 'bharti', 'team me aana', 'player banna'))
        return { text: 'Abhi player registration website par nahi hai. Agar interest hai to Instagram par DM karke team se baat karo.', links: [{ label: 'Instagram DM @bsa_esports_', href: IG }] };
      if (has('tournament', 'sponsor', 'sponsorship'))
        return { text: 'Website par abhi tournament / sponsor section nahi hai. Is baare me baat karni hai to Instagram par DM karo.', links: [{ label: 'Instagram DM @bsa_esports_', href: IG }] };
      if (has('cheeta')) return { text: 'BSA Cheeta team ke Owner aur Allrounder hain. Instagram: @bsa_cheeta. Unki profile Teams page par hai.', links: [{ label: 'Teams page', href: 'players.html' }] };
      if (has('falcon')) return { text: 'BSA Falcon Sniper / Rusher hain. Instagram: @ig.bsa_falcon.', links: [{ label: 'Teams page', href: 'players.html' }] };
      if (has('rafter')) return { text: 'BSA Rafter team ke Rusher hain.', links: [{ label: 'Teams page', href: 'players.html' }] };
      if (has('secure')) return { text: 'BSA Secure team ke Leader / Assaulter hain. Instagram: @securee.01.', links: [{ label: 'Teams page', href: 'players.html' }] };
      if (has('player', 'roster', 'squad', 'kaun kaun', 'members'))
        return { text: 'Core roster: BSA Cheeta (Team Owner, Allrounder), BSA Falcon (Sniper/Rusher), BSA Rafter (Rusher) aur BSA Secure (Leader/Assaulter).', links: [{ label: 'Players dekho', href: 'players.html' }] };
      if (has('scrim', 'account check', 'account', 'fund'))
        return { text: 'Account Check page par team ke paid-scrims fund ka balance dikhta hai. Page PIN se khulta hai — PIN sirf team ke paas hai, main balance ya PIN nahi bata sakta.', links: [{ label: 'Account Check page', href: 'account-check.html' }] };
      if (has('news', 'khabar', 'latest', 'update'))
        return { text: 'Latest Free Fire esports news website ke News page par milti hai. Wahan search aur tag filter bhi hai.', links: [{ label: 'Latest News', href: 'news.html' }] };
      if (has('contact', 'sampark', 'baat', 'dm', 'instagram', 'message'))
        return { text: 'Team se baat karne ka sabse fast tareeka Instagram DM hai — @bsa_esports_.', links: [{ label: 'Instagram DM karo', href: IG }, { label: 'Contact page', href: 'contact.html' }] };
      if (has('verify', 'bsa id', 'id check', 'id card'))
        return { text: 'Kisi player ki BSA ID asli hai ya nahi, ye Verify page par ID daal kar check kar sakte ho.', links: [{ label: 'Verify BSA ID', href: 'verify.html' }] };
      if (has('partner', 'organization', 'org'))
        return { text: 'Partner team ke liye Organization page par details aur apply option hai.', links: [{ label: 'Organization page', href: 'organization.html' }] };
      if (has('team', 'boss arise', 'bsa', 'about', 'ffic', '217'))
        return { text: 'BOSS ARISE ESP ek Indian Free Fire competitive team hai. Official credential: FFIC Open Qualifiers #217. BUILD. COMPETE. DOMINATE.', links: [{ label: 'Home page', href: 'index.html' }, { label: 'About page', href: 'about.html' }] };
      if (has('hello', 'hi ', 'hey', 'namaste', 'hii'))
        return { text: 'Hello! Main BSA Assistant hu. Team, players, scrims ya news — kya jaanna hai?' };
      return { text: 'Main sirf BOSS ARISE aur is website ke baare me help kar sakta hu. Team, players, scrims ya latest news ke baare me pucho — ya neeche diye topic chuno.', links: [{ label: 'Home page', href: 'index.html' }, { label: 'Latest News', href: 'news.html' }] };
    }
    function botReply(q) {
      const typing = addMsg('…', 'bot typing');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(() => {
        typing.remove();
        const a = answer(q);
        addMsg(a.text, 'bot', a.links);
      }, reduced ? 60 : 650);
    }
    CHIPS.forEach(c => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'asst-chip'; b.textContent = c;
      b.addEventListener('click', () => { addMsg(c, 'user'); botReply(c); });
      chipsBox.appendChild(b);
    });
    panel.querySelector('.asst-form').addEventListener('submit', e => {
      e.preventDefault();
      const v = input.value.trim(); if (!v) return;
      input.value = ''; addMsg(v, 'user'); botReply(v);
    });
    function toggle(open) {
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.querySelector('.asst-dot').style.display = 'none';
      if (open) {
        if (!greeted) {
          greeted = true;
          addMsg('Namaste! Main BSA Assistant hu 🤖 Team, players, scrims ya latest news — jo puchna hai pucho, ya neeche se topic chuno.', 'bot');
        }
        input.focus();
      }
    }
    btn.addEventListener('click', () => toggle(panel.hidden));
    panel.querySelector('.asst-close').addEventListener('click', () => { toggle(false); btn.focus(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) toggle(false); });
  }

  /* ---------------- boot ---------------- */
  document.addEventListener('DOMContentLoaded', () => {
    applySiteGate();
    /* Live gate: page ON/OFF changes apply without manual refresh */
    setInterval(() => { if (!document.hidden) applySiteGate(); }, 20000);
    initLoader();
    injectLogo();
    initNav();
    initPolish();
    initParticles();
    initReveals();
    initTilt();
    initTicker();
    initTypewriter();
    initMotion();
    initHero3D();
    initPlanet();
    if (FIREBASE_READY) initFirebase();
  });
})();
