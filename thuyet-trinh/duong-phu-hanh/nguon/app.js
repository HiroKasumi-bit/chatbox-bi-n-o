/* Dương phụ hành · bộ slide "Đêm trăng trên biển".
 * - Nền: shader WebGL vẽ trời sao, trăng, biển có vệt trăng lấp lánh, sương chân trời.
 * - Thuyền SVG có đèn lồng ("Nam thuyền đăng hoả minh"), đèn soi xuống nước (tính trong shader).
 * - Mỗi slide khai báo một "góc máy" trong CAM; chuyển slide = tween trạng thái thế giới W.
 * - Chữ của Doc được tách theo từ (span nội tuyến) để hiện dần, không đổi một kí tự nào.
 */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stage = $('#stage'), cam = $('#cam'), slides = $$('.slide'), N = slides.length;
  const STILL = new URLSearchParams(location.search).has('still');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (STILL) stage.classList.add('still');
  gsap.ticker.lagSmoothing(0);

  function fit() { stage.style.setProperty('--k', Math.min(innerWidth / 1920, innerHeight / 1080)); }
  addEventListener('resize', fit); fit();

  /* ---------------- thế giới & góc máy ---------------- */
  // hor: độ cao đường chân trời (0 = đáy, 1 = đỉnh khung) · mx: trăng theo chiều ngang · ma: trăng cao hơn chân trời bao nhiêu · mr: bán kính trăng
  // warm: ánh đèn lồng · shipX/shipS/shipV: vị trí, cỡ, độ hiện của thuyền · shipY: mớn nước nằm dưới chân trời bao nhiêu
  const W = { hor: .36, mx: .64, ma: .40, mr: .075, warm: .35, expo: 1, flash: 0, flS: 0, shipX: 1560, shipS: .78, shipV: 1, shipY: .035 };
  const C = (o) => Object.assign({ hor: .34, ma: .42, mr: .07, warm: .3, shipS: .8, shipV: 1, shipY: .035 }, o);
  const CAM = [
    C({ hor: .36, mx: .64, ma: .40, mr: .075, warm: .35, shipX: 1560, shipS: .78 }),       // 1 bìa
    C({ hor: .30, mx: .50, ma: .50, mr: .066, warm: .2, shipX: 400, shipS: .56 }),         // 2 câu 4
    C({ mx: .80, warm: .05, shipX: 1580 }),                                                  // 3 nhà Nho: lạnh, tĩnh
    C({ mx: .20, warm: 1, shipX: 350 }),                                                     // 4 nhà thơ: đèn lồng ấm
    C({ hor: .30, mx: .50, ma: .50, mr: .066, warm: .45, shipX: 420, shipS: .56 }),        // 5 câu 5
    C({ mx: .79, warm: .6, shipX: 1580 }),                                                   // 6
    C({ mx: .21, warm: .45, shipX: 340 }),                                                   // 7
    C({ hor: .30, mx: .50, ma: .50, mr: .066, warm: .3, shipX: 400, shipS: .56 }),         // 8 câu 6
    C({ mx: .80, warm: .3, shipX: 1580 }),                                                   // 9
    C({ mx: .20, warm: .75, shipX: 350 }),                                                   // 10
    C({ hor: .20, mx: .50, ma: .50, mr: .11, warm: .55, shipX: 250, shipS: .5 }),          // 11 kết: ngẩng lên trăng, thuyền đi xa
  ];

  /* ---------------- shader biển đêm ---------------- */
  const seaC = $('#sea');
  let gl = null; const U = {};
  const FS = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime, uHor, uWarm, uExpo, uFlash;
uniform vec3 uMoon, uShip;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }
void main(){
  float asp = uRes.x / uRes.y;
  vec2 uv = vUv;
  vec2 p = vec2(uv.x * asp, uv.y);
  float h = uv.y - uHor;
  vec2 moon = vec2(uMoon.x * asp, uHor + uMoon.y);
  float mr = uMoon.z;
  float moonUp = smoothstep(-mr, mr * 0.6, uMoon.y);
  float md = length(p - moon);
  vec3 skyHor = mix(vec3(0.105, 0.145, 0.255), vec3(0.27, 0.17, 0.11), uWarm * 0.55);
  vec3 col;
  if (h > 0.0) {
    col = mix(skyHor, vec3(0.032, 0.066, 0.15), smoothstep(0.0, 0.24, h));
    col = mix(col, vec3(0.008, 0.016, 0.05), smoothstep(0.2, 0.85, h));
    float cl = fbm(vec2(p.x * 1.3 + uTime * 0.01, h * 4.2 + 3.1));
    float cloud = smoothstep(0.5, 0.78, cl) * smoothstep(0.0, 0.07, h) * (1.0 - smoothstep(0.32, 0.62, h));
    vec3 cc = mix(vec3(0.09, 0.12, 0.2), vec3(0.62, 0.62, 0.6), exp(-md * 3.5) * moonUp);
    col = mix(col, cc, cloud * 0.5);
    float starMask = smoothstep(0.03, 0.22, h) * (1.0 - cloud) * (1.0 - exp(-md * 2.5) * 0.85);
    vec2 sp = vec2(p.x, h) * 95.0; vec2 id = floor(sp), f = fract(sp) - 0.5; float r = hash(id);
    vec2 o = vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5;
    float star = step(0.975, r) * smoothstep(0.2, 0.0, length(f - o * 0.55));
    col += star * (0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (0.7 + r * 3.0) + r * 70.0))) * starMask * vec3(0.85, 0.92, 1.0);
    vec2 sp2 = vec2(p.x, h) * 24.0; vec2 id2 = floor(sp2), f2 = fract(sp2) - 0.5; float r2 = hash(id2 + 11.0);
    float d2 = length(f2 - (vec2(hash(id2 + 1.7), hash(id2 + 5.3)) - 0.5) * 0.6);
    float big = step(0.93, r2) * (smoothstep(0.06, 0.0, d2) + 0.25 * smoothstep(0.25, 0.0, d2));
    col += big * (0.5 + 0.5 * sin(uTime * 1.7 + r2 * 40.0)) * starMask * vec3(1.0, 0.95, 0.85);
  } else {
    float d = -h;
    float depth = 0.055 / (d + 0.003);
    vec2 wp = vec2((p.x - asp * 0.5) * depth, depth * 2.0);
    float t = uTime;
    float w1 = fbm(wp * vec2(0.8, 1.0) + vec2(t * 0.04, t * 0.16));
    float w2 = fbm(wp * vec2(2.1, 2.6) + vec2(-t * 0.06, t * 0.3));
    float wave = w1 * 0.55 + w2 * 0.45;
    col = mix(vec3(0.008, 0.026, 0.062), vec3(0.06, 0.095, 0.18), exp(-d * 6.0));
    col += vec3(0.05, 0.085, 0.15) * (wave - 0.45) * 1.5;
    col += vec3(0.1, 0.14, 0.22) * smoothstep(0.56, 0.74, wave) * exp(-d * 3.0) * 0.45;
    float dx = p.x - moon.x;
    float spread = 0.02 + d * 0.62 + mr * 0.55;
    float lane = exp(-dx * dx / (spread * spread));
    float sn = noise(wp * vec2(5.0, 6.0) + vec2(0.0, t * 0.8));
    float glit = smoothstep(0.5, 0.76, wave + 0.36 * (sn - 0.5));
    float shim = 0.55 + 0.45 * sin(t * 2.6 + hash(floor(wp * vec2(9.0, 14.0))) * 50.0);
    col += vec3(1.0, 0.93, 0.78) * lane * (0.1 + glit * (1.25 + 0.9 * shim)) * moonUp * (0.5 + 0.5 * exp(-d * 2.2));
    col += vec3(0.22, 0.25, 0.32) * exp(-dx * dx / (spread * spread * 5.0)) * exp(-d * 7.0) * 0.35 * moonUp;
    float sx = uShip.x * asp, ldx = p.x - sx, below = uShip.y - uv.y;
    float lr = exp(-ldx * ldx / (0.0006 + below * 0.004)) * smoothstep(0.0, 0.004, below) * exp(-below * 16.0);
    col += vec3(1.0, 0.6, 0.24) * lr * (0.25 + glit * 1.8 + 0.3 * w2) * uShip.z * (0.5 + uWarm * 0.9);
    col = mix(col, skyHor * 1.05, exp(-d * 75.0) * 0.85);
  }
  float inSky = smoothstep(-0.001, 0.003, h);
  float disc = (1.0 - smoothstep(mr - 0.0025, mr + 0.0015, md)) * inSky;
  if (disc > 0.0) {
    float mar = fbm((p - moon) / mr * 2.2 + 4.0);
    vec3 mc = mix(vec3(1.0, 0.975, 0.9), vec3(0.78, 0.78, 0.76), smoothstep(0.48, 0.72, mar) * 0.75);
    mc *= 0.9 + 0.1 * (1.0 - smoothstep(0.0, mr, md));
    col = mix(col, mc, disc);
  }
  float halo = exp(-md / mr * 0.9) * 0.22 + exp(-md * 7.0) * 0.28;
  col += vec3(0.95, 0.9, 0.78) * halo * (1.0 - disc) * moonUp;
  vec2 q = uv - 0.5;
  col *= 1.0 - dot(q, q) * 0.75;
  col = mix(col, vec3(1.0, 0.97, 0.92), uFlash);
  col *= uExpo;
  gl_FragColor = vec4(col, 1.0);
}`;
  try {
    gl = seaC.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (gl) {
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }'));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      ['uRes', 'uTime', 'uHor', 'uMoon', 'uWarm', 'uExpo', 'uFlash', 'uShip'].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
    }
  } catch (e) { console.warn('Không dựng được nền WebGL:', e); gl = null; }
  if (!gl) seaC.style.display = 'none';   // máy không có WebGL: còn nền chuyển màu CSS của .stage

  /* hạt nhiễu phim (film grain): tạo một lần, lặp lại */
  (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), im = g.createImageData(256, 256);
    for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); $('#grain').style.backgroundImage = `url(${c.toDataURL()})`;
  })();

  /* ---------------- hạt sáng, sao băng, bụi bung ---------------- */
  const G = (() => {
    const c = $('#glints'), g = c.getContext('2d');
    const sprite = (rgb) => { const s = document.createElement('canvas'); s.width = s.height = 64; const x = s.getContext('2d'); const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.22, `rgba(${rgb},.75)`); gr.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return s; };
    const SIL = sprite('200,220,255'), AMB = sprite('255,184,92');
    const mk = (init) => ({ x: Math.random() * 960, y: init ? Math.random() * 540 : 548, vx: (Math.random() - .5) * 6, vy: -(3 + Math.random() * 9),
      s: 1.2 + Math.random() * 3.2, a: .12 + Math.random() * .45, ph: Math.random() * 6.3, sp: Math.random() < .3 ? AMB : SIL });
    const amb = Array.from({ length: 70 }, () => mk(true)), parts = [], streaks = [];
    let last = 0;
    const api = {
      burst(x, y, n = 60, amber = true, speed = 520, w = 0) {
        for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = speed * (.25 + Math.random() * .75) / 2;
          parts.push({ x: (x + (Math.random() - .5) * w) / 2, y: y / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 25, life: 1, d: .7 + Math.random() * .9, s: 1.4 + Math.random() * 3.4, sp: amber && Math.random() < .7 ? AMB : SIL }); }
      },
      shoot(x, y, ang = 2.7, len = 300, dur = 1) { streaks.push({ x: x / 2, y: y / 2, dx: Math.cos(ang), dy: Math.sin(ang), v: 520, l: len / 2, life: 0, dur }); },
      draw(t) {
        let dt = t - last; last = t; if (!(dt > 0) || dt > .1) dt = .016;
        g.clearRect(0, 0, 960, 540); g.globalCompositeOperation = 'lighter';
        for (const p of amb) {
          p.x += p.vx * dt; p.y += p.vy * dt; if (p.y < -12 || p.x < -12 || p.x > 972) Object.assign(p, mk(false));
          const a = p.a * (.55 + .45 * Math.sin(t * 2.1 + p.ph)) * W.expo; if (a < .01) continue;
          g.globalAlpha = a; g.drawImage(p.sp, p.x - p.s * 2, p.y - p.s * 2, p.s * 4, p.s * 4);
        }
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i]; p.life -= dt / p.d; if (p.life <= 0) { parts.splice(i, 1); continue; }
          p.vx *= .965; p.vy = p.vy * .965 + 30 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          const s = p.s * (.6 + p.life); g.globalAlpha = Math.min(1, p.life * 1.4); g.drawImage(p.sp, p.x - s * 2, p.y - s * 2, s * 4, s * 4);
        }
        for (let i = streaks.length - 1; i >= 0; i--) {
          const k = streaks[i]; k.life += dt; const u = k.life / k.dur; if (u >= 1) { streaks.splice(i, 1); continue; }
          const hx = k.x + k.dx * k.v * k.life, hy = k.y + k.dy * k.v * k.life, tx = hx - k.dx * k.l, ty = hy - k.dy * k.l;
          const gr = g.createLinearGradient(hx, hy, tx, ty); gr.addColorStop(0, `rgba(255,255,255,${Math.sin(u * Math.PI)})`); gr.addColorStop(1, 'rgba(180,200,255,0)');
          g.globalAlpha = 1; g.strokeStyle = gr; g.lineWidth = 1.6; g.beginPath(); g.moveTo(hx, hy); g.lineTo(tx, ty); g.stroke();
        }
        g.globalAlpha = 1;
      },
    };
    return api;
  })();

  /* ---------------- chữ "Cảm ơn" bằng hạt (kết) ---------------- */
  const dustC = $('#dust'), D = { u: 1, set: null, cb: null };
  function buildDust() {
    if (D.set || !window.CatBui) return;
    try {
      D.cb = new CatBui(dustC, { step: 3 });
      D.set = D.cb.fromText('Cảm ơn', { font: '700 260px "Cormorant Garamond", Georgia, serif', x: 960, y: 560, gradient: [[0, '#fff8e8'], [.5, '#f6efdc'], [1, '#ffb85c']] });
    } catch (e) { console.warn('Không dựng được chữ hạt:', e); }
  }

  /* ---------------- khung hình ---------------- */
  const ship = $('#ship'), shipG = $('#shipG'), lamps = $('#lamps'), flare = $('#flare');
  function frame() {
    const t = gsap.ticker.time;
    const s = W.shipS, yw = (1 - (W.hor - W.shipY)) * 1080;
    ship.style.transform = `translate(${(W.shipX - 200 * s).toFixed(1)}px,${(yw - 262 * s).toFixed(1)}px) scale(${s.toFixed(4)})`;
    ship.style.opacity = (W.shipV * W.expo).toFixed(3);
    shipG.setAttribute('transform', `translate(0 ${(Math.sin(t * 1.3) * 2.2).toFixed(2)}) rotate(${(Math.sin(t * .9) * 1.4).toFixed(2)} 200 262)`);
    const fl = .74 + .12 * Math.sin(t * 11.3) + .1 * Math.sin(t * 6.7 + 1.3) + .04 * Math.sin(t * 23.1);
    lamps.setAttribute('opacity', (Math.min(1, .55 + .45 * W.warm) * fl).toFixed(3));
    flare.style.transform = `translate(${(W.mx * 1920).toFixed(1)}px,${((1 - (W.hor + W.ma)) * 1080).toFixed(1)}px) scaleX(${W.flS.toFixed(3)})`;
    if (gl) {
      gl.viewport(0, 0, seaC.width, seaC.height);
      gl.uniform2f(U.uRes, seaC.width, seaC.height); gl.uniform1f(U.uTime, t);
      gl.uniform1f(U.uHor, W.hor); gl.uniform3f(U.uMoon, W.mx, W.ma, W.mr);
      gl.uniform1f(U.uWarm, W.warm); gl.uniform1f(U.uExpo, W.expo); gl.uniform1f(U.uFlash, W.flash);
      gl.uniform3f(U.uShip, W.shipX / 1920, W.hor - W.shipY, W.shipV);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (D.set && D.u < 1) D.cb.draw([{ set: D.set, u: D.u }], [.15, -1]);
    if (P.on) drawPortal();
    G.draw(t);
  }

  /* ---------------- chuẩn bị chữ ---------------- */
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
  const title = $('#title');
  function prepText() {
    $$('.para, .qtext, .cv-epi').forEach(splitWords);
    const tt = title.textContent;
    title.setAttribute('aria-label', tt);
    title.innerHTML = tt.split(' ').map((w) => `<span class="wd" aria-hidden="true">${[...w].map((c) => `<span class="ch">${c}</span>`).join('')}</span>`).join(' ');
  }

  /* ---------------- cổng chữ số (phóng xuyên qua) ---------------- */
  // vẽ bằng canvas 2D: phủ nền tối rồi khoét chữ số (destination-out); phóng to quanh một điểm nằm trong nét chữ
  const portal = $('#portal'), pg = portal.getContext('2d'), glyphs = {};
  const PFONT = '700 980px "Cormorant Garamond", Georgia, serif';
  const P = { on: 0, num: '4', base: 540, s: 1, r: 0, ox: 960, oy: 540, dash: 1 };   // dash: 1 = viền chưa vẽ, 0 = vẽ xong
  function drawPortal() {
    pg.setTransform(1, 0, 0, 1, 0, 0); pg.clearRect(0, 0, 1920, 1080);
    const gp = glyphs[P.num]; if (!gp) return;
    pg.translate(P.ox, P.oy); pg.rotate(P.r * Math.PI / 180); pg.scale(P.s, P.s); pg.translate(-P.ox, -P.oy);
    pg.drawImage(gp.img, 0, 0);
    if (P.dash < 1 && P.s < 3) {
      pg.font = PFONT; pg.textAlign = 'center'; pg.textBaseline = 'alphabetic';
      pg.setLineDash([4200, 4200]); pg.lineDashOffset = 4200 * P.dash; pg.lineWidth = 3 / P.s; pg.strokeStyle = 'rgba(246,239,220,.9)';
      pg.strokeText(P.num, 960, P.base); pg.setLineDash([]);
    }
  }
  function glyph(num) {
    if (glyphs[num]) return glyphs[num];
    // tấm phủ tối có khoét chữ số, vẽ sẵn một lần; khi phóng to chỉ việc vẽ lại ảnh này (nhẹ)
    const img = document.createElement('canvas'); img.width = 1920; img.height = 1080; const ig = img.getContext('2d');
    ig.font = PFONT; ig.textAlign = 'center'; ig.textBaseline = 'alphabetic';
    const m = ig.measureText(num), base = 540 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    const gr = ig.createLinearGradient(0, 0, 0, 1080); gr.addColorStop(0, '#040916'); gr.addColorStop(1, '#0a1630');
    ig.fillStyle = gr; ig.fillRect(0, 0, 1920, 1080);
    ig.globalCompositeOperation = 'destination-out'; ig.fillStyle = '#000'; ig.fillText(num, 960, base);
    // tìm điểm nét dày nhất: phân tích trên ảnh 1/4 kích thước cho nhanh
    const Q = 4, w = 480, h = 270, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.font = '700 245px "Cormorant Garamond", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#fff'; g.fillText(num, 240, base / Q);
    const d = g.getImageData(0, 0, w, h).data, on = (x, y) => d[(y * w + x) * 4 + 3] > 128;
    const hr = new Uint16Array(w * h), vr = new Uint16Array(w * h);
    for (let y = 0; y < h; y++) { let x = 0; while (x < w) { if (!on(x, y)) { x++; continue; } let e = x; while (e < w && on(e, y)) e++; for (let k = x; k < e; k++) hr[y * w + k] = e - x; x = e; } }
    for (let x = 0; x < w; x++) { let y = 0; while (y < h) { if (!on(x, y)) { y++; continue; } let e = y; while (e < h && on(x, e)) e++; for (let k = y; k < e; k++) vr[k * w + x] = e - y; y = e; } }
    let best = { s: 0, x: 240, y: 135 };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = Math.min(hr[y * w + x], vr[y * w + x]); if (v > best.s) best = { s: v, x, y }; }
    return (glyphs[num] = { base, img, x: best.x * Q, y: best.y * Q, s: best.s * Q });
  }
  function portalIn(tl, at, num) {
    const gp = glyph(num);
    const zoom = Math.min(60, Math.max(14, Math.ceil(2400 / Math.max(20, gp.s))));
    P.num = num; P.base = gp.base;
    tl.set(P, { on: 1, s: 1.35, r: -5, ox: 960, oy: 540, dash: 1 }, at)
      .set(portal, { visibility: 'visible', opacity: 0 }, at)
      .to(portal, { opacity: 1, duration: .35, ease: 'power1.out' }, at)
      .to(P, { s: 1, r: 0, duration: 1.0, ease: 'expo.out' }, at)
      .to(P, { dash: 0, duration: 1.2, ease: 'power2.inOut' }, at + .05)
      .set(P, { ox: gp.x, oy: gp.y }, at + 1.15)
      .to(P, { s: zoom, duration: .8, ease: 'power4.in' }, at + 1.15)
      .set(portal, { visibility: 'hidden' }, at + 1.95)
      .set(P, { on: 0 }, at + 1.95);
    return at + 1.95;
  }

  /* ---------------- hiệu ứng dùng chung ---------------- */
  const flashEl = $('#flash'), leak = $('#leak'), hint = $('#hint');
  function flashAt(tl, at, peak = .5) {
    tl.fromTo(flashEl, { opacity: 0 }, { opacity: peak, duration: .07, ease: 'power1.in', immediateRender: false }, at)
      .to(flashEl, { opacity: 0, duration: .7, ease: 'power2.out' }, at + .07);
  }
  function shake(tl, at, amp = 16, n = 8) {
    tl.fromTo(cam, { scale: 1.045 }, { scale: 1, duration: .8, ease: 'expo.out', immediateRender: false }, at);
    for (let i = 0; i < n; i++) { const k = 1 - i / n; tl.to(cam, { x: (Math.random() * 2 - 1) * amp * k, y: (Math.random() * 2 - 1) * amp * .7 * k, duration: .045, ease: 'none' }, at + i * .045); }
    tl.to(cam, { x: 0, y: 0, duration: .08 }, at + n * .045);
  }
  function leakSweep(tl, at, dur = 2.4) {
    tl.fromTo(leak, { x: -900, opacity: 0 }, { x: 2300, duration: dur, ease: 'power1.inOut', immediateRender: false }, at)
      .to(leak, { opacity: .6, duration: dur / 2, yoyo: true, repeat: 1, ease: 'sine.inOut' }, at);
  }
  function wordsIn(tl, root, at, amount) {
    const ws = $$('.w', root); if (!ws.length) return at;
    const a = amount ?? Math.min(1.5, ws.length * .02);
    tl.fromTo(ws, { opacity: 0, top: 26, filter: 'blur(10px)' }, { opacity: 1, top: 0, filter: 'blur(0px)', duration: .6, ease: 'power3.out', stagger: { amount: a }, clearProps: 'filter,top' }, at);
    return at + a + .6;
  }
  const cam0 = (i) => Object.assign({}, CAM[i]);

  /* ---------------- trạng thái "đã hiện xong" của từng slide ---------------- */
  function settle(s) {
    gsap.set($$('*', s), { clearProps: 'all' });
    const qi = $$('.para i', s); if (qi.length) gsap.set(qi, { '--u': '100%' });
    gsap.set(s, { visibility: 'visible' });
  }
  function hideAll(except) { slides.forEach((s) => { if (s !== except) gsap.set(s, { visibility: 'hidden' }); }); }

  /* ---------------- vào slide ---------------- */
  function enterCover(tl, s, at, full) {
    const chs = $$('.ch', s), r = (sel) => $$(sel, s);
    let t;
    tl.set(s, { visibility: 'visible' }, at);
    if (full) {
      Object.assign(W, cam0(0), { hor: -.75, expo: 0, shipX: 2300, shipV: 0, flS: 0 });
      tl.to(W, { expo: 1, duration: 1.6, ease: 'power1.out' }, at)
        .to(W, { hor: CAM[0].hor, duration: 3.0, ease: 'power3.inOut' }, at + .2)
        .fromTo(W, { flS: 0 }, { flS: 1, duration: 1, ease: 'expo.out', immediateRender: false }, at + 2.25)
        .fromTo(flare, { opacity: 0 }, { opacity: 1, duration: .2 }, at + 2.25)
        .to(flare, { opacity: 0, duration: 1.3, ease: 'power2.in' }, at + 2.6);
      flashAt(tl, at + 2.3, .22);
      t = at + 2.45;
    } else {
      tl.to(W, Object.assign(cam0(0), { duration: 1.3, ease: 'power3.inOut' }), at);
      t = at + .1;
    }
    tl.to(W, { shipX: CAM[0].shipX, shipV: 1, duration: full ? 4 : 1.3, ease: 'power2.out' }, full ? at + 2.4 : at);
    tl.fromTo(r('.cv-han'), { clipPath: 'inset(0% 100% 0% 0%)', opacity: 1 }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .9, ease: 'power2.inOut' }, t);
    tl.fromTo(chs, { opacity: 0, scale: 2.8, y: -30, filter: 'blur(18px)' }, { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)', duration: .75, ease: 'expo.out', stagger: .055, clearProps: 'filter' }, t + .35);
    const land = t + .35 + .055 * (chs.length - 1) + .28;
    tl.fromTo(title, { '--ca': 22 }, { '--ca': 0, duration: .9, ease: 'power3.out' }, land);
    shake(tl, land, 14, 7); flashAt(tl, land, .26);
    tl.call(() => { const b = title.getBoundingClientRect(), st = stage.getBoundingClientRect(), k = st.width / 1920; G.burst((b.left - st.left + b.width / 2) / k, (b.top - st.top + b.height / 2) / k, 90, true, 620, b.width / k); }, null, land);
    tl.fromTo(r('.cv-rule'), { scaleX: 0 }, { scaleX: 1, duration: .9, ease: 'expo.inOut' }, land + .1)
      .fromTo(r('.cv-author'), { opacity: 0, letterSpacing: '1.1em' }, { opacity: 1, letterSpacing: '.32em', duration: 1.2, ease: 'expo.out' }, land + .2);
    wordsIn(tl, r('.cv-epi')[0], land + .45, .9);
    tl.fromTo(r('.cv-chips span'), { opacity: 0, y: 26, scale: .7 }, { opacity: 1, y: 0, scale: 1, duration: .6, ease: 'back.out(2.2)', stagger: .1 }, land + 1.1)
      .fromTo(r('.han-cols span'), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power2.inOut', stagger: .12 }, land + .3);
    leakSweep(tl, land + .5);
    tl.data.block = land + 1.4;
  }

  function enterQ(tl, s, at, i, dir) {
    let t = at + .1;
    tl.to(W, Object.assign(cam0(i), { duration: 1.9, ease: 'power3.inOut' }), at);
    if (dir > 0) {
      t = portalIn(tl, at, s.dataset.num);
      flashAt(tl, t - .1, .5); shake(tl, t - .05, 18, 8);
      tl.call(() => G.burst(960, 540, 110, true, 900), null, t - .05);
    }
    tl.set(s, { visibility: 'visible' }, t - .08);
    tl.fromTo($('.ghost', s), { opacity: 0, scale: 1.7 }, { opacity: 1, scale: 1, duration: 1.3, ease: 'expo.out' }, t - .08);
    const e = wordsIn(tl, s, t + .05, 1.0);
    const b = $('.qtext b', s);
    if (b) tl.fromTo(b, { '--ca': 18 }, { '--ca': 0, duration: .8, ease: 'power3.out' }, t + .1);
    tl.data.block = e - .2;
  }

  function enterContent(tl, s, at, i) {
    const p = $('.panel', s), side = s.classList.contains('right') ? 1 : -1;
    tl.to(W, Object.assign(cam0(i), { duration: 1.5, ease: 'power3.inOut' }), at - .25);
    tl.set(s, { visibility: 'visible' }, at);
    tl.fromTo(p, { opacity: 0, x: side * 220, rotationY: -side * 18, transformPerspective: 1800 }, { opacity: 1, x: 0, rotationY: 0, duration: 1.05, ease: 'expo.out' }, at)
      .fromTo(p, { '--g': '-110%' }, { '--g': '110%', duration: 1.4, ease: 'power2.inOut' }, at + .2)
      .fromTo(p, { '--top': 0 }, { '--top': .6, duration: 1, ease: 'power2.out' }, at + .3);
    const e = wordsIn(tl, s, at + .3);
    const qs = $$('.para i', s), bs = $$('.para b', s);
    if (qs.length) tl.fromTo(qs, { '--u': '0%' }, { '--u': '100%', duration: .55, ease: 'power2.inOut', stagger: .14 }, e - .35);
    if (bs.length) tl.fromTo(bs, { '--gl': 0 }, { '--gl': 1, duration: .35, yoyo: true, repeat: 1, ease: 'sine.inOut', stagger: .1, immediateRender: false }, e - .45);
    tl.call(() => { const r = p.getBoundingClientRect(), st = stage.getBoundingClientRect(), k = st.width / 1920; G.burst((r.left - st.left) / k + (side < 0 ? r.width / k : 0), (r.top - st.top) / k + 40, 26, true, 380); }, null, at + .5);
    tl.data.block = e - .3;
  }

  function enterEnd(tl, s, at, i) {
    const r = (sel) => $$(sel, s);
    buildDust();
    tl.to(W, Object.assign(cam0(i), { duration: 3.0, ease: 'power2.inOut' }), at - .2);
    tl.set(s, { visibility: 'visible' }, at);
    tl.set(dustC, { visibility: 'visible' }, at + .3)
      .fromTo(D, { u: 1 }, { u: 0, duration: 2.6, ease: 'power2.out', immediateRender: false }, at + .3);
    const land = at + 2.6;
    flashAt(tl, land, .2); shake(tl, land, 8, 6);
    tl.call(() => G.burst(960, 560, 120, true, 700, 700), null, land);
    tl.fromTo(r('.end-sub'), { opacity: 0, letterSpacing: '.6em', filter: 'blur(10px)' }, { opacity: 1, letterSpacing: '.14em', filter: 'blur(0px)', duration: 1.4, ease: 'expo.out', clearProps: 'filter' }, land + .1)
      .fromTo(r('.end-han'), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'power2.inOut' }, at + 1.6)
      .fromTo(r('.end-pa'), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'power2.inOut' }, at + 2.1)
      .fromTo(r('.end-credit'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }, land + .5);
    leakSweep(tl, land + .3, 2.8);
    [[1500, 120, 2.75], [1100, 70, 2.8], [700, 160, 2.6]].forEach(([x, y, a], k) => tl.call(() => G.shoot(x, y, a, 320, 1.1), null, at + 1.4 + k * 1.3));
    tl.data.block = land + .4;
  }

  /* ---------------- rời slide ---------------- */
  function exitSlide(tl, s, dir) {
    const k = s.dataset.kind, ws = $$('.w', s);
    if (ws.length) tl.to(ws, { opacity: 0, top: -22, filter: 'blur(8px)', duration: .32, ease: 'power2.in', stagger: { amount: .2 } }, 0);
    const p = $('.panel', s);
    if (p) tl.to(p, { opacity: 0, x: (s.classList.contains('right') ? 1 : -1) * 140, duration: .45, ease: 'power2.in' }, .12);
    const gh = $('.ghost', s);
    if (gh) tl.to(gh, { opacity: 0, scale: 1.25, duration: .45, ease: 'power2.in' }, 0);
    if (k === 'cover') tl.to($$('.cv-han, .cv-title, .cv-rule, .cv-author, .cv-chips, .han-cols', s), { opacity: 0, y: -30, duration: .45, stagger: .04, ease: 'power2.in' }, 0);
    if (k === 'end') {
      tl.to(D, { u: 1, duration: .9, ease: 'power2.in' }, 0).set(dustC, { visibility: 'hidden' }, .9)
        .to($$('.end-sub, .end-han, .end-pa, .end-credit', s), { opacity: 0, duration: .4 }, 0);
    }
    tl.set(s, { visibility: 'hidden' }, k === 'end' ? .9 : .6);
    return k === 'end' ? .7 : .45;
  }

  /* ---------------- điều hướng ---------------- */
  let cur = -1, tl = null;
  function go(i, dir = 1, instant = false) {
    if (i < 0 || i >= N || i === cur) return;
    const from = cur >= 0 ? slides[cur] : null, to = slides[i];
    cur = i; hud();
    if (tl) { tl.progress(1); tl.kill(); tl = null; }
    gsap.set(portal, { visibility: 'hidden' }); P.on = 0;
    if (instant || STILL) {
      hideAll(to);
      Object.assign(W, cam0(i), { expo: 1, flS: 0 });
      gsap.set(cam, { clearProps: 'all' }); gsap.set([flashEl, leak, flare], { opacity: 0 });
      settle(to);
      if (to.dataset.kind === 'end') { buildDust(); D.u = 0; gsap.set(dustC, { visibility: 'visible' }); } else { D.u = 1; gsap.set(dustC, { visibility: 'hidden' }); }
      return;
    }
    tl = gsap.timeline({ onComplete: () => { tl = null; } });
    tl.data = { block: 0 };
    const at = from ? exitSlide(tl, from, dir) : 0;
    const k = to.dataset.kind;
    if (dir < 0 || RM) {
      // lùi lại: hiện ngay trạng thái đầy đủ, chỉ mờ dần vào
      settle(to); gsap.set(to, { visibility: 'hidden' });
      tl.to(W, Object.assign(cam0(i), { duration: 1.1, ease: 'power2.inOut' }), 0).set(to, { visibility: 'visible' }, at);
      const parts = $$('.panel, .ghost, .qtext, .cv, .han-cols, .end-sub, .end-han, .end-pa, .end-credit', to);
      tl.fromTo(parts, { opacity: 0 }, { opacity: 1, duration: .5, ease: 'power1.out', stagger: .05 }, at);
      if (k === 'end') { buildDust(); tl.set(dustC, { visibility: 'visible' }, at).fromTo(D, { u: 1 }, { u: 0, duration: 1.2, ease: 'power2.out', immediateRender: false }, at); }
      tl.data.block = at + .3;
      return;
    }
    if (k === 'cover') enterCover(tl, to, at, false);
    else if (k === 'q') enterQ(tl, to, at, i, dir);
    else if (k === 'c') enterContent(tl, to, at, i);
    else enterEnd(tl, to, at, i);
  }
  function nav(d) {
    hideHint();
    if (tl && tl.isActive() && tl.time() < tl.data.block) { tl.progress(1); return; }   // bấm khi đang chạy hiệu ứng: hiện xong ngay
    go(cur + d, d);
  }
  function intro() {
    hideAll();
    if (RM) { cur = -1; go(0, -1); return; }   // người dùng bật "giảm chuyển động": hiện bìa nhẹ nhàng, không rung, không loé
    cur = 0; hud();
    tl = gsap.timeline({ onComplete: () => { tl = null; } }); tl.data = { block: 0 };
    enterCover(tl, slides[0], 0, true);
    gsap.to(hint, { opacity: 1, duration: .6, delay: 7.2 });
    gsap.to(hint, { opacity: 0, duration: .6, delay: 12 });
  }
  function replay() {
    const i = cur; if (tl) { tl.progress(1); tl.kill(); tl = null; }
    gsap.set(slides[i], { visibility: 'hidden' }); cur = -1;
    if (i === 0) intro(); else go(i, 1);
  }
  function hideHint() { gsap.killTweensOf(hint); gsap.to(hint, { opacity: 0, duration: .3 }); }

  /* ---------------- thanh điều khiển ---------------- */
  const hudEl = $('#hud'), barFill = $('#barFill'), count = $('#count');
  const pad = (n) => String(n).padStart(2, '0');
  function hud() { barFill.style.width = `${(cur / (N - 1)) * 100}%`; count.textContent = `${pad(cur + 1)} / ${pad(N)}`; }
  let hudT = 0;
  function pokeHud() { hudEl.classList.add('show'); clearTimeout(hudT); hudT = setTimeout(() => hudEl.classList.remove('show'), 2600); }
  addEventListener('mousemove', pokeHud);
  function fullscreen() {
    const d = document;
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else { const e = d.documentElement; (e.requestFullscreen || e.webkitRequestFullscreen)?.call(e); }
  }
  $('#bPrev').addEventListener('click', () => nav(-1));
  $('#bNext').addEventListener('click', () => nav(1));
  $('#bFs').addEventListener('click', fullscreen);
  hudEl.addEventListener('pointerdown', (e) => e.stopPropagation());
  hudEl.addEventListener('pointerup', (e) => e.stopPropagation());

  addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    const k = e.key, onBtn = e.target.tagName === 'BUTTON';
    if (['ArrowRight', 'PageDown', 'ArrowDown'].includes(k) || (!onBtn && (k === ' ' || k === 'Enter'))) { e.preventDefault(); nav(1); }
    else if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].includes(k)) { e.preventDefault(); nav(-1); }
    else if (k === 'Home') { e.preventDefault(); go(0, -1); }
    else if (k === 'End') { e.preventDefault(); go(N - 1, 1); }
    else if (k === 'f' || k === 'F') fullscreen();
    else if (k === 'r' || k === 'R') replay();
  });
  const vp = $('#vp'); let down = null;
  vp.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
  vp.addEventListener('pointerup', (e) => {
    if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { nav(dx < 0 ? 1 : -1); return; }
    const r = stage.getBoundingClientRect();
    nav((e.clientX - r.left) / r.width < .3 ? -1 : 1);
  });

  /* ---------------- khởi động ---------------- */
  async function boot() {
    const fontsReady = document.fonts ? Promise.all([
      document.fonts.load('700 100px "Cormorant Garamond"', 'Cảm ơn 456'),
      document.fonts.load('italic 600 40px "Cormorant Garamond"', 'ạ'),
      document.fonts.load('400 33px "Be Vietnam Pro"', 'ạ'),
      document.fonts.load('900 60px "Noto Serif TC"', '洋婦行'),
    ]).then(() => document.fonts.ready) : Promise.resolve();
    await Promise.race([fontsReady, new Promise((r) => setTimeout(r, 3500))]);
    prepText();
    ['4', '5', '6'].forEach(glyph);
    gsap.ticker.add(frame);
    const h = parseInt(location.hash.slice(1), 10) - 1;
    if (STILL || (h > 0 && h < N)) go(h >= 0 && h < N ? h : 0, 1, true);
    else intro();
    window.__deck = { go, nav, replay, n: N, get cur() { return cur; }, get busy() { return !!(tl && tl.isActive()); }, get tl() { return tl; }, ready: true };
  }
  boot();
})();
