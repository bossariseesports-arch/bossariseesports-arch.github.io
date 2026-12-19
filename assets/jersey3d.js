/* BSA Jersey — interactive 3D model (Three.js) */
(function () {
  var canvas = document.getElementById('jersey3d');
  if (!canvas || typeof THREE === 'undefined') return;

  var W = 1024, H = 1088; // texture canvas

  function makeCanvas() {
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    return c;
  }

  function baseFabric(ctx) {
    var g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, '#17171b');
    g.addColorStop(0.18, '#0c0c0f');
    g.addColorStop(0.5, '#101014');
    g.addColorStop(0.82, '#0c0c0f');
    g.addColorStop(1, '#17171b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // subtle pinstripes
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = '#ffffff';
    for (var x = 8; x < W; x += 14) ctx.fillRect(x, 0, 1, H);
    ctx.globalAlpha = 1;
    // fabric noise
    for (var i = 0; i < 5200; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(Math.random() * W, Math.random() * H, 1.6, 1.6);
    }
    // soft centre light
    var rg = ctx.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H * 0.42, 620);
    rg.addColorStop(0, 'rgba(255,255,255,0.07)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
    // white mesh side panels (torso edges: u 0.186..0.814)
    [196, W - 236].forEach(function (sx) {
      var sg = ctx.createLinearGradient(sx, 0, sx + 40, 0);
      sg.addColorStop(0, '#c9c9cf'); sg.addColorStop(1, '#ececef');
      ctx.fillStyle = sg;
      ctx.fillRect(sx, 470, 40, H - 470);
      ctx.fillStyle = 'rgba(20,20,24,0.32)';
      for (var y = 482; y < H - 8; y += 13)
        for (var xx = sx + 7; xx < sx + 36; xx += 13) {
          ctx.beginPath(); ctx.arc(xx, y, 1.6, 0, 7); ctx.fill();
        }
    });
    // hem band
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(0, H - 26, W, 3);
  }

  function claw(ctx, x, y, len, wdt, ang) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    var g = ctx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.95)');
    g.addColorStop(1, 'rgba(255,255,255,0.85)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -wdt * 0.7, len, -wdt * 0.12);
    ctx.quadraticCurveTo(len * 0.5, wdt * 0.45, 0, wdt * 0.35);
    ctx.closePath(); ctx.fill();
    // brush streaks
    ctx.globalAlpha = 0.5;
    for (var i = 0; i < 7; i++) {
      ctx.fillRect(len * (0.15 + Math.random() * 0.6), (Math.random() - 0.5) * wdt * 0.8, len * 0.22, 1.6);
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }

  function cuff(ctx, x, y, ang) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = '#f4f4f6';
    ctx.fillRect(-95, -14, 190, 26);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(-95, 8, 190, 3);
    ctx.restore();
  }

  function frontTexture() {
    var c = makeCanvas(), ctx = c.getContext('2d');
    baseFabric(ctx);
    var white = '#f5f5f7';
    // V-neck collar (white band)
    ctx.strokeStyle = white; ctx.lineWidth = 30; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(W * 0.355, 6); ctx.lineTo(W * 0.5, 148); ctx.lineTo(W * 0.645, 6);
    ctx.stroke();
    ctx.strokeStyle = '#0b0b0d'; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(W * 0.372, 2); ctx.lineTo(W * 0.5, 126); ctx.lineTo(W * 0.628, 2);
    ctx.stroke();
    // collar diamond
    ctx.save(); ctx.translate(W * 0.5, 158); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = white; ctx.fillRect(-13, -13, 26, 26); ctx.restore();
    // chest wordmark (viewer left, inside torso u>=0.186)
    ctx.textAlign = 'left';
    ctx.fillStyle = white;
    ctx.font = '900 100px Anton, "Arial Black", sans-serif';
    ctx.fillText('BOSS', W * 0.255, H * 0.435);
    ctx.font = '900 44px Anton, "Arial Black", sans-serif';
    ctx.fillText('A R I S E', W * 0.26, H * 0.435 + 54);
    // claw slashes (viewer right chest)
    claw(ctx, W * 0.575, H * 0.205, 300, 30, -0.62);
    claw(ctx, W * 0.59, H * 0.255, 315, 34, -0.62);
    claw(ctx, W * 0.605, H * 0.31, 300, 30, -0.62);
    // big lower slashes sweeping bottom-left to mid-right (as in the design)
    claw(ctx, W * 0.255, H * 0.985, 560, 40, -0.95);
    claw(ctx, W * 0.30, H * 1.0, 560, 46, -0.95);
    claw(ctx, W * 0.35, H * 1.01, 540, 40, -0.95);
    ctx.save();
    ctx.translate(W * 0.682, H * 0.845);
    ctx.strokeStyle = white; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-72, -52); ctx.lineTo(72, -52); ctx.lineTo(72, 30);
    ctx.lineTo(0, 58); ctx.lineTo(-72, 30); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = white; ctx.textAlign = 'center';
    ctx.font = '400 34px Anton, sans-serif';
    ctx.fillText('ARISE', 0, -14);
    ctx.font = '700 15px Inter, sans-serif';
    ctx.fillText('PLAY. FIGHT. RISE.', 0, 12);
    ctx.restore();
    // sleeve cuffs + sponsors
    cuff(ctx, 102, 302, 0.55);
    cuff(ctx, W - 102, 302, -0.55);
    ctx.fillStyle = white; ctx.textAlign = 'center';
    ctx.save(); ctx.translate(120, 268); ctx.rotate(0.5);
    ctx.font = '400 30px Anton, sans-serif';
    ctx.fillText('ZEBRONICS', 0, 0); ctx.restore();
    ctx.save(); ctx.translate(W - 120, 268); ctx.rotate(-0.5);
    ctx.font = '700 40px Inter, sans-serif';
    ctx.fillText('boAt', 0, 0); ctx.restore();
    var t = new THREE.CanvasTexture(c);
    t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function backTexture() {
    var c = makeCanvas(), ctx = c.getContext('2d');
    baseFabric(ctx);
    var white = '#f5f5f7';
    // back collar band
    ctx.fillStyle = white;
    ctx.fillRect(W * 0.30, 0, W * 0.40, 26);
    ctx.fillStyle = '#0b0b0d';
    ctx.fillRect(W * 0.30, 26, W * 0.40, 6);
    ctx.fillStyle = white; ctx.textAlign = 'center';
    ctx.font = '700 30px Inter, sans-serif';
    ctx.fillText('P L A Y .   F I G H T .   R I S E .', W * 0.5, 158);
    ctx.font = '900 148px Anton, "Arial Black", sans-serif';
    ctx.fillText('CHEETA', W * 0.5, 320);
    ctx.font = '900 400px Anton, "Arial Black", sans-serif';
    ctx.fillText('01', W * 0.5, 720);
    // big lower slashes (as in the design)
    claw(ctx, W * 0.30, H * 1.015, 420, 36, -0.95);
    claw(ctx, W * 0.345, H * 1.025, 420, 42, -0.95);
    claw(ctx, W * 0.39, H * 1.03, 400, 36, -0.95);
    // thin slash underline under the number
    claw(ctx, W * 0.42, 742, 170, 10, -0.04);
    // sponsor row at the hem (dark hem band behind it)
    ctx.fillStyle = 'rgba(8,8,10,0.72)';
    ctx.fillRect(W * 0.20, H - 78, W * 0.60, 62);
    ctx.fillStyle = white;
    ctx.font = '900 30px Anton, "Arial Black", sans-serif';
    ctx.fillText('ZEBRONICS', W * 0.33, H - 42);
    ctx.font = '700 34px Inter, sans-serif';
    ctx.fillText('boAt', W * 0.55, H - 42);
    ctx.font = '900 30px Anton, "Arial Black", sans-serif';
    ctx.fillText('AMD', W * 0.72, H - 42);
    cuff(ctx, 102, 302, 0.55);
    cuff(ctx, W - 102, 302, -0.55);
    var t = new THREE.CanvasTexture(c);
    t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function jerseyShape() {
    var s = new THREE.Shape();
    s.moveTo(-1.05, -1.7);
    s.quadraticCurveTo(-1.08, -0.6, -1.03, 0.5);          // left side
    s.quadraticCurveTo(-1.3, 0.72, -1.56, 0.92);          // to sleeve underside
    s.lineTo(-1.64, 1.32);                                // sleeve outer
    s.quadraticCurveTo(-1.3, 1.52, -0.95, 1.62);          // shoulder
    s.quadraticCurveTo(-0.62, 1.68, -0.42, 1.7);          // to neck
    s.lineTo(0, 1.26);                                    // V dip
    s.lineTo(0.42, 1.7);
    s.quadraticCurveTo(0.62, 1.68, 0.95, 1.62);
    s.quadraticCurveTo(1.3, 1.52, 1.64, 1.32);
    s.lineTo(1.56, 0.92);
    s.quadraticCurveTo(1.3, 0.72, 1.03, 0.5);
    s.quadraticCurveTo(1.08, -0.6, 1.05, -1.7);
    s.quadraticCurveTo(0, -1.8, -1.05, -1.7);              // hem
    return s;
  }

  function remapUV(geo) {
    geo.computeBoundingBox();
    var bb = geo.boundingBox, sx = bb.max.x - bb.min.x, sy = bb.max.y - bb.min.y;
    var uv = geo.attributes.uv, pos = geo.attributes.position;
    for (var i = 0; i < uv.count; i++) {
      uv.setXY(i, (pos.getX(i) - bb.min.x) / sx, (pos.getY(i) - bb.min.y) / sy);
    }
    return geo;
  }

  function shadowTexture() {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(128, 128, 8, 128, 128, 126);
    g.addColorStop(0, 'rgba(0,0,0,0.55)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }

  function init() {
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(0, 0.15, 7.4);

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    var key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3.5, 4, 5); scene.add(key);
    var fill = new THREE.DirectionalLight(0xbfd0ff, 0.5);
    fill.position.set(-4, 1, 3); scene.add(fill);
    var rim = new THREE.PointLight(0xe50914, 14, 20);
    rim.position.set(-3.4, 2.2, -3.2); scene.add(rim);
    var rim2 = new THREE.PointLight(0xffffff, 7, 20);
    rim2.position.set(3.6, -1.4, -3); scene.add(rim2);

    var group = new THREE.Group();
    scene.add(group);

    var shape = jerseyShape();
    var bodyGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.3, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.07,
      bevelSegments: 3, curveSegments: 24
    });
    bodyGeo.center();
    var body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({
      color: 0x101014, roughness: 0.9, metalness: 0.02
    }));
    body.scale.set(0.985, 0.985, 1);
    group.add(body);

    var frontGeo = remapUV(new THREE.ShapeGeometry(shape, 24));
    var front = new THREE.Mesh(frontGeo, new THREE.MeshStandardMaterial({
      map: frontTexture(), roughness: 0.82, metalness: 0.02
    }));
    front.position.z = 0.245;
    group.add(front);

    var backGeo = remapUV(new THREE.ShapeGeometry(shape, 24));
    var back = new THREE.Mesh(backGeo, new THREE.MeshStandardMaterial({
      map: backTexture(), roughness: 0.82, metalness: 0.02
    }));
    back.rotation.y = Math.PI;
    back.position.z = -0.245;
    group.add(back);

    // neck filler: closes the V notch at the back, carries the inner label
    var neckC = document.createElement('canvas'); neckC.width = 256; neckC.height = 160;
    var nctx = neckC.getContext('2d');
    nctx.fillStyle = '#0c0c0f'; nctx.fillRect(0, 0, 256, 160);
    nctx.fillStyle = '#f5f5f7'; nctx.fillRect(0, 0, 256, 22);
    nctx.fillStyle = '#0b0b0d'; nctx.fillRect(0, 22, 256, 5);
    nctx.fillStyle = '#f5f5f7'; nctx.textAlign = 'center';
    nctx.font = '900 25px Anton, "Arial Black", sans-serif';
    nctx.fillText('BOSS', 128, 72);
    nctx.font = '900 14px Anton, "Arial Black", sans-serif';
    nctx.fillText('A R I S E', 128, 96);
    nctx.font = '400 13px Inter, sans-serif';
    nctx.fillText('L', 128, 118);
    var neckTex = new THREE.CanvasTexture(neckC);
    neckTex.colorSpace = THREE.SRGBColorSpace;
    // plain back-of-neck texture (collar band only, no mirrored text)
    var neckC2 = document.createElement('canvas'); neckC2.width = 256; neckC2.height = 160;
    var n2 = neckC2.getContext('2d');
    n2.fillStyle = '#0c0c0f'; n2.fillRect(0, 0, 256, 160);
    n2.fillStyle = '#f5f5f7'; n2.fillRect(0, 0, 256, 22);
    n2.fillStyle = '#0b0b0d'; n2.fillRect(0, 22, 256, 5);
    var neckTex2 = new THREE.CanvasTexture(neckC2);
    neckTex2.colorSpace = THREE.SRGBColorSpace;
    function neckTri(tex, backFacing, z) {
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([
        -0.46, 1.72, 0, 0.46, 1.72, 0, 0, 1.22, 0
      ], 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0.5, 0], 2));
      g.setIndex(backFacing ? [0, 1, 2] : [0, 2, 1]); // winding picks the visible side ([0,1,2] faces -Z here)
      g.computeVertexNormals();
      var m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
      m.position.z = z;
      return m;
    }
    group.add(neckTri(neckTex, false, -0.12)); // inner label, readable from the front
    group.add(neckTri(neckTex2, true, -0.21)); // plain collar, seen from the back

    // collar ring (V trim volume)
    var collarPts = [];
    collarPts.push(new THREE.Vector3(-0.42, 1.7, 0.2));
    collarPts.push(new THREE.Vector3(0, 1.27, 0.24));
    collarPts.push(new THREE.Vector3(0.42, 1.7, 0.2));
    collarPts.push(new THREE.Vector3(0.4, 1.71, -0.2));
    collarPts.push(new THREE.Vector3(-0.4, 1.71, -0.2));
    var collarCurve = new THREE.CatmullRomCurve3(collarPts, true);
    var collar = new THREE.Mesh(
      new THREE.TubeGeometry(collarCurve, 40, 0.033, 10, true),
      new THREE.MeshStandardMaterial({ color: 0xf2f2f4, roughness: 0.6 })
    );
    group.add(collar);

    // ground shadow
    var shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 1.1),
      new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -2.15;
    scene.add(shadow);

    group.position.y = 0.12;

    // interaction
    var rotY = 0.5, targetY = 0.5, dragging = false, lastX = 0, idle = 0, spin = true;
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
      if (!dragging && idle > 2.2 && spin) targetY += dt * 0.75; // circular motion
      rotY += (targetY - rotY) * Math.min(1, dt * 7);
      group.rotation.y = rotY;
      group.position.y = 0.12 + Math.sin(t * 1.4) * 0.05;
      group.rotation.x = Math.sin(t * 0.9) * 0.03;
      shadow.scale.setScalar(1 - Math.sin(t * 1.4) * 0.05);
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
