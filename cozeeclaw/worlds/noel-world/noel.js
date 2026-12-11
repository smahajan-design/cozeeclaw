/* Noel: a Christmas tree in a mansion, shown as two photographs of the same kind of room (noel-day.jpg, noel-night.jpg).
   A chat is an ornament hung on the tree in the picture. A prototype is a wrapped gift on the floor in front of it, with its picture on the front.
   The star on top opens the whole-project chat; the box of spare ornaments starts a new chat. Snow falls outside the windows.
   Everything is placed in picture units: the photo is 16 wide and 9 high, and places are written as pixels of the 1672 x 941 photo.
   Uses the three.js build next to the page (global THREE). Reads window.DATA / window.UI, as every world does. */
(function () {
  const D = window.DATA, UI = window.UI, F = D.families, cv = document.getElementById('scene'), B = document.body, $ = id => document.getElementById(id);
  const q = new URLSearchParams(location.search), HERE = 'worlds/noel-world/';
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-8, 8, 4.5, -4.5, .1, 80); cam.position.set(8, 4.5, 30); scene.add(cam);
  scene.background = new THREE.Color('#0b0605');
  const PW = 1672, PH = 941, U = 16 / PW, px = x => x * U, py = y => 9 - y * U;

  /* where things are in each photo (pixels): the tree's tip, how low and wide it gets, the window panes, free spots between the bows for ornaments, the fire */
  const LAY = {
    day: { img: 'noel-day.jpg', apex: [885, 24], base: 705, half: 270, star: [885, 40], wins: [[482, 108, 694, 588, 214], [1080, 108, 1296, 588, 214]], fire: [125, 690], flame: [120, 724, 30], art: [1513, 279, 1650, 384], eye: { h: 1.1, fov: 40, horizon: 430 }, box: [1290, 835], floor: 834,
      orn: [[962, 508], [846, 575], [1003, 655], [800, 662], [832, 305], [952, 348], [744, 458], [1062, 565], [905, 690]] },
  };
  /* the night photo is the same room from the same spot, so everything sits in the same places */
  LAY.night = Object.assign({}, LAY.day, { img: 'noel-night.jpg' });
  const TINT = { dawn: '#ffd9cf', day: '#ffffff', dusk: '#ffd2b4', night: '#ffffff' }, PHOTO = { dawn: 'day', day: 'day', dusk: 'night', night: 'night' };
  /* this room has two times only, day and night: morning counts as day, evening as night */
  const two = k => PHOTO[k] || 'night';
  let tod = two(TINT[q.get('t')] ? q.get('t') : (window.SKY ? SKY.now() : 'night')), lastAuto = window.SKY ? two(SKY.now()) : tod, L = LAY[PHOTO[tod]];

  let seed = 7; const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = (seed - 1) / 2147483646; return b === undefined ? r * a : a + r * (b - a); };
  const canvasTex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
  const std = o => { const m = new THREE.MeshStandardMaterial(o); if (o.color) m.color.convertSRGBToLinear(); if (o.emissive) m.emissive.convertSRGBToLinear(); return m; };      /* colours are written as seen on screen */

  /* ---------- the two photographs, one fading into the other ---------- */
  const texLoad = new THREE.TextureLoader(), photos = {};
  ['day', 'night'].forEach((k, i) => { const tx = texLoad.load(HERE + LAY[k].img); tx.encoding = THREE.sRGBEncoding; tx.minFilter = THREE.LinearFilter; tx.generateMipmaps = false;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: k === PHOTO[tod] ? 1 : 0, toneMapped: false, depthWrite: false })); m.position.set(8, 4.5, i * .01); m.renderOrder = -10 + i; scene.add(m); photos[k] = m; });
  /* the photo's ends fade into the dark, for windows wider than the picture */
  { const fade = canvasTex(64, 4, (g) => { const d = g.createLinearGradient(0, 0, 64, 0); d.addColorStop(0, '#0b0605'); d.addColorStop(1, '#0b060500'); g.fillStyle = d; g.fillRect(0, 0, 64, 4); });
    [0, 1].forEach(i => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 9), new THREE.MeshBasicMaterial({ map: fade, transparent: true, depthWrite: false, toneMapped: false })); m.position.set(i ? 16 - .55 : .55, 4.5, .05); if (i) m.rotation.z = Math.PI; m.renderOrder = -5; scene.add(m); }); }

  /* ---------- small living touches over the photo: snow outside, the tree's lights twinkling, the fire's glow breathing ---------- */
  const dot = canvasTex(64, 64, (g) => { const d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, '#fff'); d.addColorStop(.35, '#ffffffcc'); d.addColorStop(1, '#fff0'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); });
  const SN = 520, snow = [], snowPos = new Float32Array(SN * 3); for (let i = 0; i < SN; i++) snow.push({ w: i % 2, u: rnd(), v: rnd(), s: rnd(.035, .085), ph: rnd(6.283) });
  const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowMat = new THREE.PointsMaterial({ map: dot, size: 4, sizeAttenuation: false, transparent: true, depthWrite: false, opacity: .9, toneMapped: false }); const snowPts = new THREE.Points(snowGeo, snowMat); snowPts.frustumCulled = false; scene.add(snowPts);
  const treeHalf = y => L.half * Math.max(0, Math.min(1, (y - L.apex[1]) / (L.base - L.apex[1])));
  const twMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, px: { value: 1 }, dim: { value: 1 } },
    vertexShader: 'attribute float ph; uniform float t, px; varying float a; void main(){ a = pow(0.5 + 0.5 * sin(t * (0.6 + fract(ph) * 1.8) + ph * 6.0), 3.0); gl_PointSize = px * (0.10 + fract(ph * 7.0) * 0.08); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float dim; varying float a; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float core = smoothstep(0.3, 0.0, d), halo = smoothstep(1.0, 0.0, d); gl_FragColor = vec4(vec3(1.0, 0.85, 0.55) * (core + halo * halo * 0.45) * a * dim, 1.0); }' });
  const TW = 150, tw = [], twPos = new Float32Array(TW * 3), twGeo = new THREE.BufferGeometry(); { const ph = []; for (let i = 0; i < TW; i++) { tw.push({ u: rnd(-.88, .88), v: Math.sqrt(rnd(.03, 1)) }); ph.push(rnd(40)); } twGeo.setAttribute('position', new THREE.BufferAttribute(twPos, 3)); twGeo.setAttribute('ph', new THREE.Float32BufferAttribute(ph, 1)); const p = new THREE.Points(twGeo, twMat); p.frustumCulled = false; scene.add(p); }
  const halo = canvasTex(128, 128, (g) => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, '#fff'); d.addColorStop(.25, '#ffffff88'); d.addColorStop(1, '#fff0'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); });
  const glowSprite = (c, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, toneMapped: false })); sp.scale.setScalar(s); return sp; };
  const fireGlow = glowSprite('#ff8a30', 4.6); scene.add(fireGlow);
  /* the fire itself: tongues of flame that lick and waver over the photo's fire, and sparks that rise from it */
  const flameTex = canvasTex(128, 256, (g) => { const d = g.createRadialGradient(64, 196, 4, 64, 150, 124); d.addColorStop(0, '#fff3c4'); d.addColorStop(.22, '#ffc04a'); d.addColorStop(.55, '#ff6a1a99'); d.addColorStop(1, '#ff3a0000'); g.fillStyle = d; g.beginPath(); g.moveTo(64, 4); g.bezierCurveTo(118, 96, 124, 236, 64, 252); g.bezierCurveTo(4, 236, 10, 96, 64, 4); g.fill(); });
  const flames = [-1, -.5, 0, .45, 1, -.2, .7].map((o, i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .7, toneMapped: false })); sp.center.set(.5, 0); sp.userData = { o, ph: i * 1.9, h: (.55 + (i % 3) * .2) * (i > 4 ? .7 : 1), sp: 5 + (i % 4) * 1.7 }; scene.add(sp); return sp; });
  const SPK = 26, sparks = [], spkPos = new Float32Array(SPK * 3), spkGeo = new THREE.BufferGeometry(); for (let i = 0; i < SPK; i++) sparks.push({ u: rnd(-1, 1), v: rnd(), s: rnd(.25, .6), ph: rnd(6.283) }); spkGeo.setAttribute('position', new THREE.BufferAttribute(spkPos, 3));
  const spkMat = new THREE.PointsMaterial({ map: dot, color: '#ffb35a', size: 3, sizeAttenuation: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }); { const p = new THREE.Points(spkGeo, spkMat); p.frustumCulled = false; scene.add(p); }
  function burn() { const [fx, fy, sprd] = L.flame; flames.forEach(sp => { const u = sp.userData, k = .72 + .2 * Math.sin(t * u.sp + u.ph) + .13 * Math.sin(t * u.sp * 2.3 + u.ph * 2) + .08 * Math.sin(t * 23 + u.ph); sp.scale.set(.34 * (1.15 - k * .25), u.h * k, 1); sp.position.set(px(fx + u.o * sprd + Math.sin(t * 3.1 + u.ph) * 3), py(fy), .32); sp.material.rotation = Math.sin(t * 2.3 + u.ph) * .1; sp.material.opacity = .45 + .3 * k; });
    for (let i = 0; i < SPK; i++) { const s = sparks[i]; s.v = (s.v + .016 * s.s * 2.2) % 1; spkPos[i * 3] = px(fx + s.u * sprd * .9 + Math.sin(t * 2 + s.ph) * 6 * s.v); spkPos[i * 3 + 1] = py(fy - 20 - s.v * 115); spkPos[i * 3 + 2] = s.v > .85 ? -99 : .33; } spkGeo.attributes.position.needsUpdate = true; }
  function layStatic() { fireGlow.position.set(px(L.fire[0]), py(L.fire[1]), .3);
    for (let i = 0; i < TW; i++) { const y = L.apex[1] + tw[i].v * (L.base - L.apex[1]); twPos[i * 3] = px(L.apex[0] + tw[i].u * treeHalf(y)); twPos[i * 3 + 1] = py(y); twPos[i * 3 + 2] = .4; } twGeo.attributes.position.needsUpdate = true; }

  /* ---------- light for the ornaments and gifts, to sit with the photo ---------- */
  const amb = new THREE.AmbientLight('#ffe6c8', .5); scene.add(amb);
  const key = new THREE.DirectionalLight('#ffd9a8', .9); key.position.set(-6, 8, 12); scene.add(key);
  const hearth = new THREE.DirectionalLight('#ff8a3c', .4); hearth.position.set(-14, 1.5, 6); scene.add(hearth);      /* the fire's glow, from the left */
  { const env = new THREE.Scene(); env.background = new THREE.Color('#140b06'); const pl = (c, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    pl('#ff9a3c', 5, 4, -9, -1, 4); pl('#ffe2b0', 7, 3, 0, 7, 6); pl('#9fb6e0', 3, 7, 5, 2, 9); pl('#9fb6e0', 3, 7, -5, 2, 9); pl('#ffcf8a', 3, 3, 8, 1, 4); pl('#5a2a14', 30, 30, 0, -9, 0);
    for (let i = 0; i < 40; i++) pl('#ffdca0', .45, .45, rnd(-8, 8), rnd(-3, 7), rnd(-9, -3));
    const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(env, .03).texture; pm.dispose(); }

  /* ---------- the gifts' own camera ----------
     Gifts are real boxes standing on the room's floor, seen through a camera placed where the photograph's camera was (LAY.eye: how high it stood in metres, how wide its lens, and where the horizon is in the photo).
     So each gift is drawn with the right perspective for the spot it stands on: one on the left shows its right side, a far one is smaller. They are drawn over the photo in a second pass. */
  const EYE = LAY.day.eye, FOC = PH / 2 / Math.tan(EYE.fov * Math.PI / 360), gscene = new THREE.Scene(), GS = .225;
  const pcam = new THREE.PerspectiveCamera(EYE.fov, PW / PH, .1, 60), pbase = new THREE.PerspectiveCamera(EYE.fov, PW / PH, .1, 60);
  [pcam, pbase].forEach(c => { c.position.set(0, EYE.h, 0); c.rotation.x = -Math.atan((PH / 2 - EYE.horizon) / FOC); c.updateMatrixWorld(); c.updateProjectionMatrix(); });
  const floorAt = (xp, yp) => { const v = new THREE.Vector3(xp / PW * 2 - 1, 1 - yp / PH * 2, .5).unproject(pbase).sub(pbase.position).normalize(), k = -EYE.h / v.y; return new THREE.Vector3(v.x * k, 0, v.z * k); };      /* the place on the floor that a point in the photo shows */
  gscene.environment = scene.environment;
  const gAmb = new THREE.AmbientLight('#ffe6c8', .5), gKey = new THREE.DirectionalLight('#ffd9a8', .9), gHearth = new THREE.DirectionalLight('#ff8a3c', .4); gKey.position.set(-2, 5, 4); gHearth.position.set(-6, .8, -2.5); gscene.add(gAmb, gKey, gHearth);

  /* ---------- what can be clicked ---------- */
  const items = [], gold = std({ color: '#c8a04a', metalness: 1, roughness: .32, envMapIntensity: 1.2 });
  const velvet = std({ color: '#6a0f22', roughness: 1, emissive: '#16030a', envMapIntensity: .2, side: THREE.DoubleSide });
  function bow(s) { const g = new THREE.Group(); [-1, 1].forEach(sd => { const l = new THREE.Mesh(new THREE.TorusGeometry(.11, .05, 8, 18), velvet); l.scale.set(1.35, .8, .7); l.position.x = sd * .15; l.rotation.z = sd * .28; g.add(l);
      const tg = new THREE.PlaneGeometry(.12, .52, 1, 5), pa = tg.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(pa.getY(i) * 9) * .025); tg.computeVertexNormals(); const tl = new THREE.Mesh(tg, velvet); tl.position.set(sd * .09, -.27, .02); tl.rotation.z = sd * .26; g.add(tl); });
    const k = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 10), velvet); k.scale.set(1, 1.1, .8); g.add(k); g.scale.setScalar(s); return g; }
  /* the star: the whole-project chat */
  const star = new THREE.Group(); { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + Math.PI / 2, r = i % 2 ? .13 : .31; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } sh.closePath();
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelSegments: 2 }), std({ color: '#e2b958', metalness: 1, roughness: .22, emissive: '#6b4a10', envMapIntensity: 1.4 })); m.position.z = -.035; star.add(m); star.userData = { it: { kind: 'frog' }, glow: glowSprite('#ffd98a', 1.7) }; star.add(star.userData.glow); scene.add(star); items.push(star); }
  const tartan = canvasTex(256, 256, (g, W) => { g.fillStyle = '#1f3d2b'; g.fillRect(0, 0, W, W); const band = (c, p, w, al) => { g.globalAlpha = al; g.fillStyle = c; for (let o = 0; o < W; o += 128) { g.fillRect(o + p, 0, w, W); g.fillRect(0, o + p, W, w); } }; band('#14213d', 0, 44, .72); band('#7a1f2b', 70, 26, .78); band('#c9a24b', 108, 4, .9); band('#f3ead7', 58, 3, .5); g.globalAlpha = 1; }, [2, 2]);
  /* ---------- ornaments, in the colours of her reference tree: wine-red glass, antique gold, brass bells, pine cones ----------
     Each kind gives: css (its colour, for the small icon in the chat's title), m (its main material) and make (the ornament itself, about half a unit across, centred where it hangs). */
  const phys = o => { const m = new THREE.MeshPhysicalMaterial(o); if (o.color) m.color.convertSRGBToLinear(); return m; };
  const mottle = (base, dark, lightc) => canvasTex(256, 256, (g, W) => { g.fillStyle = base; g.fillRect(0, 0, W, W); for (let i = 0; i < 260; i++) { const x = rnd(W), y = rnd(W), r = 3 + rnd(22), d = g.createRadialGradient(x, y, 0, x, y, r), c = rnd() > .45 ? dark : lightc; d.addColorStop(0, c + '66'); d.addColorStop(1, c + '00'); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 1400; i++) { g.globalAlpha = .12; g.fillStyle = rnd() > .5 ? dark : lightc; g.fillRect(rnd(W), rnd(W), 1.5, 1.5); } g.globalAlpha = 1; });
  const wineGlass = () => phys({ color: '#3a0611', metalness: .3, roughness: .12, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.25 });
  const wineSatin = () => phys({ color: '#470a17', metalness: .15, roughness: .5, clearcoat: .25, clearcoatRoughness: .45, envMapIntensity: .8 });
  const oldGold = () => std({ map: mottle('#b89554', '#4a3414', '#f0dca0'), roughnessMap: mottle('#666666', '#cccccc', '#333333'), metalness: 1, roughness: .7, envMapIntensity: 1.5 });
  const brass = () => std({ color: '#b9933f', metalness: 1, roughness: .3, envMapIntensity: 1.4, side: THREE.DoubleSide });
  const coneBrown = () => std({ color: '#ffffff', roughness: .8, envMapIntensity: .3 });      /* each scale carries its own brown */
  const sphereGeo = new THREE.SphereGeometry(.27, 44, 30), hitGeo = new THREE.SphereGeometry(.27, 10, 8), hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const bellGeo = new THREE.LatheGeometry([[.0, .3], [.06, .295], [.1, .26], [.125, .18], [.14, .06], [.165, -.08], [.215, -.2], [.27, -.26], [.285, -.285], [.265, -.29], [.2, -.24]].map(([x, y]) => new THREE.Vector2(x, y)), 40);
  const dropGeo = new THREE.LatheGeometry([[0, .34], [.035, .3], [.06, .22], [.13, .12], [.21, 0], [.235, -.1], [.2, -.2], [.12, -.28], [.05, -.35], [0, -.42]].map(([x, y]) => new THREE.Vector2(x, y)), 40);
  const scaleGeo = new THREE.SphereGeometry(.075, 8, 6);
  const withHit = o => { const g = new THREE.Group(); g.add(o); g.add(new THREE.Mesh(hitGeo, hitMat)); return g; };
  const ORNS = [
    { css: '#5a0e1d', m: wineGlass, make: () => new THREE.Mesh(sphereGeo, wineGlass()) },
    { css: '#b9933f', m: brass, make: () => { const g = new THREE.Group(); g.add(new THREE.Mesh(bellGeo, brass())); const cl = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 10), brass()); cl.position.y = -.27; g.add(cl); const s = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), brass()); s.position.y = .3; g.add(s); g.rotation.z = .1; return withHit(g); } },
    { css: '#b89554', m: oldGold, make: () => new THREE.Mesh(sphereGeo, oldGold()) },
    { css: '#5b3a21', m: coneBrown, make: () => { const n = 74, im = new THREE.InstancedMesh(scaleGeo, coneBrown(), n), M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler(), tip = new THREE.Color();
        for (let k = 0; k < n; k++) { const u = k / (n - 1), y = .3 - u * .62, r = Math.sin(Math.pow(u, .8) * Math.PI) * .17 + .03, a = k * 2.39996; P.set(Math.cos(a) * r, y, Math.sin(a) * r); E.set(.85 - u * .5, -a + Math.PI / 2, 0, 'YXZ'); Q.setFromEuler(E); const z = .75 + Math.sin(u * Math.PI) * .5; S.set(z, .32, z * 1.25); M.compose(P, Q, S); im.setMatrixAt(k, M); tip.set(k % 3 ? '#8a5a30' : '#b08552').convertSRGBToLinear(); im.setColorAt(k, tip); } im.rotation.x = Math.PI; return withHit(im); } },
    { css: '#6b1424', m: wineSatin, make: () => withHit(new THREE.Mesh(dropGeo, wineSatin())) },
    { css: '#6b1424', m: wineSatin, make: () => new THREE.Mesh(sphereGeo, wineSatin()) },
  ], BALLS = ORNS;
  const hashOf = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  /* which spot each chat hangs in is this world's own business: kept in this browser, never written to the chat (that would move Meadow's plants) */
  const LKEY = 'noel-layout-' + (q.get('p') || (() => { try { return localStorage.getItem('cozy-last-project'); } catch (e) {} })() || 'p'); let layout = {}; try { layout = JSON.parse(localStorage.getItem(LKEY) || '{}') || {}; } catch (e) {}
  const keep = () => { try { localStorage.setItem(LKEY, JSON.stringify(layout)); } catch (e) {} };
  /* which ornament a chat is (ball, bell, pine cone...) is kept the same way; each new chat takes the kind used least so far, so the tree gets a mix */
  let kinds = {}; try { kinds = JSON.parse(localStorage.getItem(LKEY + '-kind') || '{}') || {}; } catch (e) {}
  const kindOf = id => { if (kinds[id] == null) { const n = BALLS.map((_, k) => Object.values(kinds).filter(v => v === k).length); kinds[id] = n.indexOf(Math.min.apply(null, n)); try { localStorage.setItem(LKEY + '-kind', JSON.stringify(kinds)); } catch (e) {} } return kinds[id] % BALLS.length; };
  const OS = .8;      /* how big ornaments are drawn */
  let pendingXY = null;      /* set while a chat is being hung by hand: the new ornament goes exactly there */
  const slotOf = id => { if (layout[id] == null && pendingXY) { layout[id] = pendingXY; keep(); } if (layout[id] == null) { const used = new Set(Object.values(layout)); let k = 0; while (used.has(k)) k++; layout[id] = k; keep(); } return layout[id]; };
  const ornXY = id => { const k = slotOf(id); if (Array.isArray(k)) return [px(k[0]), py(k[1])]; const s = L.orn[k % L.orn.length], lap = Math.floor(k / L.orn.length); return [px(s[0] + lap * 26 * (lap % 2 ? 1 : -1)), py(s[1] + lap * 30)]; };
  const plants = {}, leaving = [], tags = document.createElement('div'); tags.className = 'noel-tags'; document.body.append(tags);
  document.head.insertAdjacentHTML('beforeend', `<style>
    /* the bar: no morning or evening button, no nature-sound button (this room is indoors; it has music only) and no mute button (the M key still mutes) */
    body.world-noel #tod button[data-t="dawn"],body.world-noel #tod button[data-t="dusk"],body.world-noel #tod .sv:has(#snd),body.world-noel #tod #sndm{display:none}
    /* the two pills at the top left (the project and Put away) are frosted glass here, like the bar on the right */
    body.world-noel .proj > button.pill,body.world-noel #away > .pill{background:#ffffff2e !important;backdrop-filter:blur(12px) saturate(1.2);-webkit-backdrop-filter:blur(12px) saturate(1.2);border-color:#ffffff38;color:#fff;box-shadow:0 10px 24px -16px #000a}
    body.world-noel .proj > button.pill:hover,body.world-noel #away > .pill:hover{background:#ffffff47 !important}body.world-noel .proj > button span{color:#ffffffb3}body.world-noel .proj > button.pill > i,body.world-noel #away > .pill .pic{display:none}body.world-noel .proj > button.pill,body.world-noel #away > .pill{padding:0 14px;height:34px;font-family:var(--body);font-weight:500;font-size:14px;letter-spacing:0;gap:7px}body.world-noel .proj,body.world-noel .next{top:20px}
    /* inside a prototype (or with a page beside a chat) there is no green: the room goes out of focus and loses its colour, and the chat, the bar and the frame are plain frosted glass */
    html:has(body.world-noel.wb),html:has(body.world-noel.beside),body.world-noel.wb,body.world-noel.beside{background:#121214}
    body.world-noel.wb #scene,body.world-noel.beside #scene{filter:blur(26px) saturate(0) brightness(1.05);opacity:.9;transform:scale(1.08)}
    body.world-noel.wb.dusky{--ink:#f2f2f3;--soft:#a6a6ab;--paper:#1c1c1f;--kraft:#2a2a2e;--kraft-d:#3a3a3f;--green:#8a8a90;--green-d:#d6d6da}
    body.world-noel.wb.dusky .chat{background:#ffffff14;backdrop-filter:blur(28px);-webkit-backdrop-filter:blur(28px);border-color:#ffffff2e;box-shadow:0 30px 60px -30px #000,inset 0 1px 0 #ffffff24}
    body.world-noel.wb.dusky .pill{background:#ffffff1f !important;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border-color:#ffffff2e}
    body.world-noel.wb.dusky .wbframe{border-color:#ffffff2e}
    body.world-noel.wb.dusky .msgs .me{background:#ffffff1f}
    body.world-noel.wb:not(.dusky){--green:#4a4a4f;--green-d:#2e2e32;--kraft:#ececee;--kraft-d:#d2d2d6;--paper:#fbfbfc}
    body.world-noel.wb:not(.dusky) .chat{background:#ffffff8f;backdrop-filter:blur(28px);-webkit-backdrop-filter:blur(28px);border-color:#ffffff99}
    body.world-noel.wb:not(.dusky) .pill{background:#ffffffc7 !important;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
    body.world-noel.wb:not(.dusky) .msgs .me{background:#0000000f;color:var(--ink)}
    /* the card that shows when you point at a chat or a gift: small, frosted glass, light text */
    body.world-noel .tip{background:#ffffff26;backdrop-filter:blur(18px) saturate(1.2);-webkit-backdrop-filter:blur(18px) saturate(1.2);border:1px solid #ffffff4d;border-radius:12px;padding:6px 10px 7px;font-size:12.5px;font-weight:500;color:#fff;box-shadow:0 10px 24px -14px #000a;text-shadow:0 1px 2px #0004}
    body.world-noel .tip img{width:148px;border-radius:7px;margin:0 0 6px}
    body.world-noel .tip:has(img){padding:7px 8px 8px}
    body.world-noel .tip small{font-size:11px;font-weight:400;color:#ffffffbf}
    body.world-noel .tip .tbar{width:110px;height:4px;background:#ffffff33}body.world-noel .tip .tbar i{background:#fff}
    .noel-tags{position:fixed;inset:0;pointer-events:none;z-index:1}body.wb .noel-tags,body.beside .noel-tags{display:none}
    .noel-tag{position:absolute;transform:translate(-50%,0);font:600 12px/1.2 var(--body,system-ui);color:#2a1a12;background:#f6eedcd9;backdrop-filter:blur(6px);padding:4px 9px;border-radius:999px;white-space:nowrap;max-width:170px;overflow:hidden;text-overflow:ellipsis;box-shadow:0 6px 14px -8px #000a}
    .noel-tag i{display:none;width:7px;height:7px;border-radius:50%;margin-right:6px;vertical-align:1px}.noel-tag.working i{display:inline-block;background:#e39a2a;animation:noelp 1.1s ease-in-out infinite}.noel-tag.waiting{background:#ffe9a8}.noel-tag.waiting i{display:inline-block;background:#b3261e}.noel-tag.fresh i{display:inline-block;background:#2f7d4a}
    .noel-tag.gift{background:#2a1a12c4;color:#f6eedc;font-weight:500}@keyframes noelp{50%{opacity:.25}}
    .noel-menu{position:fixed;z-index:20;display:none;background:#fffdf8f2;backdrop-filter:blur(14px);border-radius:16px;padding:10px;box-shadow:0 20px 40px -18px #000b;font-family:var(--body);min-width:190px}.noel-menu.on{display:block}.noel-menu b{display:block;font-family:var(--head);font-size:15px;padding:2px 6px 8px}
    .noel-menu .opt{all:unset;cursor:pointer;display:block;width:100%;box-sizing:border-box;padding:8px;border-radius:9px;font-size:14px;font-weight:600}.noel-menu .opt:hover{background:#7a142618}.noel-menu .opt.del{color:#c03a2b}.noel-menu .opt[disabled]{opacity:.45;cursor:default}
    @media (prefers-reduced-motion:reduce){.noel-tag.working i{animation:none}}</style>`);
  const mkTag = cls => { const el = document.createElement('div'); el.className = 'noel-tag ' + cls; el.innerHTML = '<i></i><span></span>'; tags.append(el); return el; };
  const blob = canvasTex(128, 128, (g) => { const d = g.createRadialGradient(64, 64, 6, 64, 64, 64); d.addColorStop(0, '#000c'); d.addColorStop(1, '#0000'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); });
  const ballGeo = new THREE.SphereGeometry(.27, 40, 28), capGeo = new THREE.CylinderGeometry(.055, .065, .08, 14), ringGeo = new THREE.TorusGeometry(.04, .009, 6, 14);
  let t = 0;
  function addChat(c) { if (plants[c.id] || c.state === 'gone') return; const kind = BALLS[kindOf(c.id)], g = new THREE.Group(), [x, y] = ornXY(c.id);
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(.95, .95), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, opacity: .55 })); shade.position.set(.05, -.42, -.3); g.add(shade);      /* a soft shadow on the boughs behind */
    const ball = kind.make(); ball.position.y = -.35; g.add(ball); const cap = new THREE.Mesh(capGeo, gold); cap.position.y = -.05; g.add(cap); const ring = new THREE.Mesh(ringGeo, gold); g.add(ring); const hook = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .2, 5), gold); hook.position.y = .12; g.add(hook);      /* a fine gold thread up into the boughs */
    const gl = glowSprite('#ffc45a', 1.2); gl.position.set(0, -.35, .1); g.add(gl);
    g.position.set(x, y + .35 * OS, 2);
    g.userData = { it: { kind: 'chat', id: c.id }, chat: c, ball, glow: gl, css: kind.css, born: t, pop: 0, seed: (hashOf(c.id) % 100) / 10, tag: mkTag('') }; scene.add(g); plants[c.id] = g; items.push(g); }
  function dropChat3D(id) { const g = plants[id]; if (!g) return; g.userData.tag.remove(); g.userData.gone = t; const i = items.indexOf(g); if (i >= 0) items.splice(i, 1); delete plants[id]; delete layout[id]; keep(); leaving.push(g); }

  /* gifts: one for each prototype, its picture on the front. Front row first, then a smaller row behind. */
  /* wrapping papers: matte paper with a fine grain, darker toward the floor where less light reaches. Burgundy, cream, kraft, deep red, tartan, forest green */
  const paper = (css, grain) => canvasTex(256, 256, (g, W) => { g.fillStyle = css; g.fillRect(0, 0, W, W); for (let i = 0; i < 5200; i++) { g.globalAlpha = .035 + rnd(.05); g.fillStyle = rnd() > .5 ? '#fff' : '#000'; g.fillRect(rnd(W), rnd(W), 1 + rnd(2 * grain), 1); } g.globalAlpha = 1; const d = g.createLinearGradient(0, 0, 0, W); d.addColorStop(0, '#ffffff14'); d.addColorStop(.25, '#0000'); d.addColorStop(1, '#00000075'); g.fillStyle = d; g.fillRect(0, 0, W, W); });
  const PAPERS = [['#5e1020', 1, 'wine'], ['#7a1a22', 1, 'dark'], ['#c2a57c', 2.5, 'wine'], ['#1f4033', 1, 'wine'], ['#6d1627', 1, 'dark'], ['#b89a72', 2.5, 'dark']];
  const RIB = { wine: () => std({ color: '#4a0b18', roughness: 1, emissive: '#10030a', envMapIntensity: .2, side: THREE.DoubleSide }), dark: () => std({ color: '#3a0812', roughness: 1, emissive: '#0c0206', envMapIntensity: .2, side: THREE.DoubleSide }) };
  const WRAP = PAPERS.map(([css, grain]) => () => { const side = std({ map: paper(css, grain), roughness: .66, envMapIntensity: .3 }), top = std({ color: css, roughness: .6, envMapIntensity: .38 }); return [side, side, top, side, side, side]; });
  const GSLOT = [[-30, 0, 1, .1], [-275, -8, .9, .22], [220, -6, .9, -.2], [-500, 4, .85, .3], [455, 6, .85, -.3], [-150, -52, .7, .14], [100, -50, .7, -.12], [-385, -48, .68, .24], [335, -46, .68, -.24], [-700, 8, .8, .36], [650, 8, .8, -.36], [-590, -44, .64, .3], [545, -42, .64, -.3], [745, -40, .6, -.36]];
  const gifts = {};
  const nameCard = name => canvasTex(512, 320, (g, W, Hh) => { g.fillStyle = '#f3ead7'; g.fillRect(0, 0, W, Hh); g.strokeStyle = '#7a1426'; g.lineWidth = 6; g.strokeRect(18, 18, W - 36, Hh - 36); g.fillStyle = '#2a1a12'; g.font = '600 40px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const words = String(name || 'Prototype').split(' '), lines = ['']; words.forEach(w => { if ((lines[lines.length - 1] + ' ' + w).length > 18) lines.push(w); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim(); }); lines.slice(0, 3).forEach((l, i, a) => g.fillText(l, W / 2, Hh / 2 + (i - (a.length - 1) / 2) * 50)); });
  /* a length of flat ribbon following a path: pts are [x, y, z, width]; across is the direction its width runs; slant cuts the far end at an angle */
  function band(pts, across, slant) { const pos = [], idx = []; pts.forEach(([x, y, z, wd], i) => { const k = wd / 2, last = i === pts.length - 1 && slant ? slant : 0; pos.push(x + across[0] * k, y + across[1] * k - (last > 0 ? last : 0), z + across[2] * k, x - across[0] * k, y - across[1] * k + (last < 0 ? last : 0), z - across[2] * k); if (i) { const a = i * 2; idx.push(a - 2, a - 1, a, a - 1, a + 1, a); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
  /* a gift: a paper-wrapped box of its own size, a ribbon round it both ways, and a full bow on top. No picture on it: its name is on the label below, and it opens with a click */
  function mkGift(f) { const g = new THREE.Group(), hh = hashOf(f.id), k = hh % WRAP.length, w = 1.15 + (hh >> 3) % 5 * .13, h = .85 + (hh >> 6) % 5 * .14, d = .95 + (hh >> 9) % 3 * .12;
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), WRAP[k]()); box.position.y = h / 2; g.add(box);
    const rib = RIB[PAPERS[k][2]](), rw = .075 + (hh >> 11) % 2 * .025;
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(rw, h + .014, d + .014), rib); r1.position.y = h / 2; g.add(r1); const r2 = new THREE.Mesh(new THREE.BoxGeometry(w + .014, h + .014, rw), rib); r2.position.y = h / 2; g.add(r2);
    /* the bow, tied from the same flat ribbon: two loops leaning forward, two smaller ones behind, a wrap of ribbon for the knot, and two tails that cross the lid and fall over the front edge, cut on a slant */
    { const b = new THREE.Group(), bw = rw * 1.25;
      const loopPts = (L, H) => { const a = []; for (let i = 0; i <= 26; i++) { const th = i / 26 * Math.PI * 2; a.push([L * (1 - Math.cos(th)) / 2, H * (.5 * Math.sin(th) + .5 * (1 - Math.cos(th)) / 2) + .012, 0, bw * (.55 + .45 * Math.sin(th / 2))]); } return a; };
      [[1, .3, .17, 1.05, .28, .12], [-1, .3, .17, 1.05, .28, .12], [1, .21, .13, .5, .1, .75], [-1, .21, .13, .5, .1, .75]].forEach(([sd, L, H, lean, yaw, lift]) => { const m = new THREE.Mesh(band(loopPts(L, H), [0, 0, 1]), rib); m.rotation.set(lean, 0, lift, 'ZYX'); const piv = new THREE.Group(); piv.add(m); piv.rotation.y = sd > 0 ? -yaw : Math.PI + yaw; piv.position.z = lean > .8 ? .02 : -.03; b.add(piv); });
      const kn = new THREE.Mesh(new THREE.BoxGeometry(bw * .75, .05, .075), rib); kn.position.set(0, .035, .015); kn.rotation.x = .5; b.add(kn);
      [-1, 1].forEach(sd => { const pts = [], drop = Math.min(h * .55, .34 + (hh >> (sd > 0 ? 4 : 7)) % 3 * .06); for (let i = 0; i <= 12; i++) { const u = i / 12, onLid = u < .45, q = onLid ? u / .45 : (u - .45) / .55; pts.push([sd * (.03 + u * .17), onLid ? .012 + Math.sin(q * Math.PI) * .03 : -q * drop, onLid ? q * (d / 2 + .012) : d / 2 + .014 + Math.sin(q * 3) * .012, bw]); }
        b.add(new THREE.Mesh(band(pts, [1, 0, 0], sd * bw * .9), rib)); });
      b.position.set(0, h + .008, 0); g.add(b); }
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.9, d * 2.3), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(.08, .01, .05); g.add(sh);
    g.userData = { it: { kind: 'fam', id: f.id }, shot: box, fam: f, tag: mkTag('gift'), s0: 1, pop: 0, turn: ((hh >> 13) % 7 - 3) * .09 }; gscene.add(g); items.push(g); return g; }
  function setShot() {}      /* gifts carry no picture now; the page may still offer one */
  function setShotOld(g, url) { texLoad.load(url, tx => { tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8; const im = tx.image, a = im && im.width ? im.width / im.height : 1.57, box = 1.1 / .7; g.userData.shot.scale.set(a > box ? 1 : a / box, a > box ? box / a : 1, 1); g.userData.shot.material.map = tx; g.userData.shot.material.needsUpdate = true; }); }
  function syncGifts(snapTo) { Object.keys(gifts).forEach(id => { if (!F.some(f => f.id === id)) { const g = gifts[id]; g.userData.tag.remove(); gscene.remove(g); const i = items.indexOf(g); if (i >= 0) items.splice(i, 1); delete gifts[id]; } });
    let n = 0; F.forEach(f => { const g = gifts[f.id] || (gifts[f.id] = mkGift(f)), away = !!(UI.famAway && UI.famAway(f)) || n >= GSLOT.length; g.visible = !away; g.userData.away = away; const k = items.indexOf(g); if (away && k >= 0) items.splice(k, 1); else if (!away && k < 0) items.push(g);
      if (!away) { const s = GSLOT[n++], u = g.userData; const P = floorAt(L.apex[0] + s[0], L.floor + s[1]); u.to = [P.x, P.z]; g.rotation.y = s[3] * 1.5 + u.turn + (s[3] >= 0 ? .28 : -.28); u.s0 = GS * (.9 + hashOf(f.id) % 5 * .045); if (!u.placed || snapTo) { g.position.set(P.x, 0, P.z); g.scale.setScalar(u.s0); u.placed = 1; } } }); }
  /* the box of spare ornaments: a new chat */
  const spare = new THREE.Group(); { const bxm = new THREE.Mesh(new THREE.BoxGeometry(1.1, .42, .8), std({ color: '#a5825a', roughness: .9, envMapIntensity: .2 })); bxm.position.y = .21; spare.add(bxm); const inn = new THREE.Mesh(new THREE.PlaneGeometry(.98, .68), std({ color: '#efe6d2', roughness: 1 })); inn.rotation.x = -Math.PI / 2; inn.position.y = .425; spare.add(inn);
    [[-.3, -.12, 3], [.02, .1, 0], [.32, -.1, 1], [-.14, .16, 4]].forEach(([x, z, k]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.15, 24, 16), BALLS[k].m()); m.position.set(x, .5, z); spare.add(m); });
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .01; spare.add(sh);
    spare.rotation.set(.26, -.4, 0); spare.userData = { it: { kind: 'new', i: 0 }, s0: 1, pop: 0 }; spare.visible = false; scene.add(spare); }      /* not shown: a new chat is now made by dragging on the tree (below). To bring the box back, show it and add it to items */
  /* put everything where the photo in use has room for it */
  function layAll(snapTo) { layStatic(); star.position.set(px(L.star[0]), py(L.star[1]), 2.2); spare.position.set(px(L.box[0]), py(L.box[1]), 5.5); syncGifts(snapTo);
    Object.values(plants).forEach(g => { const [x, y] = ornXY(g.userData.chat.id); g.userData.to = [x, y + .35 * OS]; if (snapTo) g.position.set(x, y + .35 * OS, 2); }); }

  /* ---------- the hooks the page calls ---------- */
  const chatSvg = css => `<svg viewBox="0 0 24 24" width="24" height="24"><rect x="10" y="2.5" width="4" height="3.2" rx="1" fill="#c8a04a"/><circle cx="12" cy="14" r="8.2" fill="${css}"/><circle cx="9.2" cy="11" r="2.2" fill="#fff" opacity=".45"/></svg>`;
  function relabel() { syncGifts(); Object.values(plants).forEach(g => { const c = g.userData.chat, el = g.userData.tag, wait = UI.waitNew && UI.waitNew(c), fresh = c.state === 'done' && c.seen === false; el.className = 'noel-tag ' + (c.state === 'working' ? 'working' : wait ? 'waiting' : fresh ? 'fresh' : ''); el.lastChild.textContent = c.short || c.title || 'Chat'; });
    Object.values(gifts).forEach(g => { g.userData.tag.lastChild.textContent = g.userData.fam.name || 'Prototype'; }); }
  UI.renderChat = c => { if (c.state === 'gone') return dropChat3D(c.id); if (!plants[c.id]) { addChat(c); layAll(); } relabel(); if (UI.news) UI.news(); };
  UI.addPlant = c => { addChat(c); const g = plants[c.id]; if (g) g.userData.born = t; relabel(); };
  UI.stowPlant = id => { dropChat3D(id); relabel(); if (UI.news) UI.news(); };
  UI.bloom = id => { const g = plants[id]; if (g) { g.userData.pop = 1; g.userData.chat.seen = false; relabel(); } };
  { const open0 = UI.open; UI.open = it => { if (it.kind === 'chat') { const c = D.chats.find(c => c.id === it.id); if (c) { c.seen = true; relabel(); if (UI.news) UI.news(); } } return open0(it); }; }
  UI.relabel = relabel; UI.frogSay = () => UI.news && UI.news();
  UI.plantInfo = id => { const g = plants[id]; return { svg: chatSvg(g ? g.userData.css : BALLS[0].css) }; };
  const bx = new THREE.Box3(), v3 = new THREE.Vector3();
  const rectOf = (o, view = cam) => { bx.setFromObject(o); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const r = cv.getBoundingClientRect(); for (let i = 0; i < 8; i++) { v3.set(i & 1 ? bx.max.x : bx.min.x, i & 2 ? bx.max.y : bx.min.y, i & 4 ? bx.max.z : bx.min.z).project(view); const X = r.left + (v3.x * .5 + .5) * r.width, Y = r.top + (-v3.y * .5 + .5) * r.height; a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y); } return { left: a, top: b, width: c - a, height: d - b }; };
  const giftAt = i => { const f = F[i], g = f && gifts[f.id]; return g && !g.userData.away ? g : null; };
  UI.famRect = i => { const g = giftAt(i); return g ? rectOf(g.userData.shot, pcam) : null; };
  UI.setThumb = (i, url) => { const f = F[i], g = f && gifts[f.id]; if (g && url) setShot(g, url); };
  UI.plantRect = id => plants[id] ? rectOf(plants[id].userData.ball) : null;
  UI.plantXY = id => { const g = plants[id]; if (!g) return null; const r = cv.getBoundingClientRect(), p = g.userData.ball.getWorldPosition(new THREE.Vector3()).project(cam); return [r.left + (p.x * .5 + .5) * r.width, r.top + (-p.y * .5 + .5) * r.height]; };
  UI.snap = wide => { try { draw(); const c = R.domElement, k = Math.min(1, (wide || 2000) / c.width), o = document.createElement('canvas'); o.width = Math.round(c.width * k); o.height = Math.round(c.height * k); o.getContext('2d').drawImage(c, 0, 0, o.width, o.height); return o.toDataURL('image/jpeg', .86); } catch (e) { return ''; } };

  /* ---------- time of day buttons (follows the real sun unless one is picked): dawn and day show the day photo, dusk and night the night one ---------- */
  const setTod = (k, first) => { const was = L; k = two(k); tod = k; L = LAY[PHOTO[k]]; B.classList.toggle('dusky', k === 'dusk' || k === 'night'); document.querySelectorAll('#tod button[data-t]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === k))); if (first || was !== L) layAll(first); };
  $('tod').addEventListener('click', e => { const b = e.target.closest('button[data-t]'); if (b) setTod(b.dataset.t); });
  setInterval(() => { if (!window.SKY || q.get('t')) return; const now = two(SKY.now()); if (now !== lastAuto) { lastAuto = now; setTod(now); } }, 30000);
  { const hn = $('hint'); if (hn) { hn.textContent = 'Drag across the tree to hang a new chat'; setTimeout(() => hn.classList.add('gone'), 9000); } const hl = $('hlabel'); if (hl) hl.style.display = 'none'; }

  /* ---------- music: the YouTube video she chose, played by YouTube's own player, which sits inside the gilt frame of the painting on the right wall (LAY.art), so the painting becomes the video while music is on (nothing is downloaded or copied) ----------
     The page's music button and slider run it. If YouTube cannot be reached, the carols made by make-noel-music.js play instead. To change the videos, change YT_IDS. They play one after another; the next button in the bar (beside the music note) skips to the next one. */
  const YT_IDS = ['nimdSEKPCYA', 'Q4_7ipo-Mb0', 'Zcy9NRS2d0I'];
  let ytBox = null;
  { const box = document.createElement('div'); ytBox = box; box.className = 'noel-yt'; box.innerHTML = '<div id="noel-yt"></div>'; document.body.append(box);
    document.head.insertAdjacentHTML('beforeend', '<style>.noel-yt{position:fixed;overflow:hidden;z-index:1;display:none;background:#000}.noel-yt.on{display:block}.noel-yt iframe{position:absolute;top:0;left:50%;height:100%;aspect-ratio:16/9;width:auto;transform:translateX(-50%);border:0}.noel-yt::after{content:"";position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 14px 3px #1a0d05cc;background:#ffb46a14}body.wb .noel-yt,body.beside .noel-yt{opacity:0;pointer-events:none}</style>');
    let player = null, ready = false, asked = false, was = null, at = 0; try { at = (+localStorage.getItem('noel-yt-at') || 0) % YT_IDS.length; } catch (e) {}
    const next = () => { at = (at + 1) % YT_IDS.length; try { localStorage.setItem('noel-yt-at', at); } catch (e) {} if (ready) { try { player.loadVideoById(YT_IDS[at]); } catch (e) {} was = true; } };
    /* the next button: one in the bar, and the small one under the music slider does the same here */
    { const nb = document.createElement('button'); nb.id = 'noel-next'; nb.dataset.tip = 'Next song'; nb.setAttribute('aria-label', 'Next song'); nb.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 5.500v13l9.500-6.500z"/><path d="M18 5.500v13"/></svg>'; const mus = $('mus'), sv = mus && mus.closest('.sv'); if (sv) sv.after(nb);
      const skip = e => { if (e) { e.preventDefault(); e.stopPropagation(); } if (UI.sfx) UI.sfx('click'); if (UI.musicState && !UI.musicState().on) { if (UI.musicStart) UI.musicStart(); return; } next(); }; nb.onclick = skip;
      $('tod').addEventListener('click', e => { if (UI.musicExt && e.target.closest && e.target.closest('#musnext')) skip(e); }, true); }
    const start = () => { if (asked) return; asked = true; const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (prev) prev(); player = new YT.Player('noel-yt', { width: 240, height: 135, videoId: YT_IDS[at], playerVars: { playsinline: 1, rel: 0 }, events: { onReady: () => { ready = true; UI.musicExt = true; was = null; }, onStateChange: ev => { if (ev.data === 0) next(); }, onError: () => { ready = false; UI.musicExt = false; box.classList.remove('on'); } } }); };
      const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.onerror = () => { UI.musicExt = false; }; document.head.append(sc); };
    setInterval(() => { const st = UI.musicState ? UI.musicState() : { on: false, vol: 0 }; if (st.on) start(); if (!ready) return; box.classList.toggle('on', st.on);
      try { player.setVolume(Math.round(st.vol)); if (st.on !== was) { was = st.on; if (st.on) player.playVideo(); else player.pauseVideo(); } } catch (e) {} }, 400); }

  /* ---------- the fire's sound: a soft crackle (fire.m4a, made by make-noel-fire.js), looping, with its own on/off button in the bar. Remembered in this browser. ---------- */
  { let on = true, ctx = null, gain = null, loading = false; try { on = localStorage.getItem('noel-fire') !== 'off'; } catch (e) {}
    const fb = document.createElement('button'); fb.id = 'noel-fire'; fb.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 3c.6 3.200 4.500 5 4.500 9.500a4.500 4.500 0 0 1-9 0c0-1.700.8-2.900 1.700-3.800.3 1.500 1 2.200 1.800 2.300C10.600 8.500 11 5.500 12 3z"/><path class="x" d="M4.500 4.500l15 15"/></svg>';
    document.head.insertAdjacentHTML('beforeend', '<style>#noel-fire .x{display:none}#noel-fire[aria-pressed="false"] .x{display:block}#tod #noel-fire[aria-pressed],#tod #noel-next{background:none;color:#ffffffcc;box-shadow:none}#tod #noel-fire[aria-pressed="false"]{color:#ffffff80}#tod #noel-fire:hover,#tod #noel-next:hover{background:#ffffff3d;color:#fff}</style>');
    const show = () => { fb.setAttribute('aria-pressed', String(on)); fb.dataset.tip = on ? 'Fireplace sound on' : 'Fireplace sound off'; fb.setAttribute('aria-label', fb.dataset.tip); if (gain) gain.gain.setTargetAtTime(on ? .9 : 0, ctx.currentTime, .25); };
    const go = () => { if (!on) return; if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination); }
      if (ctx.state !== 'running') ctx.resume().catch(() => {}); if (gain.src || loading) return show(); loading = true;
      fetch(HERE + 'fire.m4a').then(r => r.arrayBuffer()).then(a => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no))).then(buf => { const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(gain); src.start(); gain.src = src; show(); }).catch(() => { loading = false; }); };
    fb.onclick = () => { on = !on; try { localStorage.setItem('noel-fire', on ? 'on' : 'off'); } catch (e) {} if (UI.sfx) UI.sfx('click'); show(); go(); };
    const mus = $('mus'), sv = mus && mus.closest('.sv'); if (sv) sv.before(fb); show(); go();
    /* a browser may hold sound back until the first click or key; the Mac app does not */
    ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, go, { passive: true })); }

  /* the pills at the top left sit close together here: each is pulled up to 8px from whatever is showing on its left (the page spaces them wider) */
  { const tidy = () => { const row = [document.querySelector('#proj > button'), $('catch'), $('ckpt'), $('arts'), $('away')].filter(el => el && !el.hidden && el.offsetWidth); let edge = null;
      row.forEach(el => { el.style.transform = ''; const r = el.getBoundingClientRect(); if (edge != null && r.left - edge > 8) el.style.transform = 'translateX(' + (edge + 8 - r.left) + 'px)'; edge = el.getBoundingClientRect().right; }); };
    setInterval(tidy, 600); setTimeout(tidy, 50); addEventListener('resize', tidy); }

  /* ---------- pointer ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9); let hover = null, down = null;
  const rootOf = o => { while (o && !items.includes(o)) o = o.parent; return o; };
  const solid = h => h.object.type !== 'Sprite' && h.object.material && h.object.material.map !== blob;
  const pick = () => { if (ndc.x > 2) return null; ray.setFromCamera(ndc, pcam); const gs = ray.intersectObjects(Object.values(gifts).filter(g => !g.userData.away), true).filter(solid); if (gs.length) return rootOf(gs[0].object);      /* gifts first: they stand in front, and have their own camera */
    ray.setFromCamera(ndc, cam); const hs = ray.intersectObjects(items.filter(o => o.userData.it.kind !== 'fam'), true).filter(solid); return hs.length ? rootOf(hs[0].object) : null; };
  const toNdc = e => { const r = cv.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)); };
  addEventListener('pointermove', e => { if (e.target === cv) toNdc(e); else ndc.set(9, 9); });
  cv.addEventListener('pointerleave', () => ndc.set(9, 9));
  /* dragging, as on the meadow: drag across an empty part of the tree to hang a new chat where you let go; drag an ornament to move it */
  const photoAt = () => [(cam.position.x + ndc.x * vw / 2) / U, (9 - (cam.position.y + ndc.y * vh / 2)) / U];
  const inTree = ([x, y]) => y > L.apex[1] + 50 && y < L.base + 10 && Math.abs(x - L.apex[0]) < treeHalf(y) * .97;
  const onTree = ([x, y]) => { y = Math.max(L.apex[1] + 70, Math.min(L.base - 25, y)); const h = treeHalf(y) * .88; return [Math.max(L.apex[0] - h, Math.min(L.apex[0] + h, x)), y]; };
  const ghost = new THREE.Group(); { const b = new THREE.Mesh(ballGeo, BALLS[0].m()); b.position.y = -.35; ghost.add(b); const c = new THREE.Mesh(capGeo, gold); c.position.y = -.05; ghost.add(c); const gl = glowSprite('#ffd98a', 1.5); gl.material.opacity = .6; gl.position.set(0, -.35, .1); ghost.add(gl); ghost.visible = false; ghost.scale.setScalar(OS); scene.add(ghost); }
  let drag = null;
  cv.addEventListener('pointerdown', e => { if (e.button) return; toNdc(e); down = { x: e.clientX, y: e.clientY, item: pick() };
    if (down.item && down.item.userData.it.kind === 'chat') drag = { g: down.item }; else if (!down.item && inTree(photoAt())) drag = { fresh: true }; if (drag) { try { cv.setPointerCapture(e.pointerId); } catch (er) {} } });
  cv.addEventListener('pointermove', e => { if (!drag) return; toNdc(e); if (!drag.live && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 10) return; if (!drag.live) { drag.live = true; UI.hide(); menu.classList.remove('on'); }
    const [x, y] = onTree(photoAt()); cv.style.cursor = 'grabbing'; if (drag.fresh) { ghost.visible = true; ghost.position.set(px(x), py(y) + .35 * OS, 2.5); } else { const g = drag.g; g.userData.to = [px(x), py(y) + .35 * OS]; g.position.set(px(x), py(y) + .35 * OS, 2.5); } });
  const drop = e => { if (!drag) return; const d = drag; drag = null; ghost.visible = false; cv.style.cursor = ''; if (!d.live) return; toNdc(e); const at = onTree(photoAt()).map(Math.round);
    if (d.fresh) { if (UI.sfx) UI.sfx('click'); pendingXY = at; let c; try { c = UI.newChat(); } finally { pendingXY = null; } const hn = $('hint'); if (hn) { hn.textContent = 'Drag an ornament to move it · right-click to put away or delete'; hn.classList.remove('gone'); clearTimeout(hn.t); hn.t = setTimeout(() => hn.classList.add('gone'), 6000); } UI.open({ kind: 'chat', id: c.id }); }
    else { const g = d.g; g.position.z = 2; layout[g.userData.chat.id] = at; keep(); } };
  cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
  cv.addEventListener('click', e => { if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return; const o = down.item; if (!o) return; const it = o.userData.it; UI.hide(); o.userData.pop = 1;
    if (it.kind === 'new') { if (UI.sfx) UI.sfx('click'); const c = UI.newChat(); return UI.open({ kind: 'chat', id: c.id }); }
    if (it.kind === 'fam') { const i = F.findIndex(f => f.id === it.id); return i >= 0 && UI.open({ kind: 'fam', i }); }
    UI.open(it.kind === 'chat' ? { kind: 'chat', id: it.id } : { kind: 'frog' }); });
  /* right-click on an ornament: open, put away, delete */
  const menu = document.createElement('div'); menu.className = 'noel-menu'; document.body.append(menu); let menuFor = null;
  cv.addEventListener('contextmenu', e => { toNdc(e); const o = pick(); if (!o || o.userData.it.kind !== 'chat') return; e.preventDefault(); UI.hide(); menuFor = o; const c = o.userData.chat; menu.innerHTML = '<b></b>' + (UI.ctxRows ? UI.ctxRows(c) : '') + '<button class="opt del" data-del="1">Delete</button>'; menu.firstChild.textContent = c.title || 'Chat'; menu.style.left = Math.min(e.clientX, innerWidth - 210) + 'px'; menu.style.top = Math.min(e.clientY, innerHeight - 190) + 'px'; menu.classList.add('on'); });
  menu.onclick = e => { const b = e.target.closest('button'); if (!b || !menuFor) return; const c = menuFor.userData.chat; if (b.dataset.ctx !== undefined) { if (b.disabled) return; menu.classList.remove('on'); if (UI.ctxAct) UI.ctxAct(b.dataset.ctx, c); return; }
    if (b.dataset.del) { const go = both => { c.state = 'gone'; UI.dropChat(c, both); dropChat3D(c.id); relabel(); if (UI.news) UI.news(); }; if (c.fam && UI.askDelete) UI.askDelete(c, go); else go(false); } menu.classList.remove('on'); };
  addEventListener('pointerdown', e => { if (!menu.contains(e.target)) menu.classList.remove('on'); });

  /* ---------- fitting the photo to the window ----------
     The photo keeps its shape. A narrow window trims its sides; a wide one trims a little off the bottom, then shows dark beyond the photo's ends. The top is never trimmed: the star is there.
     With the chat panel open (it sits on the left) the view slides so the tree stands in the room that is left. */
  let vw = 16, vh = 9, cx = 8, wPx = 1, hPx = 1;
  function resize() { wPx = cv.clientWidth || innerWidth; hPx = cv.clientHeight || innerHeight; R.setSize(wPx, hPx, false); const a = wPx / hPx; vh = a > 16 / 9 ? Math.max(8.3, 16 / a) : 9; vw = vh * a; twMat.uniforms.px.value = hPx / vh * Math.min(devicePixelRatio, 2); snowMat.size = Math.max(2.5, hPx / 260) * Math.min(devicePixelRatio, 2); }
  const wantCx = () => { const lo = Math.min(8, vw / 2), hi = Math.max(8, 16 - vw / 2); if (!B.classList.contains('chat-on')) return Math.min(hi, Math.max(lo, 8)); const panel = Math.min(400, wPx * .45) / wPx * vw; return Math.max(lo - panel, Math.min(hi, px(L.apex[0]) - panel / 2)); };
  addEventListener('resize', resize); resize(); cx = wantCx();

  /* both cameras show the same part of the photo */
  const syncP = () => { pcam.setViewOffset(PW, PH, (cam.position.x - vw / 2) / U, (9 - cam.position.y - vh / 2) / U, vw / U, vh / U); };
  const draw = () => { syncP(); R.autoClear = true; R.render(scene, cam); R.autoClear = false; R.clearDepth(); R.render(gscene, pcam); R.autoClear = true; };

  /* ---------- every frame ---------- */
  D.chats.forEach(addChat); setTod(tod, true); relabel();
  const clock = new THREE.Clock(), col = new THREE.Color(); let away = 0;
  const place = (el, x, y, show) => { el.style.display = show ? '' : 'none'; if (show) { el.style.left = x + 'px'; el.style.top = y + 'px'; } };
  function frame() { requestAnimationFrame(frame); const dt = Math.min(.05, clock.getDelta()); t += dt;
    away = B.classList.contains('wb') || B.classList.contains('beside') ? away + dt : 0; if (away > .8) return;      /* inside a prototype, or with a page open beside a chat: stop drawing */
    const night = PHOTO[tod] === 'night', e = Math.min(1, dt * 2.2);
    /* the view, and the photo in use fading in */
    cx += (wantCx() - cx) * .08; cam.left = -vw / 2; cam.right = vw / 2; cam.top = vh / 2; cam.bottom = -vh / 2; cam.position.set(cx, 9 - vh / 2, 30); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); syncP();
    photos.night.material.opacity += ((night ? 1 : 0) - photos.night.material.opacity) * e; photos.day.material.opacity = 1; photos.day.material.color.lerp(col.set(TINT[tod]), e); photos.night.material.color.lerp(col.set(TINT[tod]), e);
    amb.intensity += ((night ? .2 : .5) - amb.intensity) * e; key.intensity += ((night ? .5 : .9) - key.intensity) * e; hearth.intensity = (night ? .55 : .3) * (.85 + .15 * Math.sin(t * 9.1)); gAmb.intensity = amb.intensity; gKey.intensity = key.intensity; gHearth.intensity = hearth.intensity * 1.3; R.toneMappingExposure = 1;
    twMat.uniforms.t.value = t; twMat.uniforms.dim.value = night ? .8 : .5;
    burn(); spkMat.size = snowMat.size * .7;
    fireGlow.material.opacity = (night ? .26 : .17) * (.75 + .14 * Math.sin(t * 9.1) + .1 * Math.sin(t * 14.7 + 1) + .07 * Math.sin(t * 23.3));
    /* snow: only inside the window panes, and never in front of the tree */
    for (let i = 0; i < SN; i++) { const s = snow[i], w = L.wins[s.w]; s.v += dt * s.s; if (s.v > 1) { s.v -= 1; s.u = Math.random(); } const x = w[0] + (s.u + Math.sin(t * .7 + s.ph) * .02) * (w[2] - w[0]), y = w[1] + s.v * (w[3] - w[1]); const hid = Math.abs(x - L.apex[0]) < treeHalf(y) * .96 + 4 || x < w[0] || x > w[2] || (w[4] && y < w[4] && Math.hypot(x - (w[0] + w[2]) / 2, y - w[4]) > (w[2] - w[0]) / 2 - 14); snowPos[i * 3] = hid ? -99 : px(x); snowPos[i * 3 + 1] = py(y); snowPos[i * 3 + 2] = .2; } snowGeo.attributes.position.needsUpdate = true; snowMat.opacity = night ? .8 : .95;
    /* the video sits in the painting's frame, and moves with the room */
    if (ytBox && L.art) { const r = cv.getBoundingClientRect(), X = x => r.left + ((px(x) - cam.position.x) / vw + .5) * r.width, Y = y => r.top + (.5 - (py(y) - cam.position.y) / vh) * r.height, st = ytBox.style; st.left = X(L.art[0]) + 'px'; st.top = Y(L.art[1]) + 'px'; st.width = X(L.art[2]) - X(L.art[0]) + 'px'; st.height = Y(L.art[3]) - Y(L.art[1]) + 'px'; }
    /* hover */
    const h = B.classList.contains('wb') || (drag && drag.live) ? null : pick(); if (h !== hover) { hover = h; cv.style.cursor = h ? 'pointer' : ''; if (!h) UI.hide(); else if (UI.sfx) UI.sfx('tick'); }
    if (hover && !menu.classList.contains('on')) { const it = hover.userData.it, r = rectOf(it.kind === 'chat' ? hover.userData.ball : it.kind === 'fam' ? hover.userData.shot : hover, it.kind === 'fam' ? pcam : cam); let card = null; if (it.kind === 'chat') { const i = D.chats.indexOf(hover.userData.chat); if (i >= 0) card = UI.item('chat', i); } else if (it.kind === 'fam') { const i = F.findIndex(f => f.id === it.id); if (i >= 0) card = UI.item('fam', i); } else card = UI.item(it.kind, 0); if (card) UI.tip(r.left + r.width / 2, r.top - 12, card); }
    /* ornaments */
    Object.values(plants).forEach(g => { const u = g.userData, c = u.chat, st = c.state, wait = UI.waitNew && UI.waitNew(c), fresh = st === 'done' && c.seen === false, grow = Math.min(1, (t - u.born) * 2.2 + (u.born ? 0 : 1)); if (u.pop) u.pop = Math.max(0, u.pop - dt * 1.5);
      if (u.to) { g.position.x += (u.to[0] - g.position.x) * .12; g.position.y += (u.to[1] - g.position.y) * .12; }
      g.scale.setScalar(OS * (.2 + .8 * grow) * (1 + u.pop * .25 + (g === hover ? .08 : 0)));
      g.rotation.z = st === 'working' ? Math.sin(t * 2.2 + u.seed) * .16 : wait ? Math.sin(t * 9 + u.seed) * .07 : Math.sin(t * .8 + u.seed) * .02;
      const gm = u.glow.material; gm.color.set(wait ? '#ffd24a' : fresh ? '#fff2c2' : '#ffb04a'); const want = st === 'working' ? .35 + .25 * Math.sin(t * 3 + u.seed) : wait ? .6 + .35 * OS * Math.sin(t * 6) : fresh ? .5 + .2 * Math.sin(t * 2) : 0; gm.opacity += (want - gm.opacity) * .12; u.glow.scale.setScalar(wait ? 1.6 : 1.25);
      const r = rectOf(u.ball); place(u.tag, r.left + r.width / 2, r.top + r.height + 5, true); });
    for (let i = leaving.length - 1; i >= 0; i--) { const g = leaving[i], k = 1 - (t - g.userData.gone) * 2.5; if (k <= 0) { scene.remove(g); leaving.splice(i, 1); } else { g.scale.setScalar(k); g.position.y -= dt * 1.5; } }
    /* gifts, the box and the star */
    Object.values(gifts).forEach(g => { const u = g.userData; if (u.away) return place(u.tag, 0, 0, false); if (u.pop) u.pop = Math.max(0, u.pop - dt * 1.6); if (u.to) { g.position.x += (u.to[0] - g.position.x) * .12; g.position.z += (u.to[1] - g.position.z) * .12; }
      const want = u.s0 * (g === hover ? 1.05 : 1) * (1 + u.pop * .06); g.scale.setScalar(g.scale.x + (want - g.scale.x) * .2); const r = rectOf(u.shot, pcam); place(u.tag, r.left + r.width / 2, r.top + r.height + 8, true); });
    { const want = spare === hover ? 1.08 : 1; spare.scale.setScalar(spare.scale.x + (want - spare.scale.x) * .2); star.rotation.y = Math.sin(t * .7) * .35; star.userData.glow.material.opacity = .45 + .15 * Math.sin(t * 2.1) + (star === hover ? .25 : 0); }
    draw(); }
  frame();
})();
