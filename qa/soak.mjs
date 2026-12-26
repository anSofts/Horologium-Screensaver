import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  chromiumSandbox: true,
  args: ['--disable-background-networking'],
});
try {
  const p = await browser.newPage({ offline: true, viewport: { width: 1920, height: 1080 } });
  await p.addInitScript(() => {
    window.horo = { config: { digital: true } };
    window.calls = 0;
    const gl = WebGL2RenderingContext.prototype;
    for (const k of ['drawArrays', 'drawElements']) {
      const fn = gl[k];
      gl[k] = function (...args) {
        window.calls++;
        return fn.apply(this, args);
      };
    }
  });
  await p.goto(pathToFileURL(resolve('dist-saver/index.html')).href);
  await p.waitForSelector('body[data-renderer="three"]', { state: 'attached' });
  const session = await p.context().newCDPSession(p);
  await session.send('Performance.enable');
  console.log('elapsed,taskSeconds,heapBytes,nodes,drawCalls,maxDigitalLagSeconds,renderer');
  let max = 0;
  for (let i = 0; i <= 180; i++) {
    if (i) await p.waitForTimeout(1000);
    const r = await p.evaluate(() => {
      const d = new Date();
      return [
        document.body.dataset.renderer,
        window.calls,
        Math.abs(
          d.getHours() * 3600 +
            d.getMinutes() * 60 +
            d.getSeconds() -
            document
              .querySelector('#extra')
              .textContent.split(':')
              .reduce((a, b) => a * 60 + Number(b), 0),
        ),
        performance.now(),
      ];
    });
    max = Math.max(max, r[2]);
    if (i % 15 === 0) {
      const { metrics } = await session.send('Performance.getMetrics');
      const m = Object.fromEntries(metrics.map((v) => [v.name, v.value]));
      console.log([r[3] / 1000, m.TaskDuration, m.JSHeapUsedSize, m.Nodes, r[1], max, r[0]].join(','));
    }
  }
} finally {
  await browser.close();
}
