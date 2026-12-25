// node sunucu/test.js : gerçek HTTP üzerinden uçtan uca kontrol, kısa sürelerle
const a = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { sunucuKur } = require('./sunucu.js'), { havuz } = require('../web/sorular.js');
const veri = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'bilgic-')), 's.json');
const sureler = { hazir: 30, soru: 400, cevap: 30, kopma: 300, yoklama: 150, besli: 300 };
const DOGRU = Object.fromEntries(havuz('karisik').map(q => [q.s, q.d]));
const bekle = ms => new Promise(r => setTimeout(r, ms));
let adres;
const kisi = (n, ad = 'K' + n, av = '🦉') => {
  const j = String(n).padStart(32, '0');
  return async (is, g = {}) => { const r = await fetch(`${adres}/api/${is}`, { method: 'POST', body: JSON.stringify({ j, ad, av, ...g }) }); return { http: r.status, ...await r.json() }; };
};
// Maçı bitene kadar oynar. bil(no): doğru mu cevaplasın; null dönerse cevap vermez.
async function oyna(k, bil, gor = () => {}) {
  for (let v = 0, son = 0; ;) {
    const d = await k('durum', { v }); if (d.http !== 200) return d;
    v = d.v; gor(d);
    if (d.asama === 'bitti') return d;
    if (d.asama === 'soru' && d.no !== son) {
      son = d.no; const b = bil(d.no); if (b === null) continue;
      const i = d.soru.siklar.findIndex(x => (x === DOGRU[d.soru.s]) === b);
      await k('cevap', { mac: d.mac, no: d.no, sik: i });
    }
  }
}
(async () => {
  const srv = sunucuKur({ veri, sureler }); await new Promise(r => srv.listen(0, '127.0.0.1', r)); adres = 'http://127.0.0.1:' + srv.address().port;
  const [A, B, C, D] = [1, 2, 3, 4].map(n => kisi(n));

  // Hızlı 1'e 1: eşleşir, soru sürerken doğru şık sızmaz, puanlar doğru yazılır
  a.equal((await A('esles', { kisi: 2 })).asama, 'bekle');
  a.equal((await B('esles', { kisi: 2 })).oyuncular.length, 2);
  let sizinti = 0;
  const [ra, rb] = await Promise.all([oyna(A, () => true, d => { if (d.asama === 'soru' && d.dogru !== null) sizinti++; }), oyna(B, n => n % 2 ? false : null)]);
  a.equal(sizinti, 0); a.equal(ra.no, 10);
  const pa = ra.oyuncular.find(x => x.ben).p; a.ok(pa >= 100, 'A puanı ' + pa); a.equal(rb.oyuncular.find(x => x.ben).p, 0);

  // Tepki ve rövanş
  await B('tepki', { t: 1 }); await B('tepki', { t: 1 }); await B('tepki', { t: 99 });
  let d = await A('durum', { v: 0 }); a.equal(d.tepkiler.length, 1); a.equal(d.mac, 1);
  await A('rovans'); d = await A('durum', { v: 0 }); a.equal(d.asama, 'bitti');
  await B('rovans'); d = await A('durum', { v: 0 }); a.equal(d.mac, 2); a.equal(d.oyuncular[0].p, 0);
  // Rakip çıkınca kalan için maç biter
  await B('cik'); d = await A('durum', { v: 0 }); a.equal(d.asama, 'bitti'); await A('cik');
  a.equal((await A('durum', { v: 0 })).http, 404);

  // Rakip soru ortasında kaçarsa kilitlenmiş doğru cevap yine sayılır
  const [E, F] = [kisi(5), kisi(6)]; await E('esles', { kisi: 2 }); await F('esles', { kisi: 2 });
  do d = await E('durum', { v: d.v }); while (d.asama !== 'soru');
  await E('cevap', { mac: 1, no: 1, sik: d.soru.siklar.indexOf(DOGRU[d.soru.s]) }); await F('cik');
  d = await E('durum', { v: 0 }); a.equal(d.asama, 'bitti'); a.ok(d.oyuncular.find(x => x.ben).p >= 10); await E('cik');

  // Özel oda: kod, yetki, kopma
  const oda = await A('odakur'); a.match(oda.kod, /^\d{4}$/);
  a.equal((await B('katil', { kod: '0000' })).http, 404);
  a.equal((await A('basla', { kat: 'tarih' })).http, 409);
  a.equal((await B('katil', { kod: oda.kod })).http, 200); await C('katil', { kod: oda.kod });
  a.equal((await B('basla', { kat: 'tarih' })).http, 403); a.equal((await A('basla', { kat: 'constructor' })).http, 400);
  a.equal((await A('basla', { kat: 'tarih' })).http, 200); a.equal((await D('katil', { kod: oda.kod })).http, 409);
  // C hiç yoklamaz: düşmüş sayılır, A ve B yine bitirir
  const [oa] = await Promise.all([oyna(A, () => null), oyna(B, () => null)]);
  a.equal(oa.oyuncular.find(x => x.ad === 'K3').bagli, false);

  // 5'li: süre dolunca eksik kadroyla başlar
  await C('esles', { kisi: 5 }); await D('esles', { kisi: 5 });
  await Promise.all([oyna(C, () => true), oyna(D, () => true)]);

  // Sıralama yalnız hızlı maçları sayar, yeniden açılışta kalır
  d = await A('sira', { donem: 'gun' }); a.equal(d.ben.p, pa); a.equal(d.liste.length, 4); a.ok(!JSON.stringify(d).includes('000000'));
  a.equal((await A('sira', { donem: 'tum' })).ben.p, pa);
  // Girdi: hatalı kimlik, uzun ad, bilinmeyen avatar, büyük gövde, dosya kaçışı
  a.equal((await A('sira', { j: 'x' })).http, 400);
  const u = await kisi(9, ' <b>çok\u202euzun bir ad burada ', 'X')('odakur'); a.equal([...u.oyuncular[0].ad].length, 14); a.ok(!u.oyuncular[0].ad.includes('\u202e')); a.equal(u.oyuncular[0].av, '🦊');
  await a.rejects(async () => { const r = await kisi(9)('sira', { x: 'a'.repeat(5000) }); if (r.http !== 200) throw r; });
  a.equal((await fetch(adres + '/..%2fsunucu%2fsunucu.js')).status, 404); a.equal((await fetch(adres + '/')).status, 200);
  await srv.kapat();
  const srv2 = sunucuKur({ veri, sureler }); await new Promise(r => srv2.listen(0, '127.0.0.1', r)); adres = 'http://127.0.0.1:' + srv2.address().port;
  a.equal((await A('sira', { donem: 'hafta' })).ben.p, pa); await srv2.kapat();
  console.log('Tamam: sunucu');
})().catch(e => { console.error(e); process.exit(1); });
