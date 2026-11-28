// Chụp ảnh đại diện cho từng mẫu trong effects.js.
// Cách chạy (cần một máy chủ web phục vụ thư mục thu-vien-hieu-ung, ví dụ: python3 -m http.server 8802):
//   NODE_PATH=/opt/node22/lib/node_modules node tools/thumbs.js http://localhost:8802/ [id1,id2,...]
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const base = process.argv[2] || 'http://localhost:8802/';
const only = process.argv[3] ? process.argv[3].split(',') : null;
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'effects.js'), 'utf8'), ctx);
const list = ctx.window.EFFECTS.filter((e) => !only || only.includes(e.id));

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const e of list) {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } });
    const errs = [];
    p.on('pageerror', (er) => errs.push(er.message));
    await p.goto(base + e.file + '?still', { waitUntil: 'load' });
    await p.evaluate(() => document.fonts && document.fonts.ready);
    await p.waitForFunction(() => window.Stage && Stage.slides && Stage.slides.length, null, { timeout: 15000 });
    await p.waitForTimeout(1200);
    const t = e.thumb || {};
    if (t.from) { await p.evaluate((i) => Stage.go(i, { instant: true }), t.from); await p.waitForTimeout(500); }
    if (t.at !== undefined) {
      await p.evaluate(() => { Stage.next(); gsap.globalTimeline.pause(); window.__t0 = gsap.globalTimeline.time(); });
      await p.evaluate((at) => { gsap.globalTimeline.time(window.__t0 + at); }, t.at); // không trả về timeline (Playwright sẽ treo khi tuần tự hoá)
      await p.waitForTimeout(150);
    }
    await p.screenshot({ path: path.join(root, 'thumbs', e.id + '.jpg'), type: 'jpeg', quality: 80 });
    console.log(e.id, errs.length ? 'LỖI: ' + errs.join(' | ') : 'ok');
    await p.close();
  }
  await b.close();
})();
