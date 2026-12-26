import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  chromiumSandbox: true,
  args: ['--disable-background-networking'],
});
const url = pathToFileURL(resolve('dist-saver/index.html')).href;
const dir = process.env.QA_DIR || '../QA/';
mkdirSync(dir, { recursive: true });
try {
  for (const [mode, width, height, time, extra] of [
    ['classic', 1440, 900, '10:08:37', {}],
    ['skeleton', 900, 900, '02:50:25', {}],
    ['mechanical', 1440, 810, '07:38:22', {}],
    ['cinematic', 810, 1280, '10:10:50', { digital: true }],
    ['contrast', 640, 480, '12:00:00', { contrast: true, brightness: 50 }],
    ['fallback', 1024, 768, '16:20:01', { digital: true, format: '12' }],
    ['overlap', 1024, 768, '06:32:42', {}],
    ['settings', 540, 760, '08:35:10', {}],
  ]) {
    const p = await browser.newPage({ viewport: { width, height }, offline: true, locale: 'it-IT' });
    const errors = [];
    p.on('pageerror', (e) => errors.push(String(e)));
    p.on('console', (m) => {
      if (['warning', 'error'].includes(m.type())) console.log(m.text().substring(0, 350));
    });
    p.on('request', (req) => {
      if (!req.url().startsWith('file:')) errors.push(req.url());
    });
    await p.addInitScript(
      ({ mode, extra }) => {
        window.horo = { config: { mode, ...extra }, settings: mode === 'settings' };
        if (mode === 'fallback') {
          const get = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (t, ...a) {
            return t.startsWith('webgl') ? null : get.call(this, t, ...a);
          };
        }
      },
      { mode, extra },
    );
    await p.clock.setFixedTime(new Date('2026-03-31T' + time));
    await p.goto(url);
    await p.waitForTimeout(mode === 'classic' ? 1100 : 1800);
    console.log(
      mode,
      await p.evaluate(() => [
        document.body.dataset.renderer,
        ...Array.from(document.querySelectorAll('canvas')).map((e) => [e.id, e.width, e.hidden]),
      ]),
      errors,
    );
    if (mode !== 'settings')
      assert.equal(await p.getAttribute('body', 'data-renderer'), mode === 'fallback' ? 'canvas' : 'three');
    if (mode === 'cinematic') assert.ok((await p.locator('#extra').innerText()).includes('10:10'));
    await p.screenshot({ path: dir + mode + '.png' });
    if (mode === 'classic') {
      await p.evaluate(() => {
        window.lose = document
          .querySelector('#model')
          .getContext('webgl2')
          .getExtension('WEBGL_lose_context');
        window.lose.loseContext();
      });
      await p.waitForTimeout(300);
      assert.equal(await p.getAttribute('body', 'data-renderer'), 'canvas');
      await p.evaluate(() => window.lose.restoreContext());
      await p.waitForTimeout(1000);
      assert.equal(await p.getAttribute('body', 'data-renderer'), 'three');
      await p.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide')));
      assert.equal(await p.getAttribute('body', 'data-renderer'), 'canvas');
    }
    assert.deepEqual(errors, []);
    await p.close();
  }
  const p = await browser.newPage({ offline: true });
  await p.goto(url + '#settings');
  await p.check('#digital');
  await p.click('summary');
  await p.selectOption('#mode', 'skeleton');
  await p.click('#save');
  await p.waitForSelector('#model:visible');
  await p.reload();
  await p.waitForSelector('#model:visible');
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.horologium).mode), 'skeleton');
  assert.ok(await p.locator('#extra').innerText());
  console.log('preferences reloaded');
  const session = await p.context().newCDPSession(p);
  for (const timezoneId of ['Asia/Kathmandu', 'America/New_York', 'Pacific/Kiritimati']) {
    await session.send('Emulation.setTimezoneOverride', { timezoneId });
    await p.waitForTimeout(600);
    const error = await p.evaluate(() => {
      const now = new Date();
      const shown = document
        .querySelector('#extra')
        .textContent.split(':')
        .reduce((a, b) => a * 60 + Number(b), 0);
      const delta = Math.abs(now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds() - shown);
      return Math.min(delta, 86400 - delta);
    });
    console.log(timezoneId, error);
    assert.ok(error <= 1);
  }
} finally {
  await browser.close();
}
