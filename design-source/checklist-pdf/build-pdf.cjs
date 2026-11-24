const { chromium } = require('playwright');
(async () => {
  const dir = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 794, height: 1123 } });
  await p.goto('file://' + dir + '/checklist.html');
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  console.log(await p.evaluate(() => [[...document.fonts].filter(f => f.status === 'loaded').map(f => f.family).join(','), [...document.querySelectorAll('.page')].map(s => [s.scrollHeight, s.clientHeight])]));
  await p.pdf({ path: dir + '/Wayvya_checklist_Svycarsko.pdf', format: 'A4', printBackground: true, preferCSSPageSize: true });
  const pages = await p.locator('.page').all();
  for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: dir + '/p' + (i + 1) + '.png' });
  await b.close();
})();
