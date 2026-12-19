// Menggabungkan core.js + server.gs.js menjadi satu file Code.gs untuk Google Apps Script.
// Jalankan dari root repo: node sosmed/tools/build-gs.js
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..');
const core = fs.readFileSync(path.join(dir, 'core.js'), 'utf8').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
const server = fs.readFileSync(path.join(dir, 'apps-script', 'server.gs.js'), 'utf8');
const head = '/* R&D Sosmed — backend Google Apps Script.\n   Salin SELURUH isi file ini ke Code.gs di editor Apps Script.\n   File ini dibuat otomatis; ubah core.js atau apps-script/server.gs.js lalu jalankan tools/build-gs.js. */\n\n';
fs.writeFileSync(path.join(dir, 'apps-script', 'Code.gs'), head + core + '\n' + server);
console.log('Code.gs dibuat.');
