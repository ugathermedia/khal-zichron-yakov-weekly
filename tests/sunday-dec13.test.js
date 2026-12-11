const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
// Reuse the planner fixture without running older, superseded Chanukah expectations.
const fixture = fs.readFileSync(path.join(__dirname, 'weekday-shacharis.test.js'), 'utf8')
  .split('async function main()')[0]
  .replace("fridayKey === '2026-12-04' ? '12:11:40' : day <= 20 ? '11:11:40' : '11:16:40'", "'12:12:48'");
vm.runInNewContext(fixture + `
(async () => {
  const corrected = await runWeek({ fridayKey: '2026-12-11' });
  assert.equal(corrected.dayRow('Sunday').time, '6:50 · 7:30 · 8:45');
  assert.ok(corrected.dayRow('Sunday').neitzTimes.includes('6:50'));
  const next = await runWeek({ fridayKey: '2026-12-18' });
  assert.equal(next.dayRow('Sunday').time, '6:51 · 7:30 · 8:45');
  for (const day of ['Monday', 'Tuesday', 'Wednesday', 'Thursday']) {
    assert.equal(corrected.dayRow(day).time, next.dayRow(day).time, day + ' unchanged');
  }
  assert.equal(corrected.dayRow('Friday').time, '6:45 · 6:50 · 7:30');
  console.log('Dec 13 Sunday: 6:50 with Neitz marker; 7:30, 8:45, weekdays and other Sundays unchanged.');
})().catch(error => { console.error(error); process.exitCode = 1; });
`, { require, __dirname, console, process });
