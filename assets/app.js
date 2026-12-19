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
      id: 'falcon', ign: 'BSA FALCON', verified: true, name: 'Falcon', role: 'Sniper / Rusher',
      bio: 'Falcon on fire. The squad\u2019s headshot machine — his 296-damage headshot opened and closed the team\u2019s showcase edit. Fast, fearless, and always hunting the next knock. When Falcon\u2019s scope locks in, the lobby goes quiet.',
      stats: [ { num: 296, lbl: 'Signature Headshot' }, { num: 4, lbl: 'Showcase Cuts' } ],
      skills: [ { name: 'Headshots', val: 96 }, { name: 'Speed', val: 91 }, { name: 'Aggression', val: 93 } ],
      chips: ['\u{1F3AE} IGN: BSA FALCON', '\u{1F480} 296 Headshot', '\u26A1 Scope Kills'],
      socials: [],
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
  window.BSA.newSponsorApplicationId = function () { return 'BSA-SA-' + new Date().getFullYear() + '-' + randCode(6); };

  window.BSA.ROLES = ['Primary', 'Secondary', 'Sniper', 'Rusher', 'Assaulter', 'Support', 'IGL'];
  window.BSA.APP_STATUSES = ['Pending', 'Under Review', 'Shortlisted', 'Trial Scheduled', 'Approved', 'Rejected'];
  window.BSA.PARTNER_STATUSES = ['Submitted', 'Under Review', 'Meeting Required', 'Approved', 'Rejected'];
  window.BSA.SPONSOR_STATUSES = ['Submitted', 'Under Review', 'Approved', 'Rejected'];
  window.BSA.PACKAGES = ['Title Partner', 'Jersey Partner', 'Content Partner', 'Community Partner', 'Other'];
  window.BSA.STAFF_ROLES = ['Super Admin', 'Management', 'Team Manager', 'Coach'];
  window.BSA.DEFAULT_ANNOUNCEMENTS = [
    { id: 'default-recruit', title: 'Player recruitment is open', body: 'BOSS ARISE is scouting the next generation of Free Fire players. Apply on the JOIN BSA page — trials happen through custom lobbies.', tag: 'Recruitment', createdAt: '2026-12-18T00:00:00+05:30' },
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
    for (let i = 0; i < 65; i++) ps.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 2 + .6, s: Math.random() * .5 + .15, o: Math.random() * .55 + .2, hue: Math.random() < .7 ? '229,9,20' : '255,255,255' });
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
        return;
      }
      LS.set('bsa_players', players);
    },
    async deletePlayer(id) {
      if (await initFirebase()) { await fbDb.collection('players').doc(id).delete(); return; }
      LS.set('bsa_players', LS.get('bsa_players', DEFAULT_PLAYERS).filter(p => p.id !== id));
    },
    async setPlayerActive(id, active) {
      if (await initFirebase()) { await fbDb.collection('players').doc(id).set({ active: !!active }, { merge: true }); return; }
      const list = LS.get('bsa_players', DEFAULT_PLAYERS).map(p => p.id === id ? Object.assign({}, p, { active: !!active }) : p);
      LS.set('bsa_players', list);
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
        return { open: d.open !== false, scrimsText: d.scrimsText || '', siteOpen: d.siteOpen !== false, closedMessage: d.closedMessage || 'Website is closed. Come tomorrow.' };
      }
      const s = LS.get('bsa_settings', {});
      return { open: s.recruitmentOpen !== false, scrimsText: s.scrimsText || '', siteOpen: s.siteOpen !== false, closedMessage: s.closedMessage || 'Website is closed. Come tomorrow.' };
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
      LS.set('bsa_settings', s);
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
        const data = { title: a.title, body: a.body, tag: a.tag || 'Announcement', authorEmail: (this.currentUser() || {}).email ? this.currentUser().email.toLowerCase() : '' };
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

    async listTournaments() {
      if (await this._fb()) {
        const snap = await fbDb.collection('tournaments').orderBy('createdAt', 'desc').get();
        return snap.docs.map(d => this._doc(d));
      }
      return LS.get('bsa_tournaments', []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },
    async saveTournament(t) {
      const data = { name: t.name, date: t.date || '', status: t.status || 'Upcoming', description: t.description || '', resultsText: t.resultsText || '', mvp: t.mvp || '' };
      if (await this._fb()) {
        if (t.id) { await fbDb.collection('tournaments').doc(t.id).update(Object.assign({}, data, { updatedAt: firebase.firestore.FieldValue.serverTimestamp() })); return Object.assign({}, t, data); }
        const ref = await fbDb.collection('tournaments').add(Object.assign({}, data, { createdAt: firebase.firestore.FieldValue.serverTimestamp() }));
        return Object.assign({ id: ref.id }, data);
      }
      return this._demoUpsert('bsa_tournaments', Object.assign({}, data, { id: t.id || this._newId('tour'), createdAt: t.createdAt || new Date().toISOString() }));
    },
    async deleteTournament(id) {
      if (await this._fb()) { await fbDb.collection('tournaments').doc(id).delete(); return; }
      this._demoRemove('bsa_tournaments', id);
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

    async submitSponsorApplication(app) {
      if (await this._fb()) {
        const batch = fbDb.batch();
        batch.set(fbDb.collection('sponsorApplications').doc(app.id), Object.assign({}, app, { emailLower: app.email.toLowerCase(), createdAt: firebase.firestore.FieldValue.serverTimestamp() }));
        batch.set(fbDb.collection('sponsorApplicationsByUid').doc(app.uid), { appId: app.id, emailLower: app.email.toLowerCase(), createdAt: firebase.firestore.FieldValue.serverTimestamp() });
        await batch.commit();
        return app;
      }
      const all = LS.get('bsa_sponsor_apps', []); all.push(app); LS.set('bsa_sponsor_apps', all);
      return app;
    },
    async findMySponsorApplication() {
      if (await this._fb()) {
        const u = fbAuth && fbAuth.currentUser;
        if (!u) return null;
        const m = await fbDb.collection('sponsorApplicationsByUid').doc(u.uid).get();
        if (!m.exists) return null;
        const appId = m.data() && m.data().appId;
        if (!appId) return { id: null };
        const doc = await fbDb.collection('sponsorApplications').doc(appId).get();
        return doc.exists ? this._doc(doc) : { id: appId };
      }
      const u = this.currentUser();
      return u ? (LS.get('bsa_sponsor_apps', []).find(a => a.uid === u.uid) || null) : null;
    },
    async listSponsorApplications() {
      if (await this._fb()) {
        const snap = await fbDb.collection('sponsorApplications').orderBy('createdAt', 'desc').get();
        return snap.docs.map(d => this._doc(d));
      }
      return LS.get('bsa_sponsor_apps', []).slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },
    async updateSponsorApplication(id, patch) {
      if (await this._fb()) { await fbDb.collection('sponsorApplications').doc(id).update(Object.assign({}, patch, { updatedAt: firebase.firestore.FieldValue.serverTimestamp() })); return; }
      const all = LS.get('bsa_sponsor_apps', []); const i = all.findIndex(a => a.id === id);
      if (i >= 0) { all[i] = Object.assign({}, all[i], patch, { updatedAt: new Date().toISOString() }); LS.set('bsa_sponsor_apps', all); }
    },
    async deleteSponsorApplication(id) {
      if (await this._fb()) {
        const ref = fbDb.collection('sponsorApplications').doc(id);
        const doc = await ref.get();
        const uid = doc.exists ? doc.data().uid : null;
        await ref.delete();
        if (uid) { try { await fbDb.collection('sponsorApplicationsByUid').doc(uid).delete(); } catch (e) {} }
        return;
      }
      LS.set('bsa_sponsor_apps', LS.get('bsa_sponsor_apps', []).filter(a => a.id !== id));
    },
    async listSponsors() {
      if (await this._fb()) {
        const snap = await fbDb.collection('sponsors').orderBy('createdAt', 'desc').get();
        return snap.docs.map(d => this._doc(d));
      }
      return LS.get('bsa_sponsors', []);
    },
    async createSponsor(sp) {
      if (await this._fb()) {
        const ref = await fbDb.collection('sponsors').add(Object.assign({}, sp, { createdAt: firebase.firestore.FieldValue.serverTimestamp() }));
        return Object.assign({ id: ref.id }, sp);
      }
      return this._demoUpsert('bsa_sponsors', Object.assign({}, sp, { id: this._newId('spon'), createdAt: new Date().toISOString() }));
    },
    async deleteSponsor(id) {
      if (await this._fb()) { await fbDb.collection('sponsors').doc(id).delete(); return; }
      this._demoRemove('bsa_sponsors', id);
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
        experienceYears: null, previousTeam: '', team: 'BOSS ARISE', status: 'Active',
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

  /* ---------------- site on/off gate ---------------- */
  async function applySiteGate() {
    if (/admin\.html$/i.test(location.pathname)) return;
    let s = null;
    try { s = await Store.getSettings(); } catch (e) { return; }
    if (!s || s.siteOpen !== false) return;
    const msg = String(s.closedMessage || 'Website is closed. Come tomorrow.').replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
    document.title = 'BOSS ARISE — Website Closed';
    document.body.innerHTML =
      '<div class="site-closed">' +
      '<div class="sc-brand">BSA<span class="logo-dot">.</span>ESPORTS</div>' +
      '<h1>Website is <span class="hero-red">closed</span></h1>' +
      '<p class="sc-msg">' + msg + '</p>' +
      '<p class="sc-tag">BUILD. COMPETE. DOMINATE.</p>' +
      '<div class="btns" style="justify-content:center"><a class="btn btn-sky" href="https://www.instagram.com/bsa_esports_/" target="_blank" rel="noopener">Follow @bsa_esports_</a></div>' +
      '<p class="sc-admin"><a href="admin.html">Admin login</a></p>' +
      '</div>';
  }

  /* ---------------- boot ---------------- */
  document.addEventListener('DOMContentLoaded', () => {
    applySiteGate();
    initLoader();
    injectLogo();
    initNav();
    initParticles();
    initReveals();
    initTilt();
    initTicker();
    initTypewriter();
    if (FIREBASE_READY) initFirebase();
  });
})();
