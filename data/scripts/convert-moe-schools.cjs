const XLSX = require('xlsx');
const fs = require('fs');
const [,, src, out] = process.argv;
const rows = XLSX.utils.sheet_to_json(XLSX.readFile(src).Sheets['全国普通高等学校名单'], { header: 1, defval: '' });
const header = /^(.+?)（(\d+)所）$/;
let province = null; const expected = {}; const got = {}; const schools = []; const problems = [];
for (const r of rows.slice(3)) {
  const first = String(r[0]).trim();
  const m = first.match(header);
  if (m && !r[1]) { province = m[1]; expected[province] = +m[2]; got[province] = 0; continue; }
  if (!r[1]) continue;
  const id = String(r[2]).trim();
  if (!/^\d{10}$/.test(id)) problems.push('bad id: ' + JSON.stringify(r));
  const level = String(r[5]).trim();
  if (!['本科', '专科'].includes(level)) problems.push('bad level: ' + JSON.stringify(r));
  schools.push({ id, name: String(r[1]).trim(), province, city: String(r[4]).trim(), level, authority: String(r[3]).trim(), note: String(r[6]).trim() });
  got[province]++;
}
const ids = new Set(schools.map(s => s.id));
if (ids.size !== schools.length) problems.push('duplicate ids: ' + (schools.length - ids.size));
for (const p of Object.keys(expected)) if (expected[p] !== got[p]) problems.push(`count mismatch ${p}: expected ${expected[p]} got ${got[p]}`);
const esc = v => /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
const cols = ['id', 'name', 'province', 'city', 'level', 'authority', 'note', 'tier'];
const csv = [cols.join(',')].concat(schools.map(s => cols.map(c => esc(s[c] ?? '')).join(','))).join('\n') + '\n';
fs.writeFileSync(out, csv, 'utf8');
const lv = schools.reduce((a, s) => (a[s.level] = (a[s.level] || 0) + 1, a), {});
console.log('provinces', Object.keys(expected).length, 'schools', schools.length, lv);
console.log('problems', problems.length); problems.slice(0, 10).forEach(p => console.log(' ', p));
console.log('sample', schools.filter(s => ['华中科技大学','武汉大学','中国科学院大学'].includes(s.name)));
