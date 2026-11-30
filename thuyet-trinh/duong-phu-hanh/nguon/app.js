/* Dương phụ hành · bộ slide "Đêm trăng trên biển" (bản 2: ảnh chụp thật).
 * Học từ video TikTok về slide (PowerPoint Morph, Keynote Magic Move, Figma Smart Animate):
 *   - ảnh tràn màn hình thu dần thành một nửa khung, chữ ở nửa còn lại (crop morph)
 *   - chữ tiêu đề nằm sau vật thể (cánh buồm)
 *   - số câu lăn dọc như đồng hồ đo (4 → 5 → 6)
 *   - phóng vào một chi tiết rồi chi tiết đó thành cảnh mới (mặt trăng ở slide kết)
 *   - ảnh nền luôn trôi chậm (Ken Burns), mặt nước gợn nhẹ
 * Nền vẽ bằng WebGL (2 lớp ảnh + khung cắt + gợn sóng trong shader); máy không có WebGL thì vẽ canvas 2D (không gợn).
 */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stage = $('#stage'), slides = $$('.slide'), N = slides.length;
  const STILL = new URLSearchParams(location.search).has('still');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (STILL) stage.classList.add('still');
  gsap.ticker.lagSmoothing(0);
  function fit() { stage.style.setProperty('--k', Math.min(innerWidth / 1920, innerHeight / 1080)); }
  addEventListener('resize', fit); fit();

  /* ---------------- ảnh ----------------
   * hz..hz2: dải mặt nước (theo chiều cao ảnh, 0 = mép trên) – chỉ dải này gợn sóng; rip: độ gợn
   * g: [độ sáng, độ bão hoà, độ tương phản], t: nhuộm màu (ảnh ban ngày → đêm trăng) */
  const PH = {
    sky1: { hz: .935, hz2: 1, rip: .7, g: [1.08, 1, 1.05], t: [1, 1, 1] },
    sky2: { hz: .955, hz2: 1, rip: .7, g: [1.3, 1.05, 1.12], t: [1, 1, 1] },
    moonsea: { hz: .645, hz2: 1, rip: 1, g: [1.02, .9, 1.06], t: [.96, .98, 1.04] },
    moonhalo: { hz: .69, hz2: .79, rip: .7, g: [1, 1, 1.02], t: [1, 1, 1] },
    halong: { hz: .665, hz2: 1, rip: 1, g: [.46, .32, 1.35], t: [.68, .82, 1.1] },
    moon: { hz: 9, hz2: 9, rip: 0, g: [1, .85, 1.08], t: [1, .98, .94] },
  };

  /* ---------------- từng slide: ảnh, khung, điểm nhìn, số câu ----------------
   * F: khung ảnh trên màn hình [x0, y0, x1, y1] (0–1) · P: điểm của ảnh cần đặt vào vị trí Q trong khung · s: độ phóng
   * num: null | { d: 0/1/2 (số 4/5/6), big: true/false } · scrim: lớp tối cho chữ trên ảnh tràn màn hình */
  const FULL = [0, 0, 1, 1], PR = [.56, 0, 1, 1], PL = [0, 0, .44, 1];
  const SC = [
    { ph: 'sky1', F: FULL, P: [.5, .62], Q: [.5, .5], s: 1, num: null, scrim: 'C' },
    { ph: 'moonsea', F: FULL, P: [.52, .24], Q: [.74, .2], s: 1.4, num: { d: 0, big: true }, scrim: 'Q' },
    { ph: 'moonsea', F: PR, P: [.52, .3], Q: [.5, .3], s: 1, num: { d: 0, big: false } },
    { ph: 'halong', F: PL, P: [.69, .55], Q: [.5, .5], s: 1.05, num: { d: 0, big: false } },
    { ph: 'moonhalo', F: FULL, P: [.5, .135], Q: [.74, .18], s: 1.15, num: { d: 1, big: true }, scrim: 'Q' },
    { ph: 'moonhalo', F: PR, P: [.5, .3], Q: [.5, .35], s: 1, num: { d: 1, big: false } },
    { ph: 'moonsea', F: PL, P: [.52, .8], Q: [.5, .55], s: 1.55, num: { d: 1, big: false } },
    { ph: 'sky2', F: FULL, P: [.5, .5], Q: [.62, .5], s: 1.1, num: { d: 2, big: true }, scrim: 'Q' },
    { ph: 'sky2', F: PR, P: [.45, .45], Q: [.5, .45], s: 1.15, num: { d: 2, big: false } },
    { ph: 'sky1', F: PL, P: [.48, .42], Q: [.5, .45], s: 1.1, num: { d: 2, big: false } },
    { ph: 'moon', F: FULL, P: [.5, .5], Q: [.5, .32], s: .42, num: null, scrim: 'E' },
  ];

  /* ---------------- bộ vẽ nền ---------------- */
  const cv = $('#bg');
  const BG = { clip: [0, 0, 1, 1], expo: 1, L: [lay(), lay()] };
  function lay() { return { ph: null, F: [0, 0, 1, 1], cx: .5, cy: .5, s: 1, a: 0 }; }
  // hệ số "phủ kín khung" (object-fit: cover) cho ảnh tỉ lệ ia trong khung F
  function coverK(ia, F) {
    const fa = ((F[2] - F[0]) * 1920) / ((F[3] - F[1]) * 1080);
    return ia > fa ? [fa / ia, 1] : [1, ia / fa];
  }
  // tâm nhìn (cx, cy) để điểm P của ảnh hiện ở vị trí Q trong khung, không lộ mép ảnh (khi s ≥ 1)
  function aim(c) {
    const ia = PH[c.ph].ia || 1.5, K = coverK(ia, c.F), s = c.s;
    let cx = c.P[0] - (c.Q[0] - .5) * K[0] / s, cy = c.P[1] - (c.Q[1] - .5) * K[1] / s;
    const hx = .5 * K[0] / s, hy = .5 * K[1] / s;
    if (hx <= .5) cx = Math.min(1 - hx, Math.max(hx, cx));
    if (hy <= .5) cy = Math.min(1 - hy, Math.max(hy, cy));
    return { ph: c.ph, F: c.F.slice(), cx, cy, s, a: 1 };
  }

  let gl = null, ctx2 = null; const U = {}, TEX = {};
  const FS = `
precision highp float;
varying vec2 vUv;
uniform float uTime, uExpo;
uniform vec4 uClip;
uniform vec3 uBg;
uniform sampler2D uT0, uT1;
uniform vec4 uF0, uF1, uV0, uV1, uW0, uW1, uG0, uG1;
uniform vec3 uN0, uN1;
uniform float uA0, uA1;
// F: khung · V: (cx, cy, s, gợn) · W: (kx, ky, hz, hz2) · G: (sáng, bão hoà, tương phản) · N: nhuộm màu
vec3 layer(sampler2D T, vec4 F, vec4 V, vec4 W, vec4 G, vec3 N, vec2 uv) {
  vec2 l = (uv - F.xy) / (F.zw - F.xy);
  vec2 p = V.xy + (l - 0.5) * W.xy / V.z;
  if (V.w > 0.0 && p.y > W.z && p.y < W.w + 0.05) {
    float d = p.y - W.z;
    float band = smoothstep(0.0, 0.015, d) * (1.0 - smoothstep(W.w - 0.03, W.w + 0.04, p.y));
    float f = 1.0 / (d + 0.03);
    float w = sin(f * 3.1 + uTime * 1.25 + sin(p.x * 21.0 + uTime * 0.5) * 0.9) + 0.55 * sin(f * 6.7 - uTime * 1.7 + p.x * 37.0);
    p.x += V.w * band * w * (0.0005 + d * 0.0032);
    p.y += V.w * band * w * (0.00025 + d * 0.0014);
  }
  vec3 c = texture2D(T, clamp(p, 0.0005, 0.9995)).rgb;
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(lum), c, G.y);
  c = (c - 0.5) * G.z + 0.5;
  return max(c * N * G.x, 0.0);
}
void main() {
  vec2 uv = vUv;
  vec3 col = uBg;
  if (uv.x >= uClip.x && uv.x <= uClip.z && uv.y >= uClip.y && uv.y <= uClip.w) {
    vec3 c = uBg;
    if (uA0 > 0.0) c = mix(c, layer(uT0, uF0, uV0, uW0, uG0, uN0, uv), uA0);
    if (uA1 > 0.0) c = mix(c, layer(uT1, uF1, uV1, uW1, uG1, uN1, uv), uA1);
    vec2 q = (uv - (uClip.xy + uClip.zw) * 0.5) / max(uClip.zw - uClip.xy, vec2(0.001));
    c *= 1.0 - dot(q, q) * 0.42;
    col = c;
  }
  gl_FragColor = vec4(col * uExpo, 1.0);
}`;
  function initGL() {
    try {
      gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true });
      if (!gl) throw new Error('no webgl');
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 vUv; void main(){ vUv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }'));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      ['uTime', 'uExpo', 'uClip', 'uBg', 'uT0', 'uT1', 'uF0', 'uF1', 'uV0', 'uV1', 'uW0', 'uW1', 'uG0', 'uG1', 'uN0', 'uN1', 'uA0', 'uA1'].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
      gl.uniform1i(U.uT0, 0); gl.uniform1i(U.uT1, 1);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    } catch (e) { console.warn('Nền vẽ bằng canvas 2D:', e.message); gl = null; ctx2 = cv.getContext('2d'); }
  }
  function loadPhotos() {
    const src = window.PHOTOS || {};
    return Promise.all(Object.keys(PH).map((k) => new Promise((res) => {
      const im = new Image();
      im.onload = () => {
        PH[k].ia = im.naturalWidth / im.naturalHeight; PH[k].im = im;
        if (gl) {
          const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
          TEX[k] = t;
        }
        res();
      };
      im.onerror = () => { console.warn('Không tải được ảnh', k); res(); };
      im.src = src[k] || `img/${k}.jpg`;
    })));
  }
  function setLayer(n, L) {
    const m = L.ph && PH[L.ph];
    gl.uniform1f(U['uA' + n], m && TEX[L.ph] ? L.a : 0);
    if (!m || !TEX[L.ph]) return;
    const K = coverK(m.ia, L.F);
    gl.activeTexture(n ? gl.TEXTURE1 : gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TEX[L.ph]);
    gl.uniform4f(U['uF' + n], L.F[0], L.F[1], L.F[2], L.F[3]);
    gl.uniform4f(U['uV' + n], L.cx, L.cy, L.s, RM ? 0 : m.rip);
    gl.uniform4f(U['uW' + n], K[0], K[1], m.hz, m.hz2);
    gl.uniform4f(U['uG' + n], m.g[0], m.g[1], m.g[2], 0);
    gl.uniform3f(U['uN' + n], m.t[0], m.t[1], m.t[2]);
  }
  function draw2D() {
    const g = ctx2; g.fillStyle = '#05080f'; g.fillRect(0, 0, 1920, 1080);
    g.save(); const C = BG.clip; g.beginPath(); g.rect(C[0] * 1920, C[1] * 1080, (C[2] - C[0]) * 1920, (C[3] - C[1]) * 1080); g.clip();
    for (const L of BG.L) {
      const m = L.ph && PH[L.ph]; if (!m || !m.im || L.a <= 0) continue;
      const K = coverK(m.ia, L.F), w = m.im.naturalWidth, h = m.im.naturalHeight;
      const sw = w * K[0] / L.s, shh = h * K[1] / L.s, sx = L.cx * w - sw / 2, sy = L.cy * h - shh / 2;
      g.globalAlpha = L.a * BG.expo;
      g.filter = `brightness(${m.g[0]}) saturate(${m.g[1]}) contrast(${m.g[2]})`;
      g.drawImage(m.im, sx, sy, sw, shh, L.F[0] * 1920, L.F[1] * 1080, (L.F[2] - L.F[0]) * 1920, (L.F[3] - L.F[1]) * 1080);
    }
    g.restore(); g.globalAlpha = 1; g.filter = 'none';
  }
  function drawBG(t) {
    if (!gl) { if (ctx2) draw2D(); return; }
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform1f(U.uTime, t); gl.uniform1f(U.uExpo, BG.expo);
    gl.uniform4f(U.uClip, BG.clip[0], BG.clip[1], BG.clip[2], BG.clip[3]);
    gl.uniform3f(U.uBg, 5 / 255, 8 / 255, 15 / 255);
    setLayer(0, BG.L[0]); setLayer(1, BG.L[1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /* ---------------- thuyền (bìa): ảnh thật tách nền, chữ tiêu đề nằm sau cánh buồm ---------------- */
  const ship = $('#ship'), SHIP = { x: 1450, y: 1000, w: 370, a: 0 };
  function placeShip(t) {
    if (SHIP.a <= 0) { ship.style.opacity = 0; return; }
    const bob = Math.sin(t * 1.4) * 2.2, rot = Math.sin(t * 1.05) * .5;
    ship.style.opacity = SHIP.a.toFixed(3);
    ship.style.width = SHIP.w + 'px';
    ship.style.transform = `translate(${(SHIP.x - SHIP.w / 2).toFixed(1)}px, ${(SHIP.y - ship.offsetHeight / 2 + bob).toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`;
  }
  // mớn nước của thuyền nằm đúng đường chân trời của ảnh bìa
  function horizonY(L) {
    const m = PH[L.ph], K = coverK(m.ia, L.F);
    return (L.F[1] + (.5 + (m.hz - L.cy) * L.s / K[1]) * (L.F[3] - L.F[1])) * 1080;
  }

  function frame() {
    const t = gsap.ticker.time;
    drawBG(t);
    if (SHIP.a > 0 && BG.L[0].ph === 'sky1') SHIP.y = horizonY(BG.L[0]) - ship.offsetHeight * .5 + 6;
    placeShip(t);
  }

  /* ---------------- chữ: tách từ (không đổi kí tự), nhóm theo dòng để hiện từng dòng ---------------- */
  function splitWords(root) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), ns = [];
    while (tw.nextNode()) ns.push(tw.currentNode);
    ns.forEach((n) => {
      const f = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach((p) => {
        if (!p) return;
        if (/^\s+$/.test(p)) f.append(p);
        else { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; f.append(s); }
      });
      n.replaceWith(f);
    });
  }
  function lines(root) {
    const ws = $$('.w', root), out = [];
    let last = null;
    ws.forEach((w) => { const y = Math.round(w.getBoundingClientRect().top); if (last === null || Math.abs(y - last) > 8) { out.push([]); last = y; } out[out.length - 1].push(w); });
    return out;
  }
  function linesIn(tl, root, at, step = .07) {
    const ls = lines(root);
    ls.forEach((ws, k) => tl.fromTo(ws, { opacity: 0, top: 22 }, { opacity: 1, top: 0, duration: .75, ease: 'power3.out', clearProps: 'top' }, at + k * step));
    return at + ls.length * step + .75;
  }

  /* ---------------- số câu ---------------- */
  const num = $('#num'), strip = $('#strip'), rule = $('#numRule');
  const NH = 600;   // chiều cao một ô số (khớp CSS #num)
  const NUMPOS = { big: { x: 96, y: 240, s: 1 }, pr: { x: 116, y: 50, s: .2 }, pl: { x: 936, y: 50, s: .2 } };
  function numTarget(i) {
    const n = SC[i].num; if (!n) return null;
    const side = slides[i].classList.contains('pl') ? 'pl' : 'pr';
    return Object.assign({ d: n.d }, n.big ? NUMPOS.big : NUMPOS[side]);
  }
  function numSet(T) {
    if (!T) { gsap.set([num, rule], { opacity: 0 }); return; }
    gsap.set(num, { x: T.x, y: T.y, scale: T.s, opacity: 1, filter: 'blur(0px)' });
    gsap.set(strip, { y: -NH * T.d });
    gsap.set(rule, { x: T.x + 4, y: T.y + NH * T.s + 16, opacity: T.s < 1 ? 1 : 0, scaleX: 1 });
  }
  function numTo(tl, at, A, T, fast) {
    const d = fast ? .55 : 1;
    if (!T) { tl.to([num, rule], { opacity: 0, duration: .4 * d }, at); return; }
    if (!A) {   // hiện ra: mờ → rõ
      tl.set(strip, { y: -NH * T.d }, at)
        .fromTo(num, { x: T.x, y: T.y + 40, scale: T.s, opacity: 0, filter: 'blur(26px)' }, { y: T.y, opacity: 1, filter: 'blur(0px)', duration: 1.5 * d, ease: 'power2.out', immediateRender: false }, at);
    } else {
      tl.to(num, { x: T.x, y: T.y, scale: T.s, opacity: 1, filter: 'blur(0px)', duration: 1.1 * d, ease: 'expo.inOut' }, at);
      if (A.d !== T.d) {   // lăn số như đồng hồ đo
        tl.to(strip, { y: -NH * T.d, duration: 1.15 * d, ease: 'expo.inOut' }, at + .35 * d)
          .to(num, { filter: 'blur(5px)', duration: .35 * d, yoyo: true, repeat: 1, ease: 'sine.inOut' }, at + .5 * d);
      }
    }
    if (A && A.s < 1) tl.to(rule, { scaleX: 0, duration: .3 * d, ease: 'power2.in' }, at);   // gạch cũ thu lại, không bị bỏ lại khi số di chuyển
    if (T.s < 1) tl.fromTo(rule, { x: T.x + 4, y: T.y + NH * T.s + 16, scaleX: 0, opacity: 1 }, { scaleX: 1, duration: .8 * d, ease: 'expo.out', immediateRender: false }, at + .7 * d);
    else tl.to(rule, { opacity: 0, duration: .3 }, at);
  }

  /* ---------------- trạng thái cuối & chuyển cảnh ---------------- */
  const scr = { C: $('#scrimC'), Q: $('#scrimQ'), E: $('#scrimE') };
  let drift = null;
  function startDrift() {
    if (drift) drift.kill();
    if (STILL || RM) return;
    const L = BG.L[0], s0 = L.s;
    drift = gsap.to(L, { s: s0 * 1.04, duration: 16, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }
  function settleSlide(s) {
    gsap.set($$('*', s), { clearProps: 'opacity,top,transform,filter,clipPath' });
    gsap.set(s, { visibility: 'visible' });
  }
  function applyInstant(i) {
    const c = SC[i];
    Object.assign(BG.L[0], aim(c)); BG.L[1].a = 0; BG.clip = c.F.slice(); BG.expo = 1;
    Object.entries(scr).forEach(([k, el]) => gsap.set(el, { opacity: c.scrim === k ? 1 : 0 }));
    numSet(numTarget(i));
    SHIP.a = i === 0 ? 1 : 0;
    slides.forEach((s, k) => gsap.set(s, { visibility: k === i ? 'visible' : 'hidden' }));
    settleSlide(slides[i]);
  }
  // chuyển ảnh nền: cùng ảnh → morph (khung + điểm nhìn); khác ảnh → hoà tan có phóng nhẹ
  function photoTo(tl, at, c, opt = {}) {
    const T = aim(c), A = BG.L[0], dur = opt.dur || 1.35, ease = opt.ease || 'expo.inOut';
    tl.to(BG.clip, { 0: c.F[0], 1: c.F[1], 2: c.F[2], 3: c.F[3], duration: dur, ease }, at);
    if (A.ph === c.ph) {
      tl.to(A.F, { 0: T.F[0], 1: T.F[1], 2: T.F[2], 3: T.F[3], duration: dur, ease }, at)
        .to(A, { cx: T.cx, cy: T.cy, s: T.s, duration: dur, ease }, at);
      return;
    }
    const B = BG.L[1], z = opt.zoomFrom || 1.12;
    tl.call(() => { Object.assign(B, T, { s: T.s * z, a: 0 }); }, null, at)
      .to(A.F, { 0: T.F[0], 1: T.F[1], 2: T.F[2], 3: T.F[3], duration: dur, ease }, at)
      .to(A, { s: A.s * 1.12, duration: dur, ease: 'power2.in' }, at)
      .to(B, { a: 1, duration: dur * .75, ease: 'power1.inOut' }, at + dur * .2)
      .to(B, { s: T.s, duration: opt.zoomDur || dur * 1.25, ease: 'expo.out' }, at + dur * .2)
      .call(() => { Object.assign(A, B, { F: B.F.slice() }); B.a = 0; }, null, at + Math.max(dur * 1.45, (opt.zoomDur || 0) + dur * .2) + .01);
  }
  function scrimTo(tl, at, k, d = .8) { Object.entries(scr).forEach(([n, el]) => tl.to(el, { opacity: k === n ? 1 : 0, duration: d, ease: 'power1.inOut' }, at)); }
  function textOut(tl, s, at = 0) {
    const ws = $$('.w', s);
    if (ws.length) tl.to(ws, { opacity: 0, top: -14, duration: .32, ease: 'power2.in', stagger: { amount: .15 } }, at);
    const k = s.dataset.kind;
    if (k === 'cover') tl.to($$('.cv-kick, .cv-title .ln > span, .cv-epi, .cv-foot', s), { opacity: 0, y: -24, duration: .4, stagger: .04, ease: 'power2.in' }, at);
    if (k === 'end') tl.to($$('.end-title, .end-sub, .end-han, .end-pa, .end-credit', s), { opacity: 0, duration: .35 }, at);
    tl.set(s, { visibility: 'hidden' }, at + .5);
  }
  function enterCover(tl, s, at, full) {
    const r = (q) => $$(q, s);
    tl.set(s, { visibility: 'visible' }, at);
    if (full) {
      const L = BG.L[0], T = aim(SC[0]);
      Object.assign(L, T, { cy: Math.min(T.cy, .45), s: 1.08 }); BG.L[1].a = 0; BG.clip = [0, 0, 1, 1]; BG.expo = 0;
      tl.to(BG, { expo: 1, duration: 2.2, ease: 'power1.out' }, at)
        .to(L, { cy: T.cy, s: T.s, duration: 4.2, ease: 'power3.inOut' }, at)   // máy quay hạ dần từ trời sao xuống mặt biển
        .to(scr.C, { opacity: 1, duration: 2 }, at + 1);
      at += 1.6;
    } else {
      photoTo(tl, at, SC[0], { dur: 1.2 });
      scrimTo(tl, at, 'C');
    }
    tl.fromTo(r('.cv-title .ln > span'), { yPercent: 105 }, { yPercent: 0, duration: 1.4, ease: 'expo.out' }, at + .3)
      .fromTo(SHIP, { a: 0, x: 1620 }, { a: 1, x: 1450, duration: 3.2, ease: 'power2.out', immediateRender: false }, at + .2)
      .fromTo(r('.cv-kick'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }, at + .9)
      .fromTo(r('.cv-epi'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out' }, at + 1.2)
      .fromTo(r('.cv-foot'), { opacity: 0 }, { opacity: 1, duration: 1 }, at + 1.6);
    tl.data.block = at + 1.8;
  }
  function enterEnd(tl, s, at) {
    const r = (q) => $$(q, s);
    // phóng ra từ giữa mặt trăng (chi tiết → toàn cảnh)
    photoTo(tl, at, SC[10], { dur: 1.1, zoomFrom: 7, zoomDur: 3.2 });
    scrimTo(tl, at + .4, 'E', 1.2);
    tl.set(s, { visibility: 'visible' }, at)
      .fromTo(r('.end-title .ln > span'), { yPercent: 110 }, { yPercent: 0, duration: 1.4, ease: 'expo.out' }, at + 2.2)
      .fromTo(r('.end-sub'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out' }, at + 2.7)
      .fromTo(r('.end-han'), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'power2.inOut' }, at + 2.4)
      .fromTo(r('.end-pa'), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'power2.inOut' }, at + 2.8)
      .fromTo(r('.end-credit'), { opacity: 0 }, { opacity: 1, duration: 1 }, at + 3.4);
    tl.data.block = at + 3;
  }

  let cur = -1, tl = null;
  // Dừng hiệu ứng đang chạy (cho hiện xong ngay). Cất tham chiếu trước khi progress(1): onComplete sẽ gán tl = null,
  // nếu gọi kill() trên biến đã thành null thì lỗi → số slide đã đổi mà hình chưa đổi → lần bấm sau nhảy 2 slide (lỗi "lùi lố" cũ).
  function stopTl() { const t = tl; tl = null; if (t) { t.progress(1); t.kill(); } }
  function newTl() { const t = gsap.timeline({ onComplete: () => { if (tl === t) tl = null; startDrift(); } }); t.data = { block: 0 }; return t; }
  function go(i, dir = 1, instant = false) {
    if (i < 0 || i >= N || i === cur) return;
    const from = cur, to = slides[i], c = SC[i];
    cur = i; hud();
    stopTl();
    if (drift) { drift.kill(); drift = null; }
    if (instant || STILL) { applyInstant(i); startDrift(); return; }
    tl = newTl();
    const A = from >= 0 ? numTarget(from) : null, T = numTarget(i);
    if (from >= 0) textOut(tl, slides[from]);
    if (from === 0) tl.to(SHIP, { a: 0, x: 1330, duration: .6, ease: 'power2.in' }, 0);
    const back = dir < 0 || RM;
    if (back) {
      // lùi: nhanh, gọn, hiện thẳng trạng thái cuối
      photoTo(tl, .1, c, { dur: .7, ease: 'power2.inOut', zoomFrom: 1.04 });
      scrimTo(tl, .1, c.scrim, .5);
      numTo(tl, .1, A, T, true);
      tl.call(() => { settleSlide(to); gsap.set(to, { visibility: 'hidden' }); }, null, .45)
        .set(to, { visibility: 'visible' }, .5)
        .fromTo(to, { opacity: 0 }, { opacity: 1, duration: .45, immediateRender: false, clearProps: 'opacity' }, .5);
      if (i === 0) tl.to(SHIP, { a: 1, x: 1450, duration: .6 }, .5);
      tl.data.block = .55;
      return;
    }
    const k = to.dataset.kind;
    if (k === 'cover') { enterCover(tl, to, .2, false); return; }
    if (k === 'end') { numTo(tl, 0, A, null); enterEnd(tl, to, .35); return; }
    photoTo(tl, .15, c);
    scrimTo(tl, .15, c.scrim);
    numTo(tl, k === 'q' && !A ? .7 : .2, A, T);
    tl.set(to, { visibility: 'visible' }, .9);
    const at = k === 'q' ? 1.25 : 1.05;
    tl.data.block = linesIn(tl, to, at, k === 'q' ? .09 : .06) - .3;
  }
  function nav(d) {
    hideHint();
    if (tl && tl.time() < tl.data.block) { stopTl(); return; }   // đang chạy: cho hiện xong ngay
    go(cur + d, d);
  }
  function intro() {
    slides.forEach((s) => gsap.set(s, { visibility: 'hidden' }));
    if (RM) { applyInstant(0); cur = 0; hud(); return; }
    cur = 0; hud();
    tl = newTl();
    numSet(null); Object.values(scr).forEach((el) => gsap.set(el, { opacity: 0 }));
    enterCover(tl, slides[0], 0, true);
    gsap.to(hint, { opacity: 1, duration: .6, delay: 6 });
    gsap.to(hint, { opacity: 0, duration: .6, delay: 11 });
  }
  function replay() { const i = cur; stopTl(); if (i === 0) intro(); else { cur = i - 1; go(i, 1); } }

  /* ---------------- điều khiển ----------------
   * Bấm chuột / chạm ở BẤT KÌ đâu = sang slide (như PowerPoint). Lùi: phím ←, vuốt sang phải, hoặc nút ◀.
   * Nút không giữ tiêu điểm sau khi bấm chuột → bấm dấu cách/Enter sau đó không kích hoạt lại nút (lỗi "lùi lố" cũ). */
  const hint = $('#hint'), hudEl = $('#hud'), barFill = $('#barFill'), count = $('#count');
  function hideHint() { gsap.killTweensOf(hint); gsap.to(hint, { opacity: 0, duration: .3 }); }
  const pad = (n) => String(n).padStart(2, '0');
  function hud() { barFill.style.width = `${(Math.max(0, cur) / (N - 1)) * 100}%`; count.textContent = `${pad(Math.max(0, cur) + 1)} / ${pad(N)}`; }
  let hudT = 0;
  addEventListener('mousemove', () => { hudEl.classList.add('show'); clearTimeout(hudT); hudT = setTimeout(() => hudEl.classList.remove('show'), 2600); });
  function fullscreen() {
    const d = document;
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else { const e = d.documentElement; (e.requestFullscreen || e.webkitRequestFullscreen)?.call(e); }
  }
  [['#bPrev', () => nav(-1)], ['#bNext', () => nav(1)], ['#bFs', fullscreen]].forEach(([sel, fn]) => {
    const b = $(sel);
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); });
    b.addEventListener('pointerup', (e) => e.stopPropagation());
    b.addEventListener('click', (e) => { e.stopPropagation(); b.blur(); fn(); });
  });
  addEventListener('keydown', (e) => {
    if (e.repeat) return;   // giữ phím không làm chạy liên tục nhiều slide
    const k = e.key;
    if (['ArrowRight', 'PageDown', 'ArrowDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); nav(1); }
    else if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].includes(k)) { e.preventDefault(); nav(-1); }
    else if (k === 'Home') { e.preventDefault(); go(0, -1); }
    else if (k === 'End') { e.preventDefault(); go(N - 1, -1); }
    else if (k === 'f' || k === 'F') fullscreen();
    else if (k === 'r' || k === 'R') replay();
  });
  const vp = $('#vp'); let down = null;
  vp.addEventListener('pointerdown', (e) => { if (e.button === 0 || e.pointerType !== 'mouse') down = { x: e.clientX, y: e.clientY, t: Date.now() }; });
  vp.addEventListener('pointerup', (e) => {
    if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) nav(dx < 0 ? 1 : -1);   // vuốt
    else if (Math.abs(dx) < 12 && Math.abs(dy) < 12) nav(1);                            // chạm / bấm = sang slide
  });
  vp.addEventListener('contextmenu', (e) => { e.preventDefault(); nav(-1); });           // chuột phải = lùi

  /* ---------------- khởi động ---------------- */
  async function boot() {
    initGL();
    const shipSrc = (window.PHOTOS && window.PHOTOS.junk) || 'img/junk.png';
    $('#shipImg').src = shipSrc; $('#shipRefl').src = shipSrc;
    const fonts = document.fonts ? Promise.all([
      document.fonts.load('600 100px "Cormorant Garamond"', 'Dương 456'),
      document.fonts.load('italic 600 40px "Cormorant Garamond"', 'ạ'),
      document.fonts.load('400 30px "Be Vietnam Pro"', 'ạ'),
      document.fonts.load('700 60px "Noto Serif TC"', '洋婦行'),
    ]).then(() => document.fonts.ready) : Promise.resolve();
    await Promise.all([loadPhotos(), Promise.race([fonts, new Promise((r) => setTimeout(r, 3500))])]);
    $$('.para, .qtext').forEach(splitWords);
    gsap.ticker.add(frame);
    const h = parseInt(location.hash.slice(1), 10) - 1;
    if (STILL || (h > 0 && h < N)) go(h >= 0 && h < N ? h : 0, 1, true);
    else intro();
    window.__deck = { go, nav, replay, n: N, get cur() { return cur; }, get tl() { return tl; }, ready: true };
  }
  boot();
})();
