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
      id: 'prince', ign: 'PRINCE', name: 'Prince Yadav', role: 'Leader',
      bio: 'The leader of BOSS ARISE ESP. Prince built this team from daily lobbies to an official FFIC qualifier — leading the squad on and off the battlefield. His showcase reel pulled 1,283 views and the team\u2019s highest comment count.',
      stats: [ { num: 505, lbl: 'IG Followers' }, { num: 1283, lbl: 'Showcase Views' }, { num: 18, lbl: 'Top Reel Comments' } ],
      skills: [ { name: 'Leadership', val: 95 }, { name: 'Firepower', val: 88 }, { name: 'Team Building', val: 92 } ],
      chips: ['\u{1F4CD} Varanasi', '\u{1F451} Team Owner'],
      socials: [ { label: '@prince_krishnvanshi_up65', url: 'https://www.instagram.com/prince_krishnvanshi_up65/' } ],
      achievements: ['Team Leader — BOSS ARISE ESP', 'FFIC OPEN QLY #217 (team credential)']
    },
    {
      id: 'cheeta', ign: 'BSA CHEETA', name: 'Cheeta', role: 'Allrounder · Team Owner',
      bio: 'Cheeta for a reason. The team owner and allrounder — sniper clutch specialist and in-game leader whose collab reels bring in 76% non-follower reach. 97 posts deep and still grinding toward 1K followers, one headshot at a time.',
      stats: [ { num: 256, lbl: 'IG Followers' }, { num: 97, lbl: 'Posts' }, { num: 1867, lbl: 'Best Reel Views' } ],
      skills: [ { name: 'Sniping', val: 94 }, { name: 'Clutch Play', val: 90 }, { name: 'Game Sense (IGL)', val: 89 } ],
      chips: ['\u{1F3AF} Road to 1K', '\u{1F480} Cheeta for a reason'],
      socials: [
        { label: '@bsa_cheeta', url: 'https://www.instagram.com/bsa_cheeta/' },
        { label: 'YouTube @bsacheeta', url: 'https://www.youtube.com/@bsacheeta' }
      ],
      achievements: ['Team Owner — BOSS ARISE ESP', 'FFIC OPEN QLY #217 (team credential)', 'Best collab reel: 1,867 views / 120 likes']
    },
    {
      id: 'falcon', ign: 'FALCON', name: 'Falcon', role: 'Headshot Specialist',
      bio: 'Falcon on fire. The squad\u2019s headshot machine — his 296-damage headshot opened and closed the team\u2019s showcase edit. Fast, fearless, and always hunting the next knock. When Falcon\u2019s scope locks in, the lobby goes quiet.',
      stats: [ { num: 296, lbl: 'Signature Headshot' }, { num: 4, lbl: 'Showcase Cuts' } ],
      skills: [ { name: 'Headshots', val: 96 }, { name: 'Speed', val: 91 }, { name: 'Aggression', val: 93 } ],
      chips: ['\u{1F3AE} IGN: BSA FALCON', '\u{1F480} 296 Headshot', '\u26A1 Scope Kills'],
      socials: [],
      achievements: ['FFIC OPEN QLY #217 (team credential)', 'Signature 296-damage headshot']
    },
    {
      id: 'bsa-secure', ign: 'BSA SECURE', name: 'Ujjwal Kumar', role: 'Secondary',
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
    const l = document.createElement('div');
    l.id = 'loader';
    l.innerHTML = '<img data-logo alt="BOSS ARISE ESP logo"><div class="load-txt">BOSS ARISE ESP</div><div class="bar-wrap"><div class="bar-fill"></div></div>';
    document.body.appendChild(l);
    injectLogo();
    window.addEventListener('load', () => setTimeout(() => l.classList.add('done'), 500));
    setTimeout(() => l.classList.add('done'), 2600); // safety
  }

  /* ---------------- nav ---------------- */
  function initNav() {
    const burger = $('#burger'), links = $('#navLinks');
    if (burger && links) burger.addEventListener('click', () => links.classList.toggle('open'));
    const page = location.pathname.split('/').pop() || 'index.html';
    $$('.nav-links a').forEach(a => {
      const href = (a.getAttribute('href') || '').split('#')[0];
      if (href === page) a.classList.add('active');
    });
  }

  /* ---------------- particles ---------------- */
  function initParticles() {
    const c = document.createElement('canvas');
    c.id = 'particles';
    document.body.prepend(c);
    const x = c.getContext('2d');
    let W, H;
    const rs = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
    rs(); addEventListener('resize', rs);
    const ps = [];
    for (let i = 0; i < 65; i++) ps.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 2 + .6, s: Math.random() * .5 + .15, o: Math.random() * .55 + .2, hue: Math.random() < .7 ? '56,189,248' : '167,139,250' });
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
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        $$('.count', e.target).forEach(animateCount);
        $$('.bar i', e.target).forEach(b => { b.style.width = b.dataset.w + '%'; });
        io.unobserve(e.target);
      });
    }, { threshold: .15 });
    $$('.reveal').forEach(el => io.observe(el));
  }
  window.BSA.initReveals = initReveals;

  function initTilt() {
    if (matchMedia('(hover: none)').matches) return;
    $$('.card.tilt').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - .5) * -7;
        const ry = ((e.clientX - r.left) / r.width - .5) * 7;
        card.style.transform = 'perspective(700px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-3px)';
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------------- ticker + typewriter ---------------- */
  function initTicker() {
    const t = $('#ticker');
    if (t) t.innerHTML += t.innerHTML;
  }
  function initTypewriter() {
    const tl = $('#typeLine');
    if (!tl) return;
    const lines = ['PLAY FOR INDIA \u{1F1EE}\u{1F1F3}', 'GRIND. FIGHT. ARISE. \u{1F4AA}', 'CHEETA FOR A REASON \u{1F480}', 'FALCON ON FIRE \u{1F985}', 'BOOYAH IS A HABIT \u{1F525}'];
    let li = 0, ci = 0, del = false;
    (function type() {
      const s = lines[li];
      tl.textContent = s.slice(0, ci);
      if (!del) { ci++; if (ci > s.length) { del = true; setTimeout(type, 1600); return; } }
      else { ci--; if (ci === 0) { del = false; li = (li + 1) % lines.length; } }
      setTimeout(type, del ? 30 : 62);
    })();
  }

  /* ---------------- music player (WebAudio ambient) ---------------- */
  function initMusic() {
    const wrap = document.createElement('div');
    wrap.id = 'musicPlayer';
    wrap.innerHTML =
      '<button class="mp-btn" id="mpToggle" aria-label="Play or pause music">\u25B6</button>' +
      '<div class="mp-info"><div class="mp-title">BSA Ambient Loop</div><div class="mp-sub">Generated live \u00B7 no audio files</div></div>' +
      '<div class="eq"><i></i><i></i><i></i><i></i></div>' +
      '<input type="range" id="mpVol" min="0" max="100" value="40" aria-label="Volume">';
    document.body.appendChild(wrap);

    let ctx = null, master = null, nodes = [], playing = false, chordTimer = null;
    const CHORDS = [ [110, 164.8, 220, 261.6], [87.3, 130.8, 174.6, 220], [98, 146.8, 196, 246.9], [82.4, 123.5, 164.8, 207.7] ]; // Am F G E pads
    let ci = 0;

    function buildGraph() {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = ($('#mpVol').value / 100) * 0.5;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 900; filter.Q.value = .6;
      const lfo = ctx.createOscillator(); lfo.frequency.value = .07;
      const lfoGain = ctx.createGain(); lfoGain.gain.value = 350;
      lfo.connect(lfoGain); lfoGain.connect(filter.frequency); lfo.start();
      filter.connect(master); master.connect(ctx.destination);
      return filter;
    }
    function playChord(filter) {
      nodes.forEach(n => { try { n.stop(ctx.currentTime + 2.5); } catch (e) {} });
      nodes = [];
      CHORDS[ci % CHORDS.length].forEach(f => {
        const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
        const g = ctx.createGain(); g.gain.value = 0;
        g.gain.linearRampToValueAtTime(.16, ctx.currentTime + 1.6);
        o.connect(g); g.connect(filter); o.start();
        nodes.push(o);
      });
      // soft sparkle note
      const s = ctx.createOscillator(); s.type = 'triangle';
      s.frequency.value = CHORDS[ci % CHORDS.length][3] * 2;
      const sg = ctx.createGain(); sg.gain.value = 0;
      sg.gain.linearRampToValueAtTime(.05, ctx.currentTime + .4);
      sg.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + 3);
      s.connect(sg); sg.connect(filter); s.start(); s.stop(ctx.currentTime + 3.2);
      ci++;
    }
    let filterNode = null;
    $('#mpToggle').addEventListener('click', async () => {
      if (!ctx) { filterNode = buildGraph(); }
      if (ctx.state === 'suspended') await ctx.resume();
      playing = !playing;
      const btn = $('#mpToggle');
      if (playing) {
        playChord(filterNode);
        chordTimer = setInterval(() => playChord(filterNode), 5200);
        btn.textContent = '\u275A\u275A'; wrap.classList.add('playing');
      } else {
        clearInterval(chordTimer);
        nodes.forEach(n => { try { n.stop(); } catch (e) {} }); nodes = [];
        btn.textContent = '\u25B6'; wrap.classList.remove('playing');
      }
    });
    $('#mpVol').addEventListener('input', e => { if (master) master.gain.value = (e.target.value / 100) * 0.5; });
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
    currentUser() {
      if (FIREBASE_READY && fbAuth && fbAuth.currentUser) {
        const u = fbAuth.currentUser;
        return { uid: u.uid, email: u.email, name: u.displayName || '' };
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
      return null;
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
        await fbDb.collection('settings').doc('recruitment').set({ open: !!open, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
        return;
      }
      const s = LS.get('bsa_settings', {}); s.recruitmentOpen = !!open; LS.set('bsa_settings', s);
    },

    /* ----- players ----- */
    async listPlayers() {
      const order = ['cheeta', 'prince', 'falcon', 'bsa-secure', 'secure'];
      const sortPlayers = list => list.slice().sort((a, b) => {
        const ia = order.indexOf(a.id), ib = order.indexOf(b.id);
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
        return;
      }
      LS.set('bsa_players', players);
    },
    async deletePlayer(id) {
      if (await initFirebase()) { await fbDb.collection('players').doc(id).delete(); return; }
      LS.set('bsa_players', LS.get('bsa_players', DEFAULT_PLAYERS).filter(p => p.id !== id));
    },

    /* ----- contact messages ----- */
    async submitMessage(msg) {
      if (await initFirebase()) {
        await fbDb.collection('messages').add(Object.assign({}, msg, { createdAt: firebase.firestore.FieldValue.serverTimestamp() }));
        return;
      }
      const all = LS.get('bsa_messages', []); all.push(msg); LS.set('bsa_messages', all);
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

  /* ---------------- boot ---------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    injectLogo();
    initNav();
    initParticles();
    initReveals();
    initTilt();
    initTicker();
    initTypewriter();
    initMusic();
    if (FIREBASE_READY) initFirebase();
  });
})();
