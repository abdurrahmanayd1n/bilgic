'use strict';
// Bilgiç çevrimiçi sunucusu. Bağımlılık yok: node sunucu/sunucu.js
// Ortam: PORT (8765), VERI (sıralama dosyası), PROXY=1 (önünde ters vekil varsa IP'yi X-Forwarded-For'dan oku)
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { KAT, sec, soruPuani, AVATARLAR, TEPKI } = require('../web/sorular.js');

const SORU_SAYISI = 10, ODA_MAX = 10, ODA_SINIRI = 2000;
const SURELER = { hazir: 3000, soru: 15000, cevap: 2600, kopma: 12000, yoklama: 20000, besli: 15000, omur: 30 * 60e3 };

function sunucuKur({ veri = path.join(__dirname, 'siralama.json'), sureler = {}, proxy = false } = {}) {
  const T = { ...SURELER, ...sureler };
  const odalar = new Map(), nerede = new Map(); // oyuncu id -> oda kodu

  // ---- Sıralama ----
  let puanlar = { gun: {}, tum: {} };
  if (fs.existsSync(veri)) puanlar = JSON.parse(fs.readFileSync(veri, 'utf8')); // bozuksa üstüne yazmak yerine açılmasın
  let yazT = null;
  const diskeYaz = () => { clearTimeout(yazT); yazT = null; fs.writeFileSync(veri + '.yeni', JSON.stringify(puanlar)); fs.renameSync(veri + '.yeni', veri); };
  const trGun = (n = 0) => new Date(Date.now() + 3 * 3600e3 - n * 864e5).toISOString().slice(0, 10);
  function puanYaz(o) {
    const g = trGun(), son = trGun(6);
    for (const k of Object.keys(puanlar.gun)) if (k < son) delete puanlar.gun[k];
    for (const t of [puanlar.gun[g] ||= {}, puanlar.tum]) { const x = t[o.id] ||= { p: 0 }; x.ad = o.ad; x.av = o.av; x.p += o.p; }
    yazT ||= setTimeout(() => { try { diskeYaz(); } catch (e) { yazT = null; console.error('Sıralama yazılamadı:', e.message); } }, 1000);
  }
  function siralama(donem, id) {
    let t = puanlar.tum;
    if (donem !== 'tum') {
      t = {};
      for (const [g, k] of Object.entries(puanlar.gun)) if (g >= trGun(donem === 'gun' ? 0 : 6)) for (const [i, x] of Object.entries(k)) t[i] = { ad: x.ad, av: x.av, p: (t[i]?.p || 0) + x.p };
    }
    const l = Object.entries(t).sort((a, b) => b[1].p - a[1].p).map(([i, x], n) => ({ sira: n + 1, ad: x.ad, av: x.av, p: x.p, ben: i === id }));
    return { liste: l.slice(0, 50), ben: l.find(x => x.ben) || null };
  }

  // ---- Oda ----
  const bagli = o => !o.gitti && (o.acik > 0 || Date.now() - o.son < T.kopma);
  const canli = oda => oda.oyuncular.filter(bagli);
  function goster(oda, id) {
    const q = oda.sorular?.[oda.no], acik = oda.asama === 'cevap';
    return {
      kod: oda.kod, v: oda.v, asama: oda.asama, hizli: oda.hizli, hedef: oda.hedef, kat: oda.kat, mac: oda.mac, no: oda.no + 1, toplam: SORU_SAYISI,
      kalan: Math.max(0, oda.bitis - Date.now()),
      kurucu: oda.oyuncular[0]?.id === id,
      oyuncular: oda.oyuncular.map(o => ({ i: o.id, ad: o.ad, av: o.av, p: o.p, ben: o.id === id, bagli: bagli(o), cevapladi: o.sik !== null, rovans: o.rovans })),
      soru: q && (oda.asama === 'soru' || acik) ? { s: q.s, k: q.k, siklar: q.siklar } : null,
      sik: oda.oyuncular.find(o => o.id === id)?.sik ?? null,
      dogru: acik ? q.siklar.indexOf(q.d) : null,
      tepkiler: oda.tepkiler,
    };
  }
  function degisti(oda) {
    oda.v++;
    for (const b of oda.bekleyen.splice(0)) b.yolla();
  }
  function asamaya(oda, asama, ms) {
    oda.asama = asama; oda.bitis = Date.now() + ms; clearTimeout(oda.t);
    const sonraki = { hazir: soruyaGec, soru: cevabiAc, cevap: () => oda.no + 1 < SORU_SAYISI ? (oda.no++, soruyaGec(oda)) : macBitir(oda) }[asama];
    if (sonraki) oda.t = setTimeout(() => sonraki(oda), ms);
    degisti(oda);
  }
  function basla(oda) {
    oda.oyuncular = oda.oyuncular.filter(o => bagli(o) || (nerede.delete(o.id), false));
    oda.mac++; oda.no = 0; oda.sorular = sec(oda.kat, SORU_SAYISI, oda.gorulen);
    for (const q of oda.sorular) oda.gorulen[q.s] = (oda.gorulen[q.s] || 0) + 1;
    for (const o of oda.oyuncular) { o.p = 0; o.sik = null; o.rovans = false; }
    asamaya(oda, 'hazir', T.hazir);
  }
  function soruyaGec(oda) { for (const o of oda.oyuncular) { o.sik = null; o.kazanc = 0; } asamaya(oda, 'soru', T.soru); }
  function cevabiAc(oda) { for (const o of oda.oyuncular) o.p += o.kazanc; asamaya(oda, 'cevap', T.cevap); }
  function macBitir(oda) {
    if (oda.hizli) for (const o of canli(oda)) if (o.p) puanYaz(o);
    asamaya(oda, 'bitti', 0);
  }
  const herkesCevapladi = oda => oda.asama === 'soru' && canli(oda).every(o => o.sik !== null);
  function rovansBak(oda) { const c = canli(oda); if (oda.asama === 'bitti' && c.length > 1 && c.every(o => o.rovans)) { basla(oda); return true; } }
  function odaSil(oda) { clearTimeout(oda.t); odalar.delete(oda.kod); for (const o of oda.oyuncular) if (nerede.get(o.id) === oda.kod) nerede.delete(o.id); for (const b of oda.bekleyen.splice(0)) b.yolla(); }
  function odaKur(ek) {
    if (odalar.size >= ODA_SINIRI) throw hata(503, 'Sunucu dolu, biraz sonra dene.');
    let kod; do kod = String(crypto.randomInt(1000, 10000)); while (odalar.has(kod));
    const oda = { kod, v: 1, asama: 'bekle', bitis: 0, hizli: false, hedef: ODA_MAX, kat: 'karisik', mac: 0, no: 0, oyuncular: [], tepkiler: [], tepkiNo: 0, bekleyen: [], gorulen: {}, dogum: Date.now(), ...ek };
    odalar.set(kod, oda); return oda;
  }
  function gir(oda, o) { ayril(o.id); oda.oyuncular.push({ ...o, p: 0, sik: null, kazanc: 0, rovans: false, acik: 0, son: Date.now(), gitti: false, tepkiSon: 0 }); nerede.set(o.id, oda.kod); }
  function ayril(id) {
    const oda = odalar.get(nerede.get(id)); nerede.delete(id);
    const o = oda?.oyuncular.find(x => x.id === id); if (!o) return;
    o.gitti = true; o.acik = 0;
    toparla(oda); degisti(oda);
  }
  // Kopanları işler. Maçta kalan tek kişiyse maç biter; beklemede listeden düşer.
  function toparla(oda) {
    const c = canli(oda);
    if (!c.length) return odaSil(oda);
    if (oda.asama === 'bekle') {
      for (const o of oda.oyuncular) if (!c.includes(o)) nerede.delete(o.id);
      if (c.length !== oda.oyuncular.length) { oda.oyuncular = c; degisti(oda); }
    } else if (oda.asama !== 'bitti') {
      if (c.length < 2) { if (oda.asama === 'soru') for (const o of c) o.p += o.kazanc; macBitir(oda); } else if (herkesCevapladi(oda)) cevabiAc(oda);
    } else rovansBak(oda);
  }
  const supurge = setInterval(() => {
    for (const oda of odalar.values()) {
      const c = canli(oda).length;
      if (Date.now() - oda.dogum > T.omur && (oda.asama === 'bekle' || oda.asama === 'bitti')) { odaSil(oda); continue; }
      if (c !== oda.canliSayi) { oda.canliSayi = c; toparla(oda); if (odalar.has(oda.kod)) degisti(oda); }
      if (oda.asama === 'bekle' && oda.hizli && oda.oyuncular.length > 1 && Date.now() - oda.dogum > T.besli) basla(oda);
    }
    for (const [ip, x] of sayaclar) if (Date.now() > x.bitis) sayaclar.delete(ip);
  }, Math.min(1000, T.kopma / 2));
  supurge.unref();

  // ---- İstekler ----
  const hata = (kod, mesaj) => Object.assign(new Error(mesaj), { kod });
  const odam = o => { const oda = odalar.get(nerede.get(o.id)), ben = oda?.oyuncular.find(x => x.id === o.id); if (!ben) throw hata(404, 'Oda kapandı.'); return { oda, ben }; };
  const API = {
    esles(o, { kisi }) {
      const hedef = kisi === 5 ? 5 : 2;
      ayril(o.id);
      let oda = [...odalar.values()].find(x => x.hizli && x.hedef === hedef && x.asama === 'bekle' && canli(x).length && x.oyuncular.length < hedef);
      if (!oda) oda = odaKur({ hizli: true, hedef });
      gir(oda, o);
      if (oda.oyuncular.length === hedef) basla(oda); else degisti(oda);
      return goster(oda, o.id);
    },
    odakur(o) { const oda = odaKur(); gir(oda, o); return goster(oda, o.id); },
    katil(o, { kod }, ip) {
      const oda = odalar.get(String(kod));
      if (!oda || oda.hizli) { sinir('kod' + ip, 15, 60e3); throw hata(404, 'Bu kodla açık oda yok.'); }
      if (oda.oyuncular.some(x => x.id === o.id && !x.gitti)) return goster(oda, o.id);
      if (oda.asama !== 'bekle') throw hata(409, 'Oyun başlamış, bitmesini bekle.');
      if (oda.oyuncular.length >= ODA_MAX) throw hata(409, 'Oda dolu.');
      gir(oda, o); degisti(oda); return goster(oda, o.id);
    },
    basla(o, { kat }) {
      const { oda } = odam(o);
      if (oda.hizli || oda.asama !== 'bekle' || oda.oyuncular[0].id !== o.id) throw hata(403, 'Oyunu yalnız oda kurucusu başlatır.');
      if (kat !== 'karisik' && !Object.hasOwn(KAT, kat)) throw hata(400, 'Kategori yok.');
      if (canli(oda).length < 2) throw hata(409, 'En az 2 kişi gerekli.');
      oda.kat = kat; basla(oda); return {};
    },
    cevap(o, { mac, no, sik }) {
      const { oda, ben } = odam(o);
      if (oda.asama !== 'soru' || oda.mac !== mac || oda.no + 1 !== no || ben.sik !== null || !Number.isInteger(sik) || sik < 0 || sik > 3) return {};
      const q = oda.sorular[oda.no];
      ben.sik = sik; ben.kazanc = q.siklar[sik] === q.d ? soruPuani((oda.bitis - Date.now()) / 1000) : 0;
      if (herkesCevapladi(oda)) cevabiAc(oda); else degisti(oda);
      return {};
    },
    tepki(o, { t }) {
      const { oda, ben } = odam(o);
      if (!Number.isInteger(t) || !TEPKI[t] || Date.now() - ben.tepkiSon < 800) return {};
      ben.tepkiSon = Date.now(); oda.tepkiler = [...oda.tepkiler, { n: ++oda.tepkiNo, i: o.id, t }].slice(-10);
      degisti(oda); return {};
    },
    rovans(o) { const { oda, ben } = odam(o); if (oda.asama !== 'bitti') return {}; ben.rovans = true; if (!rovansBak(oda)) degisti(oda); return {}; },
    cik(o) { ayril(o.id); return {}; },
    sira(o, { donem }) { return siralama(['gun', 'hafta'].includes(donem) ? donem : 'tum', o.id); },
  };
  // Uzun yoklama: oda değişene ya da süre dolana kadar yanıt bekletilir.
  function durum(o, { v }, res, yanit) {
    const { oda, ben } = odam(o);
    ben.son = Date.now();
    if (oda.v !== v) return yanit(200, goster(oda, o.id));
    ben.acik++;
    let bitti = false;
    const birak = () => { if (bitti) return false; bitti = true; clearTimeout(t); ben.acik = Math.max(0, ben.acik - 1); ben.son = Date.now(); oda.bekleyen = oda.bekleyen.filter(x => x !== b); return true; };
    const b = { yolla() { if (!birak()) return; if (!odalar.has(oda.kod) || ben.gitti) yanit(404, { hata: 'Oda kapandı.' }); else yanit(200, goster(oda, o.id)); } };
    const t = setTimeout(b.yolla, T.yoklama);
    oda.bekleyen.push(b); res.on('close', birak);
  }

  const sayaclar = new Map();
  function sinir(anahtar, en, ms) {
    let x = sayaclar.get(anahtar);
    if (!x || Date.now() > x.bitis) sayaclar.set(anahtar, x = { n: 0, bitis: Date.now() + ms });
    if (++x.n > en) throw hata(429, 'Çok hızlı istek geldi, biraz bekle.');
  }
  const kimlik = g => {
    if (typeof g.j !== 'string' || !/^[0-9a-f]{32}$/.test(g.j)) throw hata(400, 'Kimlik eksik.');
    const ad = [...String(g.ad ?? '').normalize('NFC').replace(/[\p{C}\p{Z}]+/gu, ' ').trim()].slice(0, 14).join('') || 'Oyuncu';
    return { id: crypto.createHash('sha256').update(g.j).digest('hex').slice(0, 16), ad, av: AVATARLAR.includes(g.av) ? g.av : AVATARLAR[0] };
  };
  const govde = req => new Promise((coz, at) => {
    let n = 0; const p = [];
    req.on('data', d => { n += d.length; if (n > 2048) { at(hata(413, 'İstek çok büyük.')); req.destroy(); } else p.push(d); });
    req.on('end', () => { try { const g = JSON.parse(Buffer.concat(p)); if (!g || typeof g !== 'object') throw 0; coz(g); } catch { at(hata(400, 'Geçersiz istek.')); } });
    req.on('error', at);
  });

  const WEB = path.join(__dirname, '../web'), TUR = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
  const dosyalar = new Set(fs.readdirSync(WEB));

  const srv = http.createServer(async (req, res) => {
    const yanit = (kod, veri) => { if (res.writableEnded || res.destroyed) return; res.writeHead(kod, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(veri)); };
    try {
      const yol = req.url.split('?')[0];
      if (req.method === 'GET') {
        const ad = yol === '/' ? 'index.html' : yol.slice(1);
        if (!dosyalar.has(ad)) return yanit(404, { hata: 'Yok.' });
        res.writeHead(200, { 'Content-Type': `${TUR[path.extname(ad)] || 'application/octet-stream'}; charset=utf-8`, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
        return res.end(await fs.promises.readFile(path.join(WEB, ad)));
      }
      const is = yol.startsWith('/api/') ? yol.slice(5) : '';
      if (req.method !== 'POST' || (is !== 'durum' && !Object.hasOwn(API, is))) return yanit(404, { hata: 'Yok.' });
      const ip = (proxy && req.headers['x-forwarded-for']?.split(',').pop().trim()) || req.socket.remoteAddress;
      sinir(ip, 400, 10e3); // aynı mobil IP'yi çok kişi paylaşabilir, sınır geniş
      const g = await govde(req), o = kimlik(g);
      if (is === 'durum') return durum(o, g, res, yanit);
      yanit(200, API[is](o, g, ip));
    } catch (e) {
      if (!e.kod) console.error(e);
      yanit(e.kod || 500, { hata: e.kod ? e.message : 'Sunucu hatası.' });
    }
  });
  srv.kapat = () => { clearInterval(supurge); for (const o of [...odalar.values()]) odaSil(o); if (yazT) diskeYaz(); srv.closeAllConnections(); return new Promise(r => srv.close(r)); };
  return srv;
}

module.exports = { sunucuKur };
if (require.main === module) {
  const srv = sunucuKur({ veri: process.env.VERI, proxy: process.env.PROXY === '1' });
  const port = +process.env.PORT || 8765;
  srv.listen(port, process.env.PROXY === '1' ? '127.0.0.1' : undefined, () => console.log('Bilgiç sunucusu: http://localhost:' + port));
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => srv.kapat().then(() => process.exit(0)));
}
