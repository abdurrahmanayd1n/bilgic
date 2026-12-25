// node ses/paketle.js : ses/*.mp3 -> web/sesler.js (ffmpeg gerekir)
// WebView file:// altında fetch'e izin vermediği için sesler base64 gömülür; böylece gecikmesiz AudioContext kullanılır.
const { execFileSync, spawnSync } = require('node:child_process'), fs = require('node:fs'), path = require('node:path');
const HEDEF = { dokun: -14, tik: -10, dogru: -4, yanlis: -6, joker: -5, kazan: -3, rakip: -4, odul: -5 }; // tepe dB
const cikti = {};
for (const [ad, hedef] of Object.entries(HEDEF)) {
  const f = path.join(__dirname, ad + '.mp3');
  const tepe = +spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/max_volume: (\S+) dB/)[1];
  cikti[ad] = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-af', `volume=${hedef - tepe}dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,afade=d=0.02,areverse`, '-ac', '1', '-b:a', '64k', '-map_metadata', '-1', '-f', 'mp3', '-']).toString('base64');
}
fs.writeFileSync(path.join(__dirname, '../web/sesler.js'), `// Üretilmiş dosya: node ses/paketle.js\nconst SESLER = ${JSON.stringify(cikti, null, 1)};\n`);
