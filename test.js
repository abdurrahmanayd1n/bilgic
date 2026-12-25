// node test.js : soru bankası ve oyun mantığı kontrolü
const a = require('node:assert/strict');
const m = require('./web/sorular.js');

let toplam = 0;
for (const id of Object.keys(m.KAT)) {
  const h = m.havuz(id), metin = new Set();
  toplam += h.length;
  a.ok(h.length >= 20, `${id}: ${h.length} soru`);
  for (const q of h) {
    const s = [q.d, ...q.y];
    a.equal(s.length, 4, `${id}: ${q.s}`);
    a.ok(s.every(x => x && x.trim()), q.s);
    a.equal(new Set(s.map(x => x.toLocaleLowerCase('tr'))).size, 4, `yinelenen şık: ${q.s} ${s}`);
    if (id !== 'islem') { a.ok(!metin.has(q.s), 'yinelenen soru: ' + q.s); metin.add(q.s); }
  }
}
// Dört işlem sonuçları gerçekten doğru mu
for (const q of m.havuz('islem')) {
  const [x, i, y] = q.s.split(' ');
  a.equal({ '+': +x + +y, '−': x - y, '×': x * y, '÷': x / y }[i], +q.d, q.s);
}
a.equal(m.IL.length, 81);
for (const [k, ad] of [['06', 'Ankara'], ['34', 'İstanbul'], ['42', 'Konya'], ['61', 'Trabzon'], ['81', 'Düzce']]) a.equal(m.IL[k - 1][1], ad);

// Görülmemiş soru önce gelir, şıklarda doğru cevap vardır
const gor = {}; m.sec('bilim', 10).forEach(q => gor[q.s] = 1);
for (const q of m.sec('bilim', 10, gor)) { a.ok(!gor[q.s]); a.ok(q.siklar.includes(q.d)); }

a.equal(m.seviye(0).ad, 'Çaylak'); a.equal(m.seviye(149).kalan, 1); a.equal(m.seviye(150).ad, 'Meraklı'); a.equal(m.seviye(99999).ad, 'Şampiyon');
a.equal(m.soruPuani(-1), 10);

// Can: 25 dk'da 2 can, artan süre korunur; tavan 10; ödülle 10'u aşan can düşmez
let s = m.canYenile({ can: 0, canZaman: 0 }, 25 * 60e3);
a.deepEqual(s, { can: 2, canZaman: 20 * 60e3 });
a.equal(m.canYenile({ can: 9, canZaman: 0 }, 1e9).can, 10);
a.equal(m.canYenile({ can: 13, canZaman: 0 }, 1e9).can, 13);

a.equal(m.gunEkle('2026-12-31', 1), '2027-01-01'); a.equal(m.gunEkle('2028-03-01', -1), '2028-02-29');
a.deepEqual(m.etkinlikSorulari('2026-12-25', 'islem'), m.etkinlikSorulari('2026-12-25', 'islem'));
a.equal(new Set(m.gunEtkinlikleri('2026-12-25')).size, 3);
a.equal(m.madalya(.9), 'altin'); a.equal(m.madalya(.49), null);
// Yayın bilgisi APK sürümüyle aynı olmalı, yoksa uygulama yanlış güncelleme sorar
const bildirim = require('node:fs').readFileSync(__dirname + '/android/AndroidManifest.xml', 'utf8'), surum = require('./surum.json');
a.equal(+bildirim.match(/versionCode="(\d+)"/)[1], surum.kod); a.equal(bildirim.match(/versionName="([^"]+)"/)[1], surum.ad);
console.log(`Tamam: ${Object.keys(m.KAT).length} kategori, ${toplam} soru`);
