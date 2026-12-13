/**
 * Browser test of the things that would hurt most if they broke: making a VUG, sending it,
 * opening it, bad links, phone layouts and reduced motion. Uses your installed Chrome.
 *
 *   npm run build && npm run preview     (leave running)
 *   npm test
 */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = process.argv[2] || 'http://localhost:4321/';
const OUT = 'test-results/';
mkdirSync(OUT, { recursive: true });
let bad = 0;
const ok = (name, pass, extra = '') => { if (!pass) bad++; console.log(pass ? 'PASS' : 'FAIL', name, extra); };
(async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: true });
  const watch = (p, errs) => { p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push('JS ' + e)); p.on('response', (r) => r.status() >= 400 && errs.push(r.status() + ' ' + r.url())); };

  // Desktop
  let ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
  let p = await ctx.newPage(); const errs = []; watch(p, errs);
  await p.goto(BASE); await p.waitForTimeout(9000);
  await p.screenshot({ path: OUT + 'hero.png' });
  const pile = await p.evaluate(() => { const H = document.getElementById('hero').getBoundingClientRect(); const im = [...document.querySelectorAll('#pile img.live')]; return { n: im.length, inside: im.filter((i) => { const r = i.getBoundingClientRect(); const cy = r.top + r.height / 2, cx = r.left + r.width / 2; return cy < H.bottom && cx > 0 && cx < innerWidth; }).length, heroH: H.height }; });
  ok('all 22 stickers live and inside hero', pile.n === 22 && pile.inside === 22, JSON.stringify(pile));
  const pos = () => p.evaluate(() => [...document.querySelectorAll('#pile img')].map((i) => i.getBoundingClientRect()).map((r) => [r.left + r.width / 2, r.top + r.height / 2]));
  const a1 = await pos(); await p.waitForTimeout(1000); const a2 = await pos();
  ok('pile comes to rest', Math.max(...a1.map((v, i) => Math.hypot(v[0] - a2[i][0], v[1] - a2[i][1]))) < 3, Math.max(...a1.map((v, i) => Math.hypot(v[0] - a2[i][0], v[1] - a2[i][1]))).toFixed(2));
  const pick = a2.findIndex((v, i) => v[1] < 880 && v[1] > 100);
  const el = await p.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('#pile img') !== null, a2[pick]);
  await p.mouse.move(...a2[pick]); await p.mouse.down(); await p.mouse.move(200, 400, { steps: 15 }); await p.waitForTimeout(200);
  const held = await p.evaluate(() => { const h = document.querySelector('#pile img.held')?.getBoundingClientRect(); return h && [h.left + h.width / 2, h.top + h.height / 2]; });
  ok('sticker follows the mouse', el && held && Math.hypot(held[0] - 200, held[1] - 400) < 70, JSON.stringify(held)); await p.mouse.up();

  // Studio
  await p.locator('#make').scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
  await p.click('[data-mood="3"]'); await p.click('[data-art="13"]'); await p.click('[data-art="8"]');
  await p.click('[data-back="6"]'); await p.click('#reword');
  ok('mood, stickers, words applied', (await p.locator('#photo .item').count()) === 4 && (await p.textContent('#words')) === 'today was better with you in it', await p.textContent('#words'));
  const last = p.locator('#photo .item').last(); const before = await last.evaluate((e) => e.style.left);
  await last.focus(); for (let i = 0; i < 3; i++) await p.keyboard.press('ArrowLeft');
  ok('arrow keys move a sticker', before !== (await last.evaluate((e) => e.style.left)));
  await p.click('[data-tool="right"]'); await p.click('[data-tool="size"]');
  const bx = await last.boundingBox(); await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down(); await p.mouse.move(bx.x + bx.width / 2 - 60, bx.y + bx.height / 2 + 30, { steps: 6 }); await p.mouse.up();
  const made = await p.$$eval('#photo .item', (n) => n.map((e) => [e.style.left, e.style.top, e.style.width, e.style.rotate]));
  await p.evaluate(() => document.getElementById('make').scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(800);
  await p.screenshot({ path: OUT + 'studio.png' });
  const dl = p.waitForEvent('download'); await p.click('#save'); await (await dl).saveAs(OUT + 'vug.png'); ok('picture downloads', true);
  await p.click('#send'); await p.waitForTimeout(300);
  const link = await p.evaluate(() => navigator.clipboard.readText()); ok('link copied', /vug\.html#1/.test(link), link);
  await p.setInputFiles('#own', 'public/img/friends.webp'); await p.waitForTimeout(500);
  ok('own photo loads', (await p.locator('#photo').evaluate((e) => e.style.backgroundImage)).includes('blob:'));
  const dl2 = p.waitForEvent('download'); await p.click('#send'); await (await dl2).saveAs(OUT + 'vug-own.png'); ok('own photo goes out as a picture', true);
  for (let i = 0; i < 12; i++) await p.click('[data-art="14"]');
  ok('sticker limit holds', (await p.locator('#photo .item').count()) === 10, await p.textContent('#note'));

  // Balloons
  await p.locator('#air').scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
  for (const i of [0, 3, 4]) { await p.locator('.balloon').nth(i).dispatchEvent('click'); }
  await p.waitForTimeout(1300); await p.locator('#thoughts').evaluate((e) => e.scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(500); await p.screenshot({ path: OUT + 'air.png' });
  ok('three thoughts shown', (await p.locator('.thought:visible').count()) === 3);
  for (const i of [1, 2, 5]) await p.locator('.balloon').nth(i).dispatchEvent('click');
  await p.click('#refill'); ok('balloons refill', (await p.locator('.balloon.popped').count()) === 0);
  ok('no console errors, desktop', errs.length === 0, errs.join(' | '));

  // Recipient
  p = await ctx.newPage(); const e2 = []; watch(p, e2);
  await p.goto(link); await p.waitForTimeout(700); await p.screenshot({ path: OUT + 'env.png' });
  await p.click('#envelope'); await p.waitForTimeout(3500); await p.screenshot({ path: OUT + 'opened.png', fullPage: true });
  const got = await p.$$eval('#photo .item', (n) => n.map((e) => [e.style.left, e.style.top, e.style.width, e.style.rotate]));
  ok('recipient sees the same VUG', JSON.stringify(got) === JSON.stringify(made) && (await p.textContent('#words')) === 'today was better with you in it');
  for (const junk of ['', '#', '#1zz99', '#1000<script>alert(1)</script>', '#19990z9999n9', '#100' + '00505005'.repeat(400), '#100099']) {
    await p.goto('about:blank'); await p.goto(BASE + 'vug.html' + junk); await p.waitForTimeout(150);
    ok('bad link handled ' + junk.slice(0, 24), (await p.textContent('#title')).includes('lost'));
  }
  ok('no console errors, recipient', e2.length === 0, e2.join(' | '));
  await ctx.close();

  // Phones and other sizes
  for (const [w, h] of [[320, 640], [390, 844], [768, 1024], [1024, 768], [1920, 1080]]) {
    ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800, isMobile: w < 800 });
    p = await ctx.newPage(); const e3 = []; watch(p, e3);
    for (const page of ['', 'about.html', 'terms.html', 'conditions.html', 'vug.html#10000505502', '404.html']) {
      await p.goto(BASE + page); await p.waitForTimeout(500);
      const over = await p.evaluate((W) => { scrollTo(500, 0); const x = scrollX; scrollTo(0, 0); return { x, sw: Math.max(document.documentElement.scrollWidth, innerWidth) - W, who: [...document.querySelectorAll('main *, footer *, header *')].filter((e) => e.getBoundingClientRect().right > innerWidth + 2 && !e.closest('.pile,.tray,.mission,.panel,.crew')).slice(0, 4).map((e) => e.tagName + '.' + e.className) }; }, w);
      if (over.x || over.sw > 0) ok(`no sideways scroll ${w} ${page}`, false, JSON.stringify(over));
    }
    if (w === 390) {
      await p.goto(BASE); await p.click('.toggle'); await p.waitForTimeout(400);
      ok('mobile menu opens', await p.locator('#menu a').first().isVisible()); await p.screenshot({ path: OUT + 'menu.png' });
      await p.keyboard.press('Escape'); await p.waitForTimeout(300); ok('Escape closes menu', !(await p.locator('#menu a').first().isVisible()));
      const small = await p.evaluate(() => [...document.querySelectorAll('button, a.btn, .stores a, summary')].filter((e) => e.offsetParent && (e.offsetHeight < 40 || e.offsetWidth < 40)).map((e) => (e.textContent.trim() || e.getAttribute('aria-label')) + ' ' + e.offsetWidth + 'x' + e.offsetHeight));
      ok('touch targets 40px+', small.length === 0, small.join('; '));
    }
    ok(`size ${w} clean`, e3.length === 0, e3.join(' | '));
    await ctx.close();
  }

  // Reduced motion, and no JavaScript
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); p = await ctx.newPage();
  await p.goto(BASE); await p.waitForTimeout(800); await p.screenshot({ path: OUT + 'reduced.png' });
  const r1 = await p.evaluate(() => [...document.querySelectorAll('#pile img')].map((i) => i.style.transform).join()); await p.waitForTimeout(600);
  ok('reduced motion: pile drawn but still', r1.length > 500 && r1 === await p.evaluate(() => [...document.querySelectorAll('#pile img')].map((i) => i.style.transform).join()));
  await ctx.close();
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false }); p = await ctx.newPage();
  await p.goto(BASE); ok('readable without JavaScript', await p.locator('.show .a').first().evaluate((e) => getComputedStyle(e).opacity).catch(() => '1') === '1');
  await b.close(); console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('CRASH', e); process.exit(2); });
