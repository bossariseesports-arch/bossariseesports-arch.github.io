/* BSA Jersey — realistic 3D model (Three.js)
   Body-form torso + angled sleeves, fabric bump, auto-rotate + drag. */
(function () {
  var canvas = document.getElementById('jersey3d');
  if (!canvas || typeof THREE === 'undefined') return;

  var TW = 2048, TH = 1024; // combined texture: front half u 0..0.5, back half 0.5..1

  function fabricBase(ctx, x0, w) {
    var g = ctx.createLinearGradient(x0, 0, x0 + w, 0);
    g.addColorStop(0, '#15151a'); g.addColorStop(0.25, '#0b0b0e');
    g.addColorStop(0.5, '#101014'); g.addColorStop(0.75, '#0b0b0e');
    g.addColorStop(1, '#15151a');
    ctx.fillStyle = g; ctx.fillRect(x0, 0, w, TH);
  }

  function claw(ctx, x, y, len, wdt, ang) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    var g = ctx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.22, 'rgba(255,255,255,0.96)');
    g.addColorStop(1, 'rgba(255,255,255,0.88)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -wdt * 0.72, len, -wdt * 0.1);
    ctx.quadraticCurveTo(len * 0.5, wdt * 0.45, 0, wdt * 0.38);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.45;
    for (var i = 0; i < 8; i++)
      ctx.fillRect(len * (0.12 + Math.random() * 0.65), (Math.random() - 0.5) * wdt * 0.85, len * 0.2, 1.7);
    ctx.restore(); ctx.globalAlpha = 1;
  }

  function meshPanel(ctx, x) {
    var sg = ctx.createLinearGradient(x, 0, x + 90, 0);
    sg.addColorStop(0, '#c4c4cb'); sg.addColorStop(1, '#eeeef0');
    ctx.fillStyle = sg;
    ctx.fillRect(x, 300, 90, TH - 300);
    ctx.fillStyle = 'rgba(20,20,24,0.3)';
    for (var y = 314; y < TH - 8; y += 12)
      for (var xx = x + 9; xx < x + 84; xx += 12) {
        ctx.beginPath(); ctx.arc(xx, y, 1.6, 0, 7); ctx.fill();
      }
  }

  function bodyTexture() {
    var c = document.createElement('canvas'); c.width = TW; c.height = TH;
    var ctx = c.getContext('2d');
    fabricBase(ctx, 0, TW);
    // pinstripes + noise
    ctx.globalAlpha = 0.045; ctx.fillStyle = '#fff';
    for (var x = 6; x < TW; x += 13) ctx.fillRect(x, 0, 1, TH);
    ctx.globalAlpha = 1;
    for (var i = 0; i < 9000; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.022)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(Math.random() * TW, Math.random() * TH, 1.7, 1.7);
    }
    var white = '#f5f5f7';
    /* ---- FRONT (x 0..1024, centre 512) ---- */
    meshPanel(ctx, 8); meshPanel(ctx, 926);
    // V collar band following the neckline dip
    ctx.strokeStyle = white; ctx.lineWidth = 26; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(392, 44); ctx.lineTo(512, 152); ctx.lineTo(632, 44); ctx.stroke();
    ctx.strokeStyle = '#0b0b0d'; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(404, 40); ctx.lineTo(512, 134); ctx.lineTo(620, 40); ctx.stroke();
    ctx.save(); ctx.translate(512, 164); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = white; ctx.fillRect(-11, -11, 22, 22); ctx.restore();
    // chest wordmark (viewer left)
    ctx.fillStyle = white; ctx.textAlign = 'left';
    ctx.font = '900 92px Anton, "Arial Black", sans-serif';
    ctx.fillText('BOSS', 252, 436);
    ctx.font = '900 40px Anton, "Arial Black", sans-serif';
    ctx.fillText('A R I S E', 256, 486);
    // upper claw slashes (viewer right)
    claw(ctx, 556, 442, 252, 26, -0.6);
    claw(ctx, 570, 486, 268, 30, -0.6);
    claw(ctx, 584, 532, 252, 26, -0.6);
    // big lower slashes
    claw(ctx, 238, 1006, 560, 38, -0.92);
    claw(ctx, 282, 1018, 560, 44, -0.92);
    claw(ctx, 328, 1028, 540, 38, -0.92);
    // ARISE shield patch (bottom right)
    ctx.save(); ctx.translate(742, 838);
    ctx.strokeStyle = white; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-66, -48); ctx.lineTo(66, -48); ctx.lineTo(66, 26);
    ctx.lineTo(0, 52); ctx.lineTo(-66, 26); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = white; ctx.textAlign = 'center';
    ctx.font = '900 31px Anton, "Arial Black", sans-serif';
    ctx.fillText('ARISE', 0, -12);
    ctx.font = '700 13px Inter, sans-serif';
    ctx.fillText('PLAY. FIGHT. RISE.', 0, 10);
    ctx.restore();
    /* ---- BACK (x 1024..2048, centre 1536) ---- */
    meshPanel(ctx, 1032); meshPanel(ctx, 1950);
    // back collar band
    ctx.fillStyle = white; ctx.fillRect(1336, 0, 400, 24);
    ctx.fillStyle = '#0b0b0d'; ctx.fillRect(1336, 24, 400, 6);
    ctx.fillStyle = white; ctx.textAlign = 'center';
    ctx.font = '700 33px Inter, sans-serif';
    ctx.fillText('P L A Y .   F I G H T .   R I S E .', 1536, 232);
    ctx.font = '900 138px Anton, "Arial Black", sans-serif';
    ctx.fillText('CHEETA', 1536, 354);
    ctx.font = '900 370px Anton, "Arial Black", sans-serif';
    ctx.fillText('01', 1536, 702);
    claw(ctx, 1452, 726, 175, 9, -0.04);
    claw(ctx, 1306, 1024, 470, 36, -0.92);
    claw(ctx, 1350, 1034, 470, 42, -0.92);
    claw(ctx, 1396, 1042, 450, 36, -0.92);
    ctx.fillStyle = 'rgba(8,8,10,0.72)';
    ctx.fillRect(1240, TH - 76, 592, 60);
    ctx.fillStyle = white;
    ctx.font = '900 29px Anton, "Arial Black", sans-serif';
    ctx.fillText('ZEBRONICS', 1352, TH - 38);
    ctx.font = '700 33px Inter, sans-serif';
    ctx.fillText('boAt', 1572, TH - 38);
    ctx.font = '900 29px Anton, "Arial Black", sans-serif';
    ctx.fillText('AMD', 1744, TH - 38);
    // hem stitching
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(0, TH - 14, TW, 2);
    var t = new THREE.CanvasTexture(c);
    t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    return t;
  }

  function bumpTexture() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 512;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 26000; i++) {
      var v = 110 + Math.random() * 40;
      ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 1.6, 1.6);
    }
    ctx.globalAlpha = 0.25; ctx.fillStyle = '#9a9a9a';
    for (var x = 0; x < 512; x += 5) ctx.fillRect(x, 0, 1, 512);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3);
    return t;
  }

  function sleeveTexture(text, font) {
    var c = document.createElement('canvas'); c.width = 512; c.height = 512;
    var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 512, 0);
    g.addColorStop(0, '#131318'); g.addColorStop(0.5, '#0c0c0f'); g.addColorStop(1, '#131318');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 3000; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 1.6, 1.6);
    }
    // cuff band near the open end (v low -> canvas bottom)
    ctx.fillStyle = '#f4f4f6'; ctx.fillRect(0, 452, 512, 26);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(0, 478, 512, 4);
    // sponsor text centred on the outer face (u 0.5)
    ctx.fillStyle = '#f5f5f7'; ctx.textAlign = 'center';
    ctx.font = font;
    ctx.fillText(text, 256, 372);
    var t = new THREE.CanvasTexture(c);
    t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function labelTexture() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 160;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#0c0c0f'; ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#f5f5f7'; ctx.fillRect(0, 0, 256, 20);
    ctx.fillStyle = '#0b0b0d'; ctx.fillRect(0, 20, 256, 5);
    ctx.fillStyle = '#f5f5f7'; ctx.textAlign = 'center';
    ctx.font = '900 30px Anton, "Arial Black", sans-serif';
    ctx.fillText('BOSS', 128, 80);
    ctx.font = '900 16px Anton, "Arial Black", sans-serif';
    ctx.fillText('A R I S E', 128, 106);
    ctx.font = '400 14px Inter, sans-serif';
    ctx.fillText('L', 128, 130);
    var t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  /* Torso: stacked superellipse rings; top edge dips at the front (V neck). */
  function torsoGeometry() {
    var SEG = 72;
    var profile = [ // [y, halfWidth, halfDepth]
      [-1.75, 1.03, 0.335], [-1.45, 1.0, 0.33], [-1.0, 0.97, 0.335],
      [-0.4, 0.955, 0.345], [0.2, 0.985, 0.365], [0.7, 1.015, 0.38],
      [1.1, 1.02, 0.375], [1.38, 0.98, 0.355], [1.56, 0.88, 0.325]
    ];
    function yTop(th) { // th: 0 = front centre, PI = back centre
      var a = Math.abs(Math.atan2(Math.sin(th), Math.cos(th)));
      var front = 1.2 + 0.44 * Math.min(1, a / 0.62);      // V dip rising to shoulders
      var back = 1.58 + 0.06 * Math.min(1, Math.abs(Math.PI - a) / 0.8);
      var t = Math.min(1, Math.max(0, (a - 1.1) / 0.9));
      return front * (1 - t) + back * t;
    }
    var levels = [];
    profile.forEach(function (p) {
      var topF = p[0] >= 1.56 ? 0.6 : (p[0] >= 1.38 ? 0.25 : 0);
      levels.push({ y: p[0], a: p[1], b: p[2] + 0.02, top: topF });
    });
    levels.push({ y: 1.62, a: 0.8, b: 0.32, top: 0.85 });
    levels.push({ y: 1.66, a: 0.72, b: 0.3, top: 1 });
    var pos = [], uv = [], idx = [];
    levels.forEach(function (lv, li) {
      for (var i = 0; i <= SEG; i++) {
        var th = (i / SEG) * Math.PI * 2;
        var cs = Math.cos(th), sn = Math.sin(th);
        var e = 0.78;
        var x = lv.a * Math.sign(sn) * Math.pow(Math.abs(sn), e);
        var z = lv.b * Math.sign(cs) * Math.pow(Math.abs(cs), e);
        var y = lv.y + (yTop(th) - 1.66) * lv.top;
        // gentle fabric folds
        var fold = 0.008 * Math.sin(th * 9 + y * 2.2) + 0.006 * Math.sin(th * 17 - y * 4);
        var hem = Math.max(0, (-1.1 - y)) * 0.02 * Math.sin(th * 7);
        var r = 1 + fold + hem;
        pos.push(x * r, y, z * r);
        uv.push(0.25 + th / (Math.PI * 2), li / (levels.length - 1));
      }
    });
    for (var l = 0; l < levels.length - 1; l++)
      for (var i2 = 0; i2 < SEG; i2++) {
        var a0 = l * (SEG + 1) + i2, b0 = a0 + SEG + 1;
        idx.push(a0, a0 + 1, b0, a0 + 1, b0 + 1, b0); // outward-facing winding
      }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  function topEdgePoints(frontArc) {
    var pts = [];
    var from = frontArc ? -1.15 : Math.PI - 1.15;
    var to = frontArc ? 1.15 : Math.PI + 1.15;
    for (var i = 0; i <= 24; i++) {
      var th = from + (to - from) * (i / 24);
      var a = Math.abs(Math.atan2(Math.sin(th), Math.cos(th)));
      var front = 1.2 + 0.44 * Math.min(1, a / 0.62);
      var back = 1.58 + 0.06 * Math.min(1, Math.abs(Math.PI - a) / 0.8);
      var t = Math.min(1, Math.max(0, (a - 1.1) / 0.9));
      var y = front * (1 - t) + back * t;
      var e = 0.78;
      var x = 0.72 * Math.sign(Math.sin(th)) * Math.pow(Math.abs(Math.sin(th)), e);
      var z = 0.28 * Math.sign(Math.cos(th)) * Math.pow(Math.abs(Math.cos(th)), e);
      pts.push(new THREE.Vector3(x * 1.01, y + 0.005, z * 1.01));
    }
    return pts;
  }

  function init() {
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(33, 1, 0.1, 50);
    camera.position.set(0, 0.2, 7.1);

    scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x1a1a20, 0.75));
    var key = new THREE.DirectionalLight(0xffffff, 1.7);
    key.position.set(3.2, 4.5, 4.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);
    var fill = new THREE.DirectionalLight(0xbfd0ff, 0.45);
    fill.position.set(-4, 1, 3); scene.add(fill);
    var rim = new THREE.PointLight(0xe50914, 13, 22);
    rim.position.set(-3.4, 2.4, -3.4); scene.add(rim);
    var rim2 = new THREE.PointLight(0xffffff, 6, 22);
    rim2.position.set(3.6, -1.2, -3.2); scene.add(rim2);

    var group = new THREE.Group();
    scene.add(group);

    var bump = bumpTexture();
    var bodyMat = new THREE.MeshPhysicalMaterial({
      map: bodyTexture(), bumpMap: bump, bumpScale: 0.5,
      roughness: 0.8, metalness: 0.0,
      sheen: 0.55, sheenRoughness: 0.65, sheenColor: new THREE.Color(0x9db4dd)
    });
    var torso = new THREE.Mesh(torsoGeometry(), bodyMat);
    torso.castShadow = true;
    group.add(torso);

    // dark inner neck + label (seen through the V)
    var inner = new THREE.Mesh(
      new THREE.CircleGeometry(0.62, 32),
      new THREE.MeshStandardMaterial({ color: 0x070708, roughness: 1 })
    );
    inner.rotation.x = -Math.PI / 2;
    inner.scale.set(1.15, 0.62, 1);
    inner.position.y = 1.34;
    group.add(inner);
    var label = new THREE.Mesh(
      new THREE.PlaneGeometry(0.34, 0.21),
      new THREE.MeshStandardMaterial({ map: labelTexture(), roughness: 0.9 })
    );
    label.position.set(0, 1.44, -0.16);
    label.rotation.x = 0.35;
    group.add(label);

    // collar trim tubes along the neckline
    var trimMat = new THREE.MeshStandardMaterial({ color: 0xf2f2f4, roughness: 0.55 });
    [true, false].forEach(function (frontArc) {
      var curve = new THREE.CatmullRomCurve3(topEdgePoints(frontArc), false, 'centripetal');
      var tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.018, 8), trimMat);
      tube.position.y = -0.012;
      group.add(tube);
    });

    // sleeves: tapered tubes angled down from the shoulders
    function sleeve(side, tex) { // side: -1 viewer-left (Zebronics), +1 viewer-right (boAt)
      tex.wrapS = THREE.RepeatWrapping;
      tex.offset.x = side > 0 ? 0.24 : 0.56; // sponsor text on the front-outer face
      var geo = new THREE.CylinderGeometry(0.2, 0.265, 0.88, 28, 5, true);
      var m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({
        map: tex, bumpMap: bump, bumpScale: 0.4, roughness: 0.8,
        sheen: 0.5, sheenRoughness: 0.65, sheenColor: new THREE.Color(0x9db4dd),
        side: THREE.DoubleSide
      }));
      m.castShadow = true;
      var dir = new THREE.Vector3(side * 0.6, -0.8, 0.04).normalize();
      var shoulder = new THREE.Vector3(side * 0.84, 1.38, 0);
      m.position.copy(shoulder).addScaledVector(dir, 0.34);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().negate());
      return m;
    }
    group.add(sleeve(-1, sleeveTexture('ZEBRONICS', '900 38px Anton, "Arial Black", sans-serif')));
    group.add(sleeve(1, sleeveTexture('boAt', '700 58px Inter, sans-serif')));

    // shoulder caps to blend sleeves into the torso
    [-1, 1].forEach(function (side) {
      var cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.25, 24, 16),
        new THREE.MeshPhysicalMaterial({ color: 0x0d0d10, roughness: 0.82, bumpMap: bump, bumpScale: 0.4, sheen: 0.5, sheenRoughness: 0.65, sheenColor: new THREE.Color(0x9db4dd) })
      );
      cap.position.set(side * 0.82, 1.38, 0);
      cap.scale.set(1.1, 0.85, 1.0);
      group.add(cap);
    });

    // ground shadow catcher
    var ground = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 9),
      new THREE.ShadowMaterial({ opacity: 0.35 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -2.05;
    ground.receiveShadow = true;
    scene.add(ground);

    group.position.y = 0.1;

    // interaction: circular auto-rotation + drag
    var rotY = 0.55, targetY = 0.55, dragging = false, lastX = 0, idle = 0;
    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', function (e) {
      dragging = true; lastX = e.clientX; idle = 0;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      targetY += (e.clientX - lastX) * 0.012;
      lastX = e.clientX; idle = 0;
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      canvas.addEventListener(ev, function () { dragging = false; });
    });
    document.querySelectorAll('[data-jview]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var base = Math.round(targetY / (Math.PI * 2)) * Math.PI * 2;
        targetY = base + (btn.getAttribute('data-jview') === 'back' ? Math.PI : 0);
        idle = 0;
      });
    });

    var visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(canvas);
    }
    function resize() {
      var w = canvas.clientWidth || 600, h = canvas.clientHeight || 480;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    var clock = new THREE.Clock();
    (function loop() {
      requestAnimationFrame(loop);
      if (!visible) return;
      var dt = Math.min(clock.getDelta(), 0.05);
      var t = clock.elapsedTime;
      idle += dt;
      if (!dragging && idle > 2.2) targetY += dt * 0.75; // circular motion
      rotY += (targetY - rotY) * Math.min(1, dt * 7);
      group.rotation.y = rotY;
      group.position.y = 0.1 + Math.sin(t * 1.35) * 0.045;
      group.rotation.x = Math.sin(t * 0.85) * 0.025;
      renderer.render(scene, camera);
    })();
  }

  if (document.fonts && document.fonts.load) {
    Promise.all([
      document.fonts.load('100px Anton'),
      document.fonts.load('700 30px Inter')
    ]).then(init).catch(init);
  } else {
    init();
  }
})();
