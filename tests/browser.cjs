// Optional integration test against a locally generated report.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL});
  try {
    const page = await browser.newPage({reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', req => {
      if (/^https?:/.test(req.url())) errors.push('External request');
    });
    await page.goto(pathToFileURL(path.resolve('output/index.html')).href);
    for (const [width,height] of [[1100,680],[375,812],[320,568],[768,1024],[820,390],[1024,900]]) {
      await page.setViewportSize({width,height});
      const issues = await page.evaluate(() => {
        const failures = [];
        const box = selector => document.querySelector(selector).getBoundingClientRect();
        for (let i=0; i<pages.length; i++) {
          show(i);
          const copy = box('.copy'), art = box('.art');
          if (copy.top < box('header').bottom-3 || copy.bottom > box('footer').top+3 ||
              (copy.bottom>art.top+15 && copy.right>art.left+60)) failures.push(i);
        }
        show(0);
        return failures;
      });
      assert.deepEqual(issues, [], 'Layout at '+width+'px: '+issues);
    }
    await page.setViewportSize({width:1100,height:680});
    await page.emulateMedia({reducedMotion:'no-preference'});
    async function preview(name) {
      if (!process.env.PREVIEW) return;
      await page.waitForTimeout(950);
      await page.screenshot({path:'output/'+name+'.png'});
    }
    await preview('cover');
    await page.click('#sound');
    await page.click('#sound');
    await page.click('.cta');
    await page.click('#auto');
    if (await page.locator('#list [aria-label="Emoji pop quiz"]').count()) {
      await page.click('#menu');
      await page.click('#list [aria-label="Emoji pop quiz"]');
      await page.click('.choices button:first-child');
      await preview('quiz');
      assert.equal(await page.locator('.choices').count(),0);
    }
    await page.click('#menu');
    await page.click('#list button:last-child');
    assert.equal(await page.locator('.cta').innerText().then(t=>t.startsWith('Replay')),true);
    assert.deepEqual(errors,[]);
    console.log('Browser checks passed');
  } finally {
    await browser.close();
  }
})();
