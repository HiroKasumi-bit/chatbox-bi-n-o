// Kiểm tra điều hướng (lỗi "lùi lố" cũ): node qa_nav.js [url]
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://localhost:8803/deck.html';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  p.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await p.goto(base + '#5', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__deck && window.__deck.ready);
  const cur = () => p.evaluate(() => window.__deck.cur + 1);
  const settle = () => p.evaluate(() => { if (window.__deck.tl) window.__deck.tl.progress(1); });
  let bad = 0;
  const check = async (what, want) => { const c = await cur(); const ok = c === want; if (!ok) bad++; console.log(`${ok ? 'ĐÚNG' : 'SAI '} ${what}: đang ở slide ${c} (cần ${want})`); };
  await check('mở #5', 5);
  await p.mouse.move(800, 450); await p.click('#bPrev'); await settle(); await check('bấm nút ◀', 4);
  await p.keyboard.press('Space'); await settle(); await check('rồi bấm dấu cách (phải TIẾN, không lùi)', 5);
  await p.keyboard.press('Enter'); await settle(); await check('bấm Enter', 6);
  await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); await settle(); await check('bấm ← hai lần liền (lần 2 chỉ cho hiện xong)', 5);
  await p.keyboard.press('ArrowLeft'); await settle(); await check('bấm ← lần nữa', 4);
  await p.mouse.click(200, 450); await settle(); await check('bấm chuột phía TRÁI màn hình (phải tiến)', 5);
  await p.mouse.click(1400, 450); await settle(); await check('bấm chuột phía phải', 6);
  await p.mouse.click(800, 450, { button: 'right' }); await settle(); await check('chuột phải (lùi)', 5);
  await p.keyboard.down('ArrowRight'); for (let k = 0; k < 6; k++) await p.keyboard.down('ArrowRight'); await p.keyboard.up('ArrowRight'); await settle(); await check('giữ phím → (chỉ sang 1 slide)', 6);
  // bấm khi hiệu ứng đã qua mốc "chữ hiện xong" nhưng chưa kết thúc hẳn (đúng chỗ gây lỗi cũ)
  await p.keyboard.press('ArrowRight');
  await p.waitForFunction(() => { const t = window.__deck.tl; return !t || t.time() > t.data.block; }, null, { polling: 50, timeout: 20000 });
  const stillRunning = await p.evaluate(() => !!window.__deck.tl);
  await p.keyboard.press('ArrowRight'); await settle(); await check(`bấm → khi hiệu ứng đang ở đoạn cuối (${stillRunning ? 'vẫn đang chạy' : 'đã xong'})`, 8);
  await p.keyboard.press('ArrowLeft'); await settle(); await p.keyboard.press('ArrowLeft'); await settle(); await check('lùi 2 lần', 6);
  await p.keyboard.press('Home'); await settle(); await check('Home', 1);
  await p.keyboard.press('ArrowLeft'); await settle(); await check('← ở slide đầu (đứng yên)', 1);
  await p.keyboard.press('End'); await settle(); await check('End', 11);
  await p.keyboard.press('ArrowRight'); await settle(); await check('→ ở slide cuối (đứng yên)', 11);
  for (let k = 0; k < 10; k++) { await p.keyboard.press('ArrowLeft'); await settle(); }
  await check('lùi 10 lần từ slide 11', 1);
  const state = await p.evaluate(() => [...document.querySelectorAll('.slide')].filter((s) => getComputedStyle(s).visibility === 'visible').length);
  console.log(state === 1 ? 'ĐÚNG chỉ 1 slide hiện' : `SAI có ${state} slide cùng hiện`); if (state !== 1) bad++;
  console.log(bad ? `ĐIỀU HƯỚNG: ${bad} lỗi` : 'ĐIỀU HƯỚNG: tất cả đúng');
  await b.close();
})();
