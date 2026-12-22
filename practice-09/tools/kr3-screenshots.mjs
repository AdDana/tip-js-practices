// Необязательный помощник. Для основного приложения Playwright не нужен.
// На своём компьютере: npm install --no-save --package-lock=false playwright
// Затем: npx playwright install chromium
// При работающем npm run start:kr3: npm run screenshots:kr3
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const output = path.resolve('screenshots', 'kr3');
const base = process.argv[2] ?? 'http://localhost:5505';
let browser;
try {
  const { chromium } = await import('playwright');
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1000, height: 980 }, deviceScaleFactor: 1.5 });
  await mkdir(output, { recursive: true });
  for (const [testCase, filename, status] of [
    ['3', 'kr3-task3-get.png', 200],
    ['4', 'kr3-task4-post.png', 400],
    ['missing', 'kr3-task4-missing-title.png', 400],
  ]) {
    await page.goto(`${base}/kr3-check?case=${testCase}`);
    await page.waitForFunction(value => document.body.dataset.completedCase === value, testCase);
    assert.match(await page.locator('#status').innerText(), new RegExp('^' + status + ' '));
    const body = JSON.parse(await page.locator('#response-body').innerText());
    if (testCase === '3') {
      assert.deepEqual(body.data.map(task => task.id), [1, 10, 16, 25, 31]);
      assert.ok(body.data.every(task => task.completed === true));
    } else {
      assert.ok(body.error.details.title);
      assert.match(await page.locator('#health').innerText(), /200 OK/);
    }
    await page.screenshot({ path: path.join(output, filename), fullPage: true });
    console.log('Скриншот:', path.join(output, filename));
  }
} catch (error) {
  console.error('Скриншоты не созданы:', error.message);
  console.error('Проверьте установку необязательного Playwright и запуск npm run start:kr3.');
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
}
