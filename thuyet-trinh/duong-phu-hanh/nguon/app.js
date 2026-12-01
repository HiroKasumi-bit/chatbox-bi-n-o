/* Dương phụ hành · bộ slide "Đêm trăng trên biển" (bản 3: tranh thật thế kỷ 18–19 + ảnh thật, khớp từng câu trả lời).
 * - Mỗi slide khai báo các "khung tranh" (frame): tranh nào, khung ở đâu, nhìn vào chi tiết nào, chú thích gì.
 * - Khung cùng tên ở hai slide liền nhau sẽ biến hình (morph) từ chỗ cũ sang chỗ mới, như Smart Animate / Morph.
 * - "tour": khi câu thơ trích dẫn thứ q hiện ra trong bài, khung lia tới đúng chi tiết đó và đổi chú thích.
 * - Chữ của Doc tách theo từ (không đổi kí tự), hiện theo từng dòng. Số câu 4 → 5 → 6 lăn như đồng hồ đo.
 */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stage = $('#stage'), slides = $$('.slide'), N = slides.length, FRBOX = $('#frames');
  const STILL = new URLSearchParams(location.search).has('still');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (STILL) stage.classList.add('still');
  gsap.ticker.lagSmoothing(0);
  function fit() { stage.style.setProperty('--k', Math.min(innerWidth / 1920, innerHeight / 1080)); }
  addEventListener('resize', fit); fit();

  /* ---------------- hình, thơ, chú thích ---------------- */
  const IMG = {};
  const KEYS = ['passing', 'calcutta', 'lastevening', 'redcliff', 'wind', 'landing', 'fire', 'singapore', 'halong', 'moonsea', 'moon'];
  const FILT = { halong: 'sepia(.35) hue-rotate(180deg) saturate(1.25) brightness(.55) contrast(1.28)' };   // ảnh ngày → đêm trăng
  // Nguyên tác chữ Hán + phiên âm (đối chiếu Thi viện)
  const POEM = [
    ['西洋少婦衣如雪', 'Tây Dương thiếu phụ y như tuyết'],
    ['獨憑郎肩坐清月', 'Độc bằng lang kiên toạ thanh nguyệt'],
    ['卻望南船燈火明', 'Khước vọng Nam thuyền đăng hoả minh'],
    ['把袂喃喃向郎說', 'Bả duệ nam nam hướng lang thuyết'],
    ['一碗醍醐手懶持', 'Nhất uyển đề hồ thủ lãn trì'],
    ['夜寒無那海風吹', 'Dạ hàn vô ná hải phong xuy'],
    ['翻身更倩郎扶起', 'Phiên thân cánh thiến lang phù khởi'],
    ['豈識南人有別離', 'Khởi thức Nam nhân hữu biệt ly!'],
  ];
  const ART = {
    passing: 'Ivan Aivazovsky · Passing Ship on a Moonlit Night · 1868',
    calcutta: 'James Tissot · The Gallery of HMS Calcutta (Portsmouth) · khoảng 1876',
    lastevening: 'James Tissot · The Last Evening · 1873',
    redcliff: 'Hoàng Thận · Đêm du Xích Bích · 1759',
    wind: 'Ivan Aivazovsky · A Moonlit Night at Sea · 1885',
    landing: 'Ivan Aivazovsky · Moonlit Landing · 1895',
    fire: 'Ivan Aivazovsky · Moonlit Night · thập niên 1850',
    singapore: 'Le Breton & Bayot · Rade de Sincapour · 1846',
    halong: 'Ảnh: thuyền buồm, vịnh Hạ Long (aschaf)',
    moonsea: 'Ảnh: biển Andaman đêm trăng (V. Argenberg)',
  };
  function capHTML(c) {
    if (!c) return '';
    let h = '';
    if (c.t) h += `<span class="ct">${c.t}</span>`;
    if (c.l != null) h += `<span class="ch" lang="zh-Hant">${POEM[c.l][0]}</span><span class="cp">${POEM[c.l][1]}</span>`;
    if (c.a) h += `<span class="ca">${ART[c.a]}</span>`;
    return h;
  }

  /* ---------------- cấu hình từng slide ----------------
   * Khung: { id, ph (tranh), F [x0,y0,x1,y1] (0–1 trên màn hình), P (điểm của tranh), Q (đặt P ở đâu trong khung), s (độ phóng),
   *          cap {l: dòng thơ, a: tranh, t: chữ ngắn}, in: kiểu xuất hiện }
   * tour: [{ q: thứ tự câu trích trong slide | ln: thứ tự dòng, id, ph, P, s, cap }] */
  const FULL = [0, 0, 1, 1], PR = [.56, 0, 1, 1], PL = [0, 0, .44, 1], QF = [.555, .1, .945, .9];
  const tile = (c, r) => { const gx = 8 / 1920, gy = 8 / 1080, w = (.44 - gx) / 2, h = (1 - 2 * gy) / 3; return [c * (w + gx), r * (h + gy), c * (w + gx) + w, r * (h + gy) + h]; };
  const SC = [
    { // 1 bìa: tranh biển đêm trăng
      frames: [{ id: 'cv', ph: 'passing', F: FULL, P: [.575, .32], Q: [.66, .25], s: 1.15, cap: { a: 'passing' }, capPos: 'br' }], scrim: 'L' },
    { // 2 câu 4: thiếu phụ phương Tây (Tissot) – cái nhìn nhà Nho phương Đông (Hoàng Thận)
      frames: [
        { id: 'A', ph: 'calcutta', F: [.545, .1, .79, .9], P: [.72, .42], Q: [.5, .45], s: 1, cap: { l: 0, a: 'calcutta' }, in: 'rise' },
        { id: 'B', ph: 'redcliff', F: [.805, .1, .955, .9], P: [.5, .75], Q: [.5, .6], s: 1, cap: { a: 'redcliff' }, small: true, in: 'rise', delay: .18 }],
      num: { d: 0, big: true } },
    { // 3 nhà Nho: quan sát khách quan từng chi tiết
      frames: [{ id: 'A', ph: 'calcutta', F: PR, P: [.6, .4], Q: [.5, .45], s: 1.1, cap: { a: 'calcutta' } }],
      tour: [
        { q: 0, id: 'A', ph: 'calcutta', P: [.71, .45], s: 1.6, cap: { l: 0, a: 'calcutta' } },
        { q: 1, id: 'A', ph: 'lastevening', P: [.71, .55], s: 1.9, cap: { l: 1, a: 'lastevening' } },
        { q: 2, id: 'A', ph: 'lastevening', P: [.7, .5], s: 2.5, cap: { l: 3, a: 'lastevening' } },
        { q: 3, id: 'A', ph: 'lastevening', P: [.66, .68], s: 1.6, cap: { l: 6, a: 'lastevening' } }],
      num: { d: 0, big: false } },
    { // 4 nhà thơ: sum vầy ấm áp / gió biển lạnh → thuyền Nam, người biệt ly
      frames: [
        { id: 'A', ph: 'lastevening', F: [0, 0, .44, .5], P: [.6, .62], Q: [.5, .5], s: 1.3, cap: { l: 4, a: 'lastevening' } },
        { id: 'C', ph: 'wind', F: [0, .5, .44, 1], P: [.42, .72], Q: [.5, .5], s: 1.3, cap: { l: 5, a: 'wind' }, in: 'wipeU' }],
      tour: [{ q: 1, id: 'C', ph: 'halong', P: [.69, .55], s: 1.7, cap: { l: 7, a: 'halong' } }], uq: [0],
      num: { d: 0, big: false } },
    { // 5 câu 5: người trên bờ trông theo con tàu dưới trăng
      frames: [{ id: 'D', ph: 'landing', F: QF, P: [.3, .62], Q: [.5, .55], s: 1, cap: { l: 7, a: 'landing' }, in: 'rise' }],
      num: { d: 1, big: true } },
    { // 6 tâm trạng: nỗi nhớ quê nhà
      frames: [{ id: 'D', ph: 'landing', F: PR, P: [.24, .78], Q: [.5, .6], s: 2, cap: { l: 7, a: 'landing' } }],
      tour: [{ q: 0, id: 'D', ph: 'landing', P: [.4, .5], s: 2.3, cap: { l: 7, a: 'landing' } }],
      num: { d: 1, big: false } },
    { // 7 ý nghĩa: đối chiếu hai cảnh ngộ Tây – Nam
      frames: [
        { id: 'E', ph: 'lastevening', F: [0, 0, .219, 1], P: [.71, .55], Q: [.5, .5], s: 1, cap: { a: 'lastevening' }, small: true, in: 'slideD' },
        { id: 'F', ph: 'halong', F: [.223, 0, .44, 1], P: [.69, .55], Q: [.5, .5], s: 1, cap: { l: 2, a: 'halong' }, small: true, in: 'slideU' }],
      uq: [0, 1], num: { d: 1, big: false } },
    { // 8 câu 6: chuyến đi mở mang tầm mắt (Hạ Châu)
      frames: [{ id: 'G', ph: 'singapore', F: QF, P: [.5, .56], Q: [.5, .5], s: 1, cap: { a: 'singapore' }, in: 'develop' }],
      num: { d: 2, big: true } },
    { // 9 tâm hồn đa cảm, mong gia đình ấm no, được khai sáng
      frames: [{ id: 'H', ph: 'fire', F: PR, P: [.28, .74], Q: [.5, .55], s: 1.9, cap: { a: 'fire' }, in: 'dawn' }],
      tour: [{ ln: 4, id: 'H', ph: 'fire', P: [.61, .6], s: 1.3, cap: { a: 'fire' } }],
      num: { d: 2, big: false } },
    { // 10 tâm hồn tinh tế + tư tưởng phóng khoáng: mỗi cụm trích một ô chi tiết
      frames: [
        { id: 'T1', ph: 'calcutta', F: tile(0, 0), P: [.72, .45], s: 2.2, cap: { t: 'y như tuyết' }, small: true, in: 'pop', q: 0 },
        { id: 'T2', ph: 'moonsea', F: tile(1, 0), P: [.52, .24], s: 2.6, cap: { t: 'toạ thanh nguyệt' }, small: true, in: 'pop', q: 1 },
        { id: 'T3', ph: 'wind', F: tile(0, 1), P: [.45, .72], s: 2, cap: { t: 'hải phong xuy' }, small: true, in: 'pop', q: 2 },
        { id: 'T4', ph: 'lastevening', F: tile(1, 1), P: [.71, .5], s: 3.1, cap: { t: 'bằng lang kiên' }, small: true, in: 'pop', q: 3 },
        { id: 'T5', ph: 'lastevening', F: tile(0, 2), P: [.36, .31], s: 3, cap: { t: 'bả duệ nam nam' }, small: true, in: 'pop', q: 4 },
        { id: 'T6', ph: 'lastevening', F: tile(1, 2), P: [.7, .7], s: 1.25, cap: { t: 'thiến lang phù khởi' }, small: true, in: 'pop', q: 5 }],
      num: { d: 2, big: false } },
    { // 11 kết: phóng ra từ giữa mặt trăng
      frames: [{ id: 'M', ph: 'moon', F: FULL, P: [.5, .5], Q: [.5, .33], s: .36, cap: null, in: 'zoomOut', bg: '#000' }], scrim: 'E' },
  ];

  /* ---------------- khung tranh ---------------- */
  const FR = {};
  function mkFrame(id) {
    const el = document.createElement('div'); el.className = 'fr';
    const a = new Image(), b = new Image(); a.className = 'a'; b.className = 'b'; a.alt = b.alt = ''; a.decoding = b.decoding = 'async';
    el.append(a, b); FRBOX.append(el);
    const cap = document.createElement('div'); cap.className = 'cap'; FRBOX.append(cap);
    const f = { id, el, a, b, cap, st: { F: [0, 0, 1, 1], ph: null, cx: .5, cy: .5, s: 1, ph2: null, cx2: .5, cy2: .5, s2: 1, mix: 0, op: 1, capOp: 1, flt: 'none' }, spec: null };
    FR[id] = f; return f;
  }
  function killFrame(f) { f.el.remove(); f.cap.remove(); delete FR[f.id]; }
  function setPh(img, ph) {
    if (img.dataset.ph === ph) return;
    const m = IMG[ph]; img.dataset.ph = ph; img.src = m.src; img.style.width = m.w + 'px'; img.style.filter = FILT[ph] || '';
  }
  function geo(ph, F, s) {
    const m = IMG[ph], w = (F[2] - F[0]) * 1920, h = (F[3] - F[1]) * 1080, k = Math.max(w / m.w, h / m.h) * s;
    return { m, w, h, k, dw: m.w * k, dh: m.h * k, x0: F[0] * 1920, y0: F[1] * 1080 };
  }
  function place(img, ph, F, cx, cy, s) {
    const g = geo(ph, F, s);
    let l = g.x0 + g.w / 2 - cx * g.dw, t = g.y0 + g.h / 2 - cy * g.dh;
    if (g.dw >= g.w) l = Math.min(g.x0, Math.max(g.x0 + g.w - g.dw, l));   // không lộ mép tranh
    if (g.dh >= g.h) t = Math.min(g.y0, Math.max(g.y0 + g.h - g.dh, t));
    img.style.transform = `translate(${l.toFixed(1)}px,${t.toFixed(1)}px) scale(${g.k.toFixed(5)})`;
  }
  function aimC(ph, F, s, P, Q = [.5, .5]) { const g = geo(ph, F, s); return { cx: P[0] - (Q[0] - .5) * g.w / g.dw, cy: P[1] - (Q[1] - .5) * g.h / g.dh }; }
  function stOf(sp) { return Object.assign({ F: sp.F.slice(), ph: sp.ph, s: sp.s }, aimC(sp.ph, sp.F, sp.s, sp.P, sp.Q)); }
  function render(f) {
    const s = f.st, F = s.F;
    f.el.style.clipPath = `inset(${(F[1] * 1080).toFixed(1)}px ${((1 - F[2]) * 1920).toFixed(1)}px ${((1 - F[3]) * 1080).toFixed(1)}px ${(F[0] * 1920).toFixed(1)}px)`;
    f.el.style.opacity = s.op;
    if (s.flt !== f._flt) { f.el.style.filter = s.flt; f._flt = s.flt; }
    if (s.ph) { setPh(f.a, s.ph); place(f.a, s.ph, F, s.cx, s.cy, s.s); }
    if (s.ph2 && s.mix > 0) { setPh(f.b, s.ph2); place(f.b, s.ph2, F, s.cx2, s.cy2, s.s2); f.b.style.opacity = s.mix; } else f.b.style.opacity = 0;
    if (f.capH === undefined) { f.capH = f.cap.offsetHeight; f.capW = f.cap.offsetWidth; }
    const right = f.spec && f.spec.capPos === 'br';
    const x = right ? F[2] * 1920 - f.capW - 24 : F[0] * 1920 + (f.spec && f.spec.small ? 12 : 22);
    const y = F[3] * 1080 - f.capH - (f.spec && f.spec.small ? 12 : 22);
    f.cap.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    f.cap.style.opacity = f.cap.innerHTML ? (s.op * s.capOp).toFixed(3) : 0;
  }
  function setCap(f, c, small) {
    f.cap.innerHTML = capHTML(c); f.cap.className = 'cap' + (small ? ' sm' : '');
    f.cap.style.maxWidth = Math.max(180, (f.st.F[2] - f.st.F[0]) * 1920 - (small ? 24 : 44)) + 'px';
    f.capH = undefined;
  }

  /* ---------------- chữ: tách từ, nhóm dòng ---------------- */
  function splitWords(root) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), ns = [];
    while (tw.nextNode()) ns.push(tw.currentNode);
    ns.forEach((n) => {
      const fr = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach((p) => {
        if (!p) return;
        if (/^\s+$/.test(p)) fr.append(p);
        else { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; fr.append(s); }
      });
      n.replaceWith(fr);
    });
  }
  function lines(root) {
    const out = []; let last = null;
    $$('.w', root).forEach((w) => { const y = Math.round(w.getBoundingClientRect().top); if (last === null || Math.abs(y - last) > 8) { out.push([]); last = y; } out[out.length - 1].push(w); });
    return out;
  }
  // hiện từng dòng; trả về: lúc xong, và lúc từng câu trích (thẻ <i>) xuất hiện
  function linesIn(tl, root, at, step) {
    const ls = lines(root), idx = new Map();
    ls.forEach((ws, k) => { ws.forEach((w) => idx.set(w, k)); tl.fromTo(ws, { opacity: 0, top: 22 }, { opacity: 1, top: 0, duration: .75, ease: 'power3.out', clearProps: 'top' }, at + k * step); });
    const qt = $$('.para i', root).map((i) => at + (idx.get($('.w', i)) || 0) * step + .15);
    return { end: at + ls.length * step + .75, qt, lt: (n) => at + Math.min(n, ls.length - 1) * step };
  }

  /* ---------------- số câu ---------------- */
  const num = $('#num'), strip = $('#strip'), rule = $('#numRule'), NH = 600;
  const NUMPOS = { big: { x: 96, y: 354, s: .62 }, pr: { x: 116, y: 50, s: .2 }, pl: { x: 936, y: 50, s: .2 } };
  function numTarget(i) {
    const n = SC[i].num; if (!n) return null;
    return Object.assign({ d: n.d }, n.big ? NUMPOS.big : NUMPOS[slides[i].classList.contains('pl') ? 'pl' : 'pr']);
  }
  function numSet(T) {
    if (!T) { gsap.set([num, rule], { opacity: 0 }); return; }
    gsap.set(num, { x: T.x, y: T.y, scale: T.s, opacity: 1, filter: 'blur(0px)' });
    gsap.set(strip, { y: -NH * T.d });
    gsap.set(rule, { x: T.x + 4, y: T.y + NH * T.s + 14, opacity: T.s < .5 ? 1 : 0, scaleX: 1 });
  }
  function numTo(tl, at, A, T, fast) {
    const d = fast ? .55 : 1;
    if (!T) { tl.to([num, rule], { opacity: 0, duration: .4 * d }, at); return; }
    if (A && A.s < .5) tl.to(rule, { scaleX: 0, duration: .3 * d, ease: 'power2.in' }, at);
    if (!A) {
      tl.set(strip, { y: -NH * T.d }, at)
        .fromTo(num, { x: T.x, y: T.y + 30, scale: T.s, opacity: 0, filter: 'blur(26px)' }, { y: T.y, opacity: 1, filter: 'blur(0px)', duration: 1.5 * d, ease: 'power2.out', immediateRender: false }, at);
    } else {
      tl.to(num, { x: T.x, y: T.y, scale: T.s, opacity: 1, filter: 'blur(0px)', duration: 1.1 * d, ease: 'expo.inOut' }, at);
      if (A.d !== T.d) tl.to(strip, { y: -NH * T.d, duration: 1.15 * d, ease: 'expo.inOut' }, at + .35 * d)
        .to(num, { filter: 'blur(5px)', duration: .35 * d, yoyo: true, repeat: 1, ease: 'sine.inOut' }, at + .5 * d);
    }
    if (T.s < .5) tl.fromTo(rule, { x: T.x + 4, y: T.y + NH * T.s + 14, scaleX: 0, opacity: 1 }, { scaleX: 1, duration: .8 * d, ease: 'expo.out', immediateRender: false }, at + .7 * d);
    else tl.to(rule, { opacity: 0, duration: .3 }, at);
  }

  /* ---------------- dựng trạng thái & chuyển cảnh ---------------- */
  const scr = { L: $('#scrimL'), E: $('#scrimE') };
  let drifts = [];
  function startDrift() {
    drifts.forEach((t) => t.kill()); drifts = [];
    if (STILL || RM) return;
    Object.values(FR).forEach((f) => drifts.push(gsap.to(f.st, { s: f.st.s * 1.045, duration: 14 + Math.random() * 4, ease: 'sine.inOut', yoyo: true, repeat: -1 })));
  }
  // trạng thái cuối của slide i (đã đi hết "tour")
  function finalSpecs(i) {
    const c = SC[i], sp = {};
    c.frames.forEach((x) => (sp[x.id] = Object.assign({}, x)));
    (c.tour || []).forEach((t) => Object.assign(sp[t.id], { ph: t.ph, P: t.P, Q: t.Q || [.5, .5], s: t.s, cap: t.cap }));
    return sp;
  }
  function applyInstant(i) {
    const sp = finalSpecs(i);
    Object.values(FR).forEach((f) => { if (!sp[f.id]) killFrame(f); });
    Object.values(sp).forEach((x) => {
      const f = FR[x.id] || mkFrame(x.id);
      f.spec = x; Object.assign(f.st, stOf(x), { ph2: null, mix: 0, op: 1, capOp: 1, flt: 'none' }); f.plan = x.ph;
      f.el.style.background = x.bg || ''; setCap(f, x.cap, x.small);
    });
    Object.entries(scr).forEach(([k, el]) => gsap.set(el, { opacity: SC[i].scrim === k ? 1 : 0 }));
    gsap.set(FRBOX, { opacity: 1 });
    numSet(numTarget(i));
    slides.forEach((s, k) => gsap.set(s, { visibility: k === i ? 'visible' : 'hidden', opacity: 1 }));
    settleSlide(slides[i]);
    const m = marked(i); $$('.para i', slides[i]).forEach((el, q) => gsap.set(el, { '--u': m.has(q) ? '100%' : '0%' }));
  }
  function settleSlide(s) { gsap.set($$('*', s), { clearProps: 'opacity,top,transform,filter,clipPath' }); gsap.set(s, { visibility: 'visible' }); }
  // câu trích được gạch chân khi hình minh hoạ tương ứng xuất hiện
  function marked(i) { const c = SC[i], m = new Set(c.uq || []); (c.tour || []).forEach((t) => t.q !== undefined && m.add(t.q)); c.frames.forEach((x) => x.q !== undefined && m.add(x.q)); return m; }
  function underline(tl, s, q, at) { const el = $$('.para i', s)[q]; if (el) tl.fromTo(el, { '--u': '0%' }, { '--u': '100%', duration: .8, ease: 'power2.inOut', immediateRender: false }, at); }
  function capSwap(tl, f, c, small, at) {
    tl.to(f.st, { capOp: 0, duration: .25 }, at).call(() => setCap(f, c, small), null, at + .26).to(f.st, { capOp: 1, duration: .45 }, at + .3);
  }
  // biến hình một khung tới trạng thái T (cùng tranh: lia/phóng; khác tranh: hoà tan)
  function morph(tl, f, T, at, dur = 1.3, ease = 'expo.inOut') {
    const s = f.st, from = f.plan || s.ph;
    f.plan = T.ph;
    tl.to(s.F, { 0: T.F[0], 1: T.F[1], 2: T.F[2], 3: T.F[3], duration: dur, ease }, at);
    if (T.ph === from) { tl.to(s, { cx: T.cx, cy: T.cy, s: T.s, duration: dur, ease }, at); return; }
    tl.call(() => { Object.assign(s, { ph2: T.ph, cx2: T.cx, cy2: T.cy, s2: T.s * 1.1, mix: 0 }); }, null, at)
      .to(s, { mix: 1, duration: dur * .8, ease: 'power1.inOut' }, at + dur * .1)
      .to(s, { s2: T.s, duration: dur, ease: 'power2.out' }, at + dur * .1)
      .call(() => { Object.assign(s, { ph: T.ph, cx: T.cx, cy: T.cy, s: T.s, mix: 0, ph2: null }); }, null, at + dur * 1.12);
  }
  // khung mới xuất hiện theo kiểu riêng
  function enter(tl, f, sp, at) {
    const T = stOf(sp), s = f.st, kind = RM ? 'fade' : sp.in || 'fade';
    Object.assign(s, T, { ph2: null, mix: 0, op: 0, capOp: 0, flt: 'none' }); f.spec = sp; f.plan = T.ph;
    f.el.style.background = sp.bg || ''; setCap(f, sp.cap, sp.small);
    const F = T.F, cap = () => tl.to(s, { capOp: 1, duration: .6 }, at + .9);
    if (kind === 'rise') { tl.fromTo(s.F, { 1: F[1] + .08, 3: F[3] + .08 }, { 1: F[1], 3: F[3], duration: 1.2, ease: 'expo.out', immediateRender: false }, at).to(s, { op: 1, duration: .6 }, at).fromTo(s, { s: T.s * 1.15 }, { s: T.s, duration: 1.8, ease: 'expo.out', immediateRender: false }, at); }
    else if (kind === 'wipeU') { tl.set(s, { op: 1 }, at).fromTo(s.F, { 1: F[3] }, { 1: F[1], duration: 1.25, ease: 'expo.inOut', immediateRender: false }, at); }
    else if (kind === 'slideD' || kind === 'slideU') {
      const dy = kind === 'slideD' ? -1 : 1;
      tl.set(s, { op: 1 }, at).fromTo(s.F, { 1: F[1] + dy, 3: F[3] + dy }, { 1: F[1], 3: F[3], duration: 1.35, ease: 'expo.inOut', immediateRender: false }, at)
        .fromTo(s, { cy: T.cy - dy * .12 }, { cy: T.cy, duration: 1.6, ease: 'expo.out', immediateRender: false }, at);   // ruột trượt ngược chiều khung
    } else if (kind === 'develop') { tl.set(s, { op: 1, flt: 'brightness(2.2) contrast(0.2)' }, at).to(s, { flt: 'brightness(1) contrast(1)', duration: 2.6, ease: 'power2.out' }, at + .1)
      .call(() => { s.flt = 'none'; }, null, at + 2.75); }
    else if (kind === 'dawn') { tl.set(s, { op: 1, flt: 'brightness(0.1) saturate(0.3)' }, at).to(s, { flt: 'brightness(1) saturate(1)', duration: 3.2, ease: 'power1.inOut' }, at + .1)
      .call(() => { s.flt = 'none'; }, null, at + 3.35); }
    else if (kind === 'zoomOut') { tl.to(s, { op: 1, duration: .5 }, at).fromTo(s, { s: T.s * 8 }, { s: T.s, duration: 3.4, ease: 'expo.out', immediateRender: false }, at); }
    else if (kind === 'pop') {
      const cx = (F[0] + F[2]) / 2, cy = (F[1] + F[3]) / 2, k = .82;
      tl.fromTo(s.F, { 0: cx + (F[0] - cx) * k, 1: cy + (F[1] - cy) * k, 2: cx + (F[2] - cx) * k, 3: cy + (F[3] - cy) * k }, { 0: F[0], 1: F[1], 2: F[2], 3: F[3], duration: .9, ease: 'expo.out', immediateRender: false }, at)
        .to(s, { op: 1, duration: .45 }, at).fromTo(s, { s: T.s * 1.25 }, { s: T.s, duration: 1.4, ease: 'expo.out', immediateRender: false }, at);
      tl.to(s, { capOp: 1, duration: .5 }, at + .45); return;
    } else { tl.to(s, { op: 1, duration: .9 }, at).fromTo(s, { s: T.s * 1.08 }, { s: T.s, duration: 1.8, ease: 'expo.out', immediateRender: false }, at); }
    cap();
  }
  function exitFrame(tl, f, at, k = 0) {
    tl.to(f.st, { op: 0, duration: .5, ease: 'power2.in' }, at + k * .04).to(f.st, { s: f.st.s * 1.06, duration: .5, ease: 'power2.in' }, at + k * .04)
      .call(() => killFrame(f), null, at + .56 + k * .04);
  }
  function scrimTo(tl, at, key, d = .8) { Object.entries(scr).forEach(([n, el]) => tl.to(el, { opacity: key === n ? 1 : 0, duration: d, ease: 'power1.inOut' }, at)); }
  function textOut(tl, s, at = 0) {
    const ws = $$('.w', s);
    if (ws.length) tl.to(ws, { opacity: 0, top: -14, duration: .32, ease: 'power2.in', stagger: { amount: .15 } }, at);
    if (s.dataset.kind === 'cover') tl.to($$('.cv-kick, .cv-title .ln > span, .cv-epi, .cv-foot', s), { opacity: 0, y: -24, duration: .4, stagger: .04, ease: 'power2.in' }, at);
    if (s.dataset.kind === 'end') tl.to($$('.end-title, .end-sub, .end-han, .end-pa, .end-credit', s), { opacity: 0, duration: .35 }, at);
    tl.set(s, { visibility: 'hidden' }, at + .5);
  }

  let cur = -1, tl = null;
  function stopTl() { const t = tl; tl = null; if (t) { t.progress(1); t.kill(); } }
  function newTl() { const t = gsap.timeline({ onComplete: () => { if (tl === t) tl = null; startDrift(); } }); t.data = { block: 0 }; return t; }

  function go(i, dir = 1, instant = false) {
    if (i < 0 || i >= N || i === cur) return;
    const from = cur, to = slides[i], c = SC[i];
    cur = i; hud();
    stopTl(); drifts.forEach((t) => t.kill()); drifts = [];
    Object.values(FR).forEach((f) => { f.plan = f.st.ph; });
    if (instant || STILL) { applyInstant(i); startDrift(); return; }
    tl = newTl();
    const A = from >= 0 ? numTarget(from) : null, NT = numTarget(i);
    if (dir < 0 || RM) {   // lùi: nhanh, gọn, hiện thẳng trạng thái cuối
      tl.to([FRBOX, slides[from]], { opacity: 0, duration: .3, ease: 'power2.in' }, 0);
      numTo(tl, 0, A, NT, true);
      tl.call(() => { applyInstant(i); gsap.set([FRBOX, to], { opacity: 0 }); }, null, .32)
        .to([FRBOX, to], { opacity: 1, duration: .45, ease: 'power1.out' }, .34);
      tl.data.block = .4;
      return;
    }
    if (from >= 0) textOut(tl, slides[from]);
    const k = to.dataset.kind, specs = {};
    c.frames.forEach((x) => (specs[x.id] = x));
    // khung cũ không còn ở slide mới → rời đi
    Object.values(FR).filter((f) => !specs[f.id]).forEach((f, n) => exitFrame(tl, f, .05, n));
    scrimTo(tl, .15, c.scrim);
    const t0 = k === 'q' ? .35 : .25;
    // khung cùng tên → biến hình; khung mới → xuất hiện
    c.frames.forEach((x, n) => {
      const f = FR[x.id];
      if (f) { morph(tl, f, stOf(x), t0, 1.35); if (capHTML(x.cap) !== f.cap.innerHTML) capSwap(tl, f, x.cap, x.small, t0 + .4); f.spec = x; }
      else if (x.q === undefined) enter(tl, mkFrame(x.id), x, t0 + .25 + (x.delay || 0) + n * .05);
    });
    numTo(tl, k === 'q' && !A ? .6 : .2, A, NT);
    if (k === 'end') { enterEnd(tl, to); return; }
    tl.set(to, { visibility: 'visible' }, .9);
    const L = linesIn(tl, to, k === 'q' ? 1.3 : 1.15, k === 'q' ? .09 : .065);
    // ô chi tiết xuất hiện đúng lúc câu trích tương ứng hiện ra
    let tp = -1e9, last = 0;
    c.frames.forEach((x) => {
      if (x.q === undefined) return;
      const when = Math.max((L.qt[x.q] ?? L.end) - .1, tp + .55); tp = when; last = when;
      enter(tl, mkFrame(x.id), x, when); underline(tl, to, x.q, when + .25);
    });
    (c.uq || []).forEach((q) => underline(tl, to, q, (L.qt[q] ?? L.end) + .2));
    // tour: lia tới chi tiết theo câu trích / dòng — mỗi bước cách nhau ít nhất 1,9 s để người xem kịp nhìn
    tp = -1e9;
    (c.tour || []).forEach((t) => {
      const f = FR[t.id], base = t.q !== undefined ? L.qt[t.q] : L.lt(t.ln);
      if (!f || base === undefined) return;
      const when = Math.max(base, tp + 1.9); tp = when; last = when + 1.3;
      const T = stOf(Object.assign({}, f.spec || {}, { F: (specs[t.id] || f.spec).F, ph: t.ph, P: t.P, Q: t.Q, s: t.s }));
      morph(tl, f, T, when - .2, 1.5);
      capSwap(tl, f, t.cap, (specs[t.id] || {}).small, when);
      if (t.q !== undefined) underline(tl, to, t.q, when + .1);
    });
    tl.data.block = Math.max(L.end - .3, last);
    if (k === 'cover') coverText(tl, to, .9);
  }
  function coverText(tl, s, at) {
    const r = (q) => $$(q, s);
    tl.set(s, { visibility: 'visible' }, at)
      .fromTo(r('.cv-title .ln > span'), { yPercent: 105 }, { yPercent: 0, duration: 1.4, ease: 'expo.out' }, at + .2)
      .fromTo(r('.cv-kick'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }, at + .7)
      .fromTo(r('.cv-epi'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out' }, at + 1)
      .fromTo(r('.cv-foot'), { opacity: 0 }, { opacity: 1, duration: 1 }, at + 1.4);
    tl.data.block = Math.max(tl.data.block, at + 1.6);
  }
  function enterEnd(tl, s) {
    const r = (q) => $$(q, s), at = .4;
    tl.set(s, { visibility: 'visible' }, at)
      .fromTo(r('.end-title .ln > span'), { yPercent: 110 }, { yPercent: 0, duration: 1.4, ease: 'expo.out' }, at + 2.1)
      .fromTo(r('.end-sub'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out' }, at + 2.6)
      .fromTo(r('.end-han'), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'power2.inOut' }, at + 2.3)
      .fromTo(r('.end-pa'), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'power2.inOut' }, at + 2.7)
      .fromTo(r('.end-credit'), { opacity: 0 }, { opacity: 1, duration: 1 }, at + 3.3);
    tl.data.block = at + 3;
  }
  function nav(d) {
    hideHint();
    if (tl && tl.time() < tl.data.block) { stopTl(); return; }   // đang chạy: cho hiện xong ngay
    go(cur + d, d);
  }
  function intro() {
    slides.forEach((s) => gsap.set(s, { visibility: 'hidden' }));
    if (RM) { applyInstant(0); cur = 0; hud(); return; }
    cur = 0; hud(); tl = newTl();
    numSet(null); Object.values(scr).forEach((el) => gsap.set(el, { opacity: 0 }));
    const sp = SC[0].frames[0], f = FR[sp.id] || mkFrame(sp.id), T = stOf(sp);
    f.spec = sp; setCap(f, sp.cap, sp.small);
    Object.assign(f.st, T, { cy: Math.max(.3, T.cy - .16), s: T.s * 1.1, op: 0, capOp: 0, ph2: null, mix: 0, flt: 'none' });
    tl.to(f.st, { op: 1, duration: 2.2, ease: 'power1.out' }, 0)
      .to(f.st, { cy: T.cy, s: T.s, duration: 4.2, ease: 'power3.inOut' }, 0)   // máy quay hạ dần từ bầu trời xuống mặt biển
      .to(scr.L, { opacity: 1, duration: 2 }, 1)
      .to(f.st, { capOp: 1, duration: 1 }, 3.4);
    coverText(tl, slides[0], 1.6);
    gsap.to(hint, { opacity: 1, duration: .6, delay: 6 });
    gsap.to(hint, { opacity: 0, duration: .6, delay: 11 });
  }
  function replay() { const i = cur; stopTl(); if (i === 0) { Object.values(FR).forEach(killFrame); intro(); } else { cur = i - 1; go(i, 1); } }

  function frame() { Object.values(FR).forEach(render); }

  /* ---------------- điều khiển ----------------
   * Bấm chuột / chạm ở BẤT KÌ đâu = sang slide (như PowerPoint). Lùi: ←, chuột phải, vuốt sang phải, nút ◀.
   * Nút không giữ tiêu điểm sau khi bấm → dấu cách/Enter sau đó không kích hoạt lại nút. */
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
    if (e.repeat) return;
    const k = e.key;
    if (['ArrowRight', 'PageDown', 'ArrowDown', ' ', 'Enter'].includes(k)) { e.preventDefault(); nav(1); }
    else if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].includes(k)) { e.preventDefault(); nav(-1); }
    else if (k === 'Home') { e.preventDefault(); go(0, -1); }
    else if (k === 'End') { e.preventDefault(); go(N - 1, -1); }
    else if (k === 'f' || k === 'F') fullscreen();
    else if (k === 'r' || k === 'R') replay();
  });
  const vp = $('#vp'); let down = null;
  vp.addEventListener('pointerdown', (e) => { if (e.button === 0 || e.pointerType !== 'mouse') down = { x: e.clientX, y: e.clientY }; });
  vp.addEventListener('pointerup', (e) => {
    if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) nav(dx < 0 ? 1 : -1);
    else if (Math.abs(dx) < 12 && Math.abs(dy) < 12) nav(1);
  });
  vp.addEventListener('contextmenu', (e) => { e.preventDefault(); nav(-1); });

  /* ---------------- khởi động ---------------- */
  function loadImages() {
    return Promise.all(KEYS.map((k) => new Promise((res) => {
      const im = new Image();
      im.onload = () => { IMG[k] = { w: im.naturalWidth, h: im.naturalHeight, src: im.src }; res(); };
      im.onerror = () => { console.warn('Không tải được hình', k); IMG[k] = { w: 1920, h: 1080, src: '' }; res(); };
      im.src = `img/${k}.jpg`;
    })));
  }
  async function boot() {
    const fonts = document.fonts ? Promise.all([
      document.fonts.load('600 100px "Cormorant Garamond"', 'Dương 456'),
      document.fonts.load('italic 600 40px "Cormorant Garamond"', 'ạ'),
      document.fonts.load('400 30px "Be Vietnam Pro"', 'ạ'),
      document.fonts.load('700 60px "Noto Serif TC"', '洋婦行'),
    ]).then(() => document.fonts.ready) : Promise.resolve();
    await Promise.all([loadImages(), Promise.race([fonts, new Promise((r) => setTimeout(r, 3500))])]);
    $$('.para, .qtext').forEach(splitWords);
    gsap.ticker.add(frame);
    const h = parseInt(location.hash.slice(1), 10) - 1;
    if (STILL || (h > 0 && h < N)) go(h >= 0 && h < N ? h : 0, 1, true);
    else intro();
    window.__deck = { go, nav, replay, n: N, get cur() { return cur; }, get tl() { return tl; }, ready: true };
  }
  boot();
})();
