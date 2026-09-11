const { chromium } = require('playwright');
async function run() {
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true
  });
  const page = await browser.newPage();
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('CONSOLE ERROR:', msg.text(), msg.location());
    }
  });
  page.on('response', res => {
    if (res.status() >= 400) {
      console.log('HTTP ERROR:', res.status(), res.url());
    }
  });
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
  const enterBtn = page.locator('text=Step Inside the Sanctuary');
  await enterBtn.waitFor({ state: 'visible', timeout: 10000 });
  await enterBtn.click();
  await page.waitForTimeout(1000);
  await browser.close();
}
run();
