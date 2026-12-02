// Chụp hiệu ứng theo thời gian thực (không dừng đồng hồ GSAP): bấm sang slide rồi chụp ở các mốc thời gian.
//   node qa_live.js <thư mục ra> [từ slide] [đến slide]
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const out = process.argv[2] || 'qa_live', from = +(process.argv[3] || 1), to = +(process.argv[4] || 11);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', (e) => console.log('PAGEERR', e.message));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text()); });
  await p.goto(`http://localhost:8803/deck.html?ts=${process.argv[5] || 0.1}#${from}`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__deck && window.__deck.ready);
  if (from === 1) {   // quay chậm đoạn mở đầu
    await p.evaluate(() => { gsap.globalTimeline.timeScale(0.15); });
    for (let k = 0; k < 8; k++) { await p.screenshot({ path: `${out}/t01_${k}.png` }); console.log('mở đầu ảnh', k, await p.evaluate(() => window.__deck.tl ? window.__deck.tl.time().toFixed(2) : 'xong')); }
    await p.evaluate(() => { gsap.globalTimeline.timeScale(1); });
  }
  await p.waitForTimeout(800);
  for (let i = from; i < to; i++) {
    const T = Date.now();
    await p.evaluate(() => { if (window.__deck.tl) window.__deck.tl.progress(1); gsap.globalTimeline.timeScale(+(new URLSearchParams(location.search).get('ts') || 1)); window.__deck.nav(1); });
    for (let k = 0; k < (+process.argv[6] || 6); k++) {
      await p.screenshot({ path: `${out}/t${String(i + 1).padStart(2, '0')}_${k}.png` });
      const tt = await p.evaluate(() => window.__deck.tl ? window.__deck.tl.time().toFixed(2) : 'xong');
      console.log(`slide ${i + 1} ảnh ${k} lúc ${((Date.now() - T) / 1000).toFixed(1)}s, tl=${tt}`);
      await p.waitForTimeout(+process.argv[7] || 300);
    }
  }
  await b.close(); console.log('xong');
})();
