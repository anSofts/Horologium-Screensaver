import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  chromiumSandbox: true,
  args: ['--disable-background-networking'],
});
try {
  const p = await browser.newPage({ offline: true, viewport: { width: 640, height: 480 } });
  await p.addInitScript(() => {
    window.horo = { config: { digital: true } };
  });
  await p.goto(pathToFileURL(resolve('dist-saver/index.html')).href);
  await p.waitForSelector('#model:visible');
  const session = await p.context().newCDPSession(p);
  console.log('time,gold,white,red');
  for (let i = 0; i < 60; i++) {
    const d = new Date(2026, 1, 1, Math.floor(i / 5), i, i);
    await p.clock.setFixedTime(d);
    await p.waitForFunction(
      (t) => document.querySelector('#extra').textContent === t,
      d.toTimeString().slice(0, 8),
    );
    const bytes = await p.locator('#model').screenshot();
    const counts = await p.evaluate(async (data) => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + data;
      await img.decode();
      const can = document.createElement('canvas');
      can.width = img.width;
      can.height = img.height;
      const ctx = can.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const a = ctx.getImageData(0, 0, img.width, img.height).data;
      let gold = 0,
        white = 0,
        red = 0;
      for (let j = 0; j < a.length; j += 4) {
        const r = a[j],
          g = a[j + 1],
          b = a[j + 2];
        const radius = Math.hypot(
          ((j / 4) % img.width) - img.width / 2,
          Math.floor(j / 4 / img.width) - img.height / 2,
        );
        if (radius < 10 || radius > 130) continue;
        if (r > 235 && g > 180 && g < 230 && b < 175) gold++;
        if (r > 248 && g > 248 && b > 248 && radius < 99) white++;
        if (r > 230 && g < 130 && b < 110) red++;
      }
      return [gold, white, red];
    }, bytes.toString('base64'));
    console.log([d.toTimeString().slice(0, 8), ...counts].join(','));
    assert.ok(counts.every((n) => n > 0));
  }
  for (let i = 0; i < 5; i++) {
    await session.send('HeapProfiler.collectGarbage');
    const m = await session.send('Memory.getDOMCounters');
    const h = await session.send('Runtime.getHeapUsage');
    console.error(i, m, h.usedSize);
    await p.reload();
    await p.waitForSelector('#model:visible');
  }
} finally {
  await browser.close();
}
