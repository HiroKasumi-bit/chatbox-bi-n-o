// Kiểm tra bộ slide: (1) chữ trên slide khớp từng kí tự với content.json, (2) chụp trạng thái cuối mỗi slide (?still),
// (3) chụp các khoảnh khắc hiệu ứng (tua đồng hồ GSAP cho chính xác).
//   node qa.js <thư mục ra> [still|fx|all] [url gốc]
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const out = process.argv[2] || 'qa', mode = process.argv[3] || 'all', base = process.argv[4] || 'http://localhost:8803/deck.html';
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', (e) => console.log('PAGEERR', e.message));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text()); });
  const ready = () => p.waitForFunction(() => window.__deck && window.__deck.ready, null, { timeout: 20000 });
  if (mode !== 'fx') {
    await p.goto(base + '?still#1'); await ready();
    const want = JSON.parse(fs.readFileSync(__dirname + '/content.json', 'utf8')).map((d) => d.plain);
    const got = await p.evaluate(() => [...document.querySelectorAll('.para, .qtext')].map((e) => e.textContent));
    let bad = 0;
    if (got.length !== want.length) { console.log('SỐ ĐOẠN KHÁC', got.length, want.length); bad++; }
    want.forEach((w, i) => { if (got[i] !== w) { bad++; console.log('KHÁC đoạn', i, '\n  doc :', JSON.stringify(w), '\n  web :', JSON.stringify(got[i])); } });
    console.log(bad ? `CHỮ: ${bad} đoạn khác` : `CHỮ: ${want.length}/${want.length} đoạn khớp từng kí tự`);
    console.log('font:', await p.evaluate(() => ['600 100px "Cormorant Garamond"', 'italic 600 40px "Cormorant Garamond"', '400 33px "Be Vietnam Pro"', '700 60px "Noto Serif TC"'].map((f) => document.fonts.check(f, 'ạ洋')).join(' ')));
    // chữ có tràn khỏi khung không
    const n = await p.evaluate(() => window.__deck.n);
    for (let i = 0; i < n; i++) {
      await p.evaluate((i) => window.__deck.go(i, 1, true), i);
      await p.waitForTimeout(i === n - 1 ? 1500 : 700);
      const ov = await p.evaluate(() => { const s = [...document.querySelectorAll('.slide')].find((x) => getComputedStyle(x).visibility === 'visible'); const r = []; s.querySelectorAll('.para, .qtext, .cv-title, .cv-epi, .end-title, .end-han, .end-pa, .end-credit').forEach((e) => { const b = e.getBoundingClientRect(); if (b.top < 0 || b.bottom > 1080 || b.left < 0 || b.right > 1920) r.push(e.className + ' ' + [b.left, b.top, b.right, b.bottom].map(Math.round).join(',')); }); return r; });
      if (ov.length) console.log('TRÀN slide', i + 1, ov);
      await p.screenshot({ path: `${out}/s${String(i + 1).padStart(2, '0')}.png` });
    }
  }
  if (mode !== 'still') {
    await p.goto(base); await ready();
    const seekShots = async (tag, times) => {
      await p.evaluate(() => { gsap.globalTimeline.pause(); window.__t0 = window.__deck.tl ? window.__deck.tl.startTime() : gsap.globalTimeline.time(); });
      const T0 = Date.now();
      for (const t of times) {
        await p.evaluate((t) => { gsap.globalTimeline.time(window.__t0 + t); }, t);
        await p.waitForTimeout(260);
        await p.screenshot({ path: `${out}/${tag}_${String(t).replace('.', '_')}.png` });
        console.log(tag, t, ((Date.now() - T0) / 1000).toFixed(1) + 's');
      }
      await p.evaluate(() => gsap.globalTimeline.resume());
    };
    await seekShots('o', [0.4, 1.4, 2.4, 3.0, 3.6, 4.3, 5.4, 8]);
    const n = await p.evaluate(() => window.__deck.n);
    for (let i = 1; i < n; i++) {
      await p.evaluate(() => { if (window.__deck.tl) window.__deck.tl.progress(1); window.__deck.nav(1); });
      const kind = await p.evaluate((i) => document.querySelectorAll('.slide')[i].dataset.kind, i);
      const times = kind === 'q' ? [0.7, 1.5, 2.15, 2.5, 3.4] : kind === 'end' ? [0.8, 1.8, 2.8, 3.4, 6] : [0.6, 1.0, 1.6, 3.2];
      await seekShots(`t${String(i + 1).padStart(2, '0')}`, times);
    }
  }
  await b.close(); console.log('xong');
})();
