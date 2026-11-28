/* Bộ máy chung cho các demo hiệu ứng.
 * Mỗi demo: <div class="viewport"><div class="stage"> <section class="s">…</section> … </div></div>
 * rồi gọi Stage.init({ id, name, transition(from, to, dir, info) → timeline/Promise, intro(slide), cleanup(slide) }).
 * Phím: → / Space / Enter = tiếp · ← = lùi · R = phát lại · A = tự chạy · I = cách làm · F = toàn màn hình.
 */
(function () {
  const W = 1920, H = 1080;
  const reduced = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const Stage = { index: 0, busy: false, reduced };
  let slides = [], opts = {}, stage, viewport, dotsEl, auto = null, idleTimer = 0, queued = 0;

  function fit() {
    const k = Math.min(innerWidth / W, innerHeight / H);
    stage.style.setProperty('--k', k);
    Stage.scale = k;
  }

  function el(tag, attrs = {}, html = '') {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (html) e.innerHTML = html;
    return e;
  }

  function buildHud() {
    const top = el('div', { class: 'hud hud--top' });
    const back = el('a', { class: 'hud-btn', href: '../index.html#' + (opts.id || ''), 'aria-label': 'Về thư viện' }, '←<span class="hud-lbl"> Thư viện</span>');
    back.addEventListener('click', (e) => {
      // quay lại đúng trang thư viện vừa mở (giữ vị trí cuộn), nếu có
      if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); }
    });
    const title = el('div', { class: 'hud-title' }, `<b>#${opts.id || '--'}</b>${opts.name || document.title}`);
    top.append(back, title);
    const bottom = el('div', { class: 'hud hud--bottom' });
    dotsEl = el('div', { class: 'hud-dots', 'aria-hidden': 'true' });
    slides.forEach(() => dotsEl.append(el('i')));
    const grp = el('div', { class: 'hud-group' });
    const bPrev = el('button', { class: 'hud-btn', type: 'button', 'aria-label': 'Slide trước' }, '‹');
    const bNext = el('button', { class: 'hud-btn', type: 'button', 'aria-label': 'Slide tiếp' }, '›');
    const bReplay = el('button', { class: 'hud-btn', type: 'button', title: 'Phát lại (R)' }, '↻<span class="hud-lbl"> Phát lại</span>');
    const bAuto = el('button', { class: 'hud-btn', type: 'button', title: 'Tự chạy (A)', 'aria-pressed': 'false' }, '▶<span class="hud-lbl"> Tự chạy</span>');
    const bNote = el('button', { class: 'hud-btn', type: 'button', title: 'Cách làm (I)' }, 'ⓘ<span class="hud-lbl"> Cách làm</span>');
    bPrev.onclick = () => Stage.prev();
    bNext.onclick = () => Stage.next();
    bReplay.onclick = () => Stage.replay();
    bAuto.onclick = () => Stage.autoplay(!auto);
    bNote.onclick = () => Stage.note();
    Stage._autoBtn = bAuto;
    grp.append(bPrev, bNext, bReplay, bAuto, bNote);
    bottom.append(dotsEl, grp);
    document.body.append(top, bottom);
    Stage.huds = [top, bottom];

    const tpl = document.getElementById('cach-lam');
    const note = el('aside', { class: 'hud-note', 'aria-label': 'Cách làm hiệu ứng' });
    note.innerHTML = '<button class="hud-btn close" type="button">Đóng ✕</button>' + (tpl ? tpl.innerHTML : '<p>Chưa có ghi chú.</p>');
    note.querySelector('.close').onclick = () => Stage.note(false);
    document.body.append(note);
    Stage.noteEl = note;

    const hint = el('div', { class: 'hud-hint' }, 'Chạm bên phải để tiếp · bên trái để lùi<br>hoặc dùng phím ← →');
    document.body.append(hint);
    Stage.hintEl = hint;
  }

  function markDots() {
    [...dotsEl.children].forEach((d, i) => d.classList.toggle('on', i === Stage.index));
  }

  function wake() {
    Stage.huds && Stage.huds.forEach((h) => h.classList.remove('idle'));
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => Stage.huds.forEach((h) => h.classList.add('idle')), 3500);
  }

  function crossfade(from, to) {
    return gsap.timeline()
      .fromTo(to, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: 'none' })
      .to(from, { autoAlpha: 0, duration: 0.45, ease: 'none' }, 0);
  }

  function defaultCleanup(slide) {
    gsap.set(slide, { clearProps: 'transform,opacity,visibility,clipPath,filter,zIndex' });
    slide.querySelectorAll('.fx').forEach((n) => gsap.set(n, { clearProps: 'all' }));
  }

  async function go(to, dir, instant) {
    if (to < 0 || to >= slides.length || to === Stage.index) return;
    if (Stage.busy) { queued = dir; return; }
    Stage.busy = true;
    const fromIndex = Stage.index, from = slides[fromIndex], toEl = slides[to];
    gsap.killTweensOf(from); gsap.killTweensOf(toEl);
    toEl.classList.add('on');
    Stage.index = to;
    markDots();
    if (!instant) {
      const info = { fromIndex, toIndex: to, stage, W, H };
      const tl = (reduced.matches || !opts.transition) ? crossfade(from, toEl) : opts.transition(from, toEl, dir, info);
      if (tl) await tl;
    }
    from.classList.remove('on');
    (opts.cleanup || defaultCleanup)(from, fromIndex);
    if (instant && opts.settle) opts.settle(toEl, to);
    Stage.busy = false;
    document.dispatchEvent(new CustomEvent('stage:change', { detail: { index: to } }));
    if (queued) { const d = queued; queued = 0; d > 0 ? Stage.next() : Stage.prev(); }
  }

  Stage.next = () => { const n = Stage.index + 1 < slides.length ? Stage.index + 1 : (opts.loop === false ? -1 : 0); if (n >= 0) return go(n, 1); };
  Stage.prev = () => { const n = Stage.index > 0 ? Stage.index - 1 : (opts.loop === false ? -1 : slides.length - 1); if (n >= 0) return go(n, -1); };
  Stage.go = (i, o = {}) => go(i, i > Stage.index ? 1 : -1, !!o.instant);
  Stage.replay = async () => {
    if (Stage.busy) return;
    if (Stage.index === 0) {
      if (opts.intro) { gsap.killTweensOf(slides[0].querySelectorAll('*')); await opts.intro(slides[0], true); }
      else await go(1, 1);
      return;
    }
    const target = Stage.index;
    await go(target - 1, -1, true);
    await go(target, 1);
  };
  Stage.autoplay = (on) => {
    clearInterval(auto); auto = null;
    if (on) { Stage.next(); auto = setInterval(() => { if (!Stage.busy) Stage.next(); }, opts.autoDelay || 3200); }
    Stage._autoBtn && Stage._autoBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  };
  Stage.note = (open) => {
    const o = open === undefined ? !Stage.noteEl.classList.contains('open') : open;
    Stage.noteEl.classList.toggle('open', o);
  };

  Stage.init = (o) => {
    opts = o || {};
    viewport = document.querySelector('.viewport');
    stage = document.querySelector('.stage');
    slides = [...stage.querySelectorAll(':scope > .s')];
    Stage.slides = slides; Stage.el = stage;
    slides[0].classList.add('on');
    buildHud();
    markDots();
    fit();
    addEventListener('resize', fit);

    // chạm / vuốt
    let down = null;
    viewport.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; wake(); });
    viewport.addEventListener('pointerup', (e) => {
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      const swipe = Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy);
      if (swipe) dx < 0 ? Stage.next() : Stage.prev();
      else if (Math.hypot(dx, dy) < 12) (e.clientX < innerWidth * 0.3 ? Stage.prev() : Stage.next());
      down = null;
      Stage.autoplay(false);
    });
    addEventListener('keydown', (e) => {
      wake();
      if (e.target.closest && e.target.closest('input,textarea')) return;
      const k = e.key;
      if (k === 'ArrowRight' || k === ' ' || k === 'PageDown' || k === 'Enter') { e.preventDefault(); Stage.autoplay(false); Stage.next(); }
      else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); Stage.autoplay(false); Stage.prev(); }
      else if (k === 'r' || k === 'R') Stage.replay();
      else if (k === 'a' || k === 'A') Stage.autoplay(!auto);
      else if (k === 'i' || k === 'I') Stage.note();
      else if (k === 'Escape') Stage.note(false);
      else if (k === 'f' || k === 'F') { const d = document.documentElement; (document.fullscreenElement ? document.exitFullscreen() : d.requestFullscreen && d.requestFullscreen()).catch?.(() => {}); }
      else if (k === 'Home') Stage.go(0);
    });
    addEventListener('pointermove', wake, { passive: true });
    wake();

    const params = new URLSearchParams(location.search);
    if (params.has('still')) { Stage.huds.forEach((h) => (h.style.display = 'none')); return; }
    if (opts.intro) opts.intro(slides[0], false);
    try { if (!sessionStorage.getItem('stage-hint')) { Stage.hintEl.classList.add('show'); setTimeout(() => Stage.hintEl.classList.remove('show'), 2600); sessionStorage.setItem('stage-hint', '1'); } } catch (_) {}
  };

  // tiện ích dùng chung cho các demo
  Stage.util = {
    // chia một phần tử thành lưới ô (dùng cho hiệu ứng mảnh, pixel…)
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    // nhân bản một slide thành nhiều mảnh, mỗi mảnh cắt bằng một clip-path (dùng cho cửa, cắt chéo, 4 mảnh, cột…)
    // trả về mảng mảnh; gọi Stage.util.dropPieces(m) khi xong. Lưu ý: canvas không được chép hình.
    pieces: (slide, clips, z = 10) => clips.map((clip) => {
      const c = slide.cloneNode(true);
      c.classList.add('on', 'piece');
      c.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
      c.style.clipPath = clip; c.style.zIndex = z;
      stage.append(c);
      return c;
    }),
    dropPieces: (arr) => arr.forEach((c) => c.remove()),
    rand: (a, b) => a + Math.random() * (b - a),
  };

  window.Stage = Stage;
})();
