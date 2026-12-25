'use strict';
// ---- Çevrimiçi oyun: eşleşme, süre ve puan sunucuda (sunucu/sunucu.js), burası yalnız gösterir ----
const TABAN = location.protocol === 'file:' ? SUNUCU : '';
const onlineAcik = () => location.protocol !== 'file:' || !!SUNUCU;
let onl = null; // {d: son durum, anahtar, tepkiNo, secim}

async function api(is, g = {}) {
  if (!S.kimlik) { S.kimlik = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join(''); kaydet(); }
  let r, c;
  try {
    r = await fetch(`${TABAN}/api/${is}`, { method: 'POST', body: JSON.stringify({ j: S.kimlik, ad: benimAd(), av: S.av, ...g }), signal: AbortSignal.timeout(is === 'durum' ? 30000 : 10000) });
    c = await r.json();
  } catch { throw new Error('Sunucuya ulaşılamadı. İnternetini kontrol et.'); }
  if (!r.ok) throw Object.assign(new Error(c.hata), { http: r.status });
  return c;
}

function onlineEkrani() {
  if (!onlineAcik()) return ekran(`${baslik('Online Yarış')}<span class="bos"></span><div class="buyuk">🛠️</div><h1 style="flex:none">Online sunucu henüz açılmadı</h1><p class="soluk merkez">Şimdilik botlarla ya da tek telefonda arkadaşlarınla oynayabilirsin.</p><span class="bos"></span><button class="ana" data-a="bot">Botla Yarış</button>`, { geri: anaEkran, isler: { bot: () => kategoriEkrani('birebir') } });
  ekran(`${baslik('Online Yarış')}
    <button class="afis" style="--r:#15803d" data-a="esles:2"><b>1'e 1</b><span>Hemen bir rakip bul, 10 soru</span><span class="ik">⚔️</span></button>
    <button class="afis" style="--r:#6d28d9" data-a="esles:5"><b>5'li Yarış</b><span>2 kişi olunca kısa bir bekleme, sonra başlar</span><span class="ik">🏁</span></button>
    <h2>Arkadaşlarınla</h2>
    <div class="kutu" style="display:flex;flex-direction:column;gap:12px"><button class="ana" data-a="kur">Oda Kur</button>
      <form class="satir"><input type="text" id="kod" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" placeholder="4 haneli kod" aria-label="Oda kodu" autocomplete="off"><button class="ikinci" style="width:auto">Katıl</button></form>
      <p class="soluk">Herkes kendi telefonundan oynar, 2-10 kişi.</p></div>
    <p class="soluk merkez">Adın ve avatarın rakiplerine görünür. 1'e 1 ve 5'li maçlar online sıralamaya yazılır.</p>`,
  { geri: anaEkran, isler: { esles: n => gir('esles', { kisi: +n }), kur: () => gir('odakur') } });
  $('form').addEventListener('submit', e => { e.preventDefault(); const kod = $('#kod').value.trim(); /^\d{4}$/.test(kod) ? gir('katil', { kod }) : duyur('Kod 4 rakamdan oluşur.'); });
}

let giriliyor = false;
async function gir(is, g) {
  if (giriliyor) return;
  giriliyor = true; const benim = nesil;
  try {
    const d = await api(is, g);
    if (benim !== nesil) return api('cik').catch(() => {}); // beklerken başka ekrana geçildi
    const o = onl = { d, anahtar: '', tepkiNo: d.tepkiler.at(-1)?.n || 0, secim: false };
    onlCiz(); dongu(o);
  } catch (e) { duyur(e.message); } finally { giriliyor = false; }
}
async function dongu(o) {
  for (let hata = 0; onl === o;) {
    try {
      const d = await api('durum', { v: o.d.v });
      if (onl !== o) return;
      hata = 0; o.d = d; onlCiz();
    } catch (e) {
      if (onl !== o) return;
      if (e.http === 404 || ++hata > 6) { onl = null; onlineEkrani(); return duyur(e.http ? e.message : 'Bağlantı koptu.'); }
      if (hata === 2) duyur('Bağlantı zayıf, yeniden deneniyor…');
      await bekle(1200);
    }
  }
}
function onlCik() { onl = null; api('cik').catch(() => {}); onlineEkrani(); }
const kurSon = () => { if (!onl) return onlineEkrani(); onl.secim = false; onl.anahtar = ''; onlCiz(); };
async function odaBaslat(kat) { try { await api('basla', { kat }); } catch (e) { duyur(e.message); kurSon(); } }

const tepkiCubugu = () => `<div class="tepkiler" role="group" aria-label="Tepki gönder">${TEPKI.map((t, i) => `<button data-a="tepki:${i}" aria-label="Tepki ${t}">${t}</button>`).join('')}</div>`;
const tepkiYolla = i => { api('tepki', { t: +i }).catch(() => {}); };
const lobiSatiri = (x, ek) => `<div class="kisi ${x.ben ? 'ben' : ''}" data-k="${x.i}">${avatar(x.av, '', 'k')}<span>${kacir(x.ad)}</span><b>${ek}</b></div>`;
const yeniEkran = (o, anahtar) => o.anahtar !== anahtar && (o.anahtar = anahtar, true);

function onlCiz() {
  const o = onl, d = o.d, tur = `${d.asama}${d.mac}.${d.no}`;
  if (d.asama === 'bekle') { if (!o.secim) (d.hizli ? araCiz : lobiCiz)(o, d); }
  else if (d.asama === 'hazir') { o.secim = false; if (yeniEkran(o, tur)) hazirCiz(d); }
  else if (d.asama === 'bitti') bittiCiz(o, d);
  else soruCiz(o, d);
  for (const t of d.tepkiler) if (t.n > o.tepkiNo) {
    o.tepkiNo = t.n; const k = app.querySelector(`[data-k="${t.i}"]`); if (!k) continue;
    const b = document.createElement('span'); b.className = 'balon'; b.textContent = TEPKI[t.t]; k.append(b); setTimeout(() => b.remove(), 1800);
  }
}
function araCiz(o, d) {
  if (!yeniEkran(o, 'ara' + d.oyuncular.length)) return;
  ekran(`${baslik(d.hedef === 2 ? "1'e 1" : "5'li Yarış")}<span class="bos"></span><div class="radar">${avatar(S.av)}</div><h1 style="flex:none">Rakip aranıyor…</h1>
    <p class="soluk merkez">${d.oyuncular.length}/${d.hedef} oyuncu${d.hedef === 5 && d.oyuncular.length > 1 ? ', birazdan başlıyor' : ''}</p>${d.hedef === 5 ? d.oyuncular.map(x => lobiSatiri(x, x.ben ? 'Sen' : '')).join('') : ''}
    <span class="bos"></span><p class="soluk merkez">Kimse çıkmazsa beklemeden botla oynayabilirsin.</p><button class="ikinci" data-a="bot">Botla Oyna</button>`,
  { geri: onlCik, isler: { bot() { const besli = d.hedef === 5; onlCik(); kategoriEkrani(besli ? 'besli' : 'birebir'); } } });
}
function lobiCiz(o, d) {
  if (!yeniEkran(o, 'lobi' + d.kurucu + d.oyuncular.map(x => x.i))) return;
  ekran(`${baslik('Arkadaş Odası')}<div class="kutu merkez"><div class="soluk">Oda kodu</div><div class="kod" aria-label="${d.kod.split('').join(' ')}">${d.kod}</div><div class="soluk">Arkadaşların Online Yarış'ta bu kodu yazsın.</div></div>
    <h2>Odadakiler ${d.oyuncular.length}/${d.hedef}</h2>${d.oyuncular.map((x, i) => lobiSatiri(x, i ? '' : '👑 Kurucu')).join('')}${tepkiCubugu()}
    <span class="bos"></span>${d.kurucu ? `<button class="ana" data-a="sec" ${d.oyuncular.length < 2 ? 'disabled' : ''}>${d.oyuncular.length < 2 ? 'Arkadaşın bekleniyor' : 'Kategori Seç ve Başlat'}</button>` : '<p class="merkez">Kurucunun başlatması bekleniyor…</p>'}`,
  { geri: cikisSor('Odadan ayrılırsın.', onlCik), isler: { tepki: tepkiYolla, sec() { o.secim = true; kategoriEkrani('online'); } } });
}
function hazirCiz(d) {
  ses('rakip');
  const iki = d.oyuncular.length === 2;
  ekran(`<span class="bos"></span><h1 style="flex:none">${katBilgi(d.kat).ikon} ${katBilgi(d.kat).ad}</h1><div class="kursu" style="flex-wrap:wrap;align-items:center">${d.oyuncular.map(x => `<div>${avatar(x.av, x.ben ? 'c3' : '')}${kacir(x.ad)}</div>`).join(iki ? '<h1 style="flex:none">VS</h1>' : '')}</div>
    <div class="sayim saat" style="border:0;height:auto;background:none;animation:none">3</div><span class="bos"></span>`, { oyun: '#6d28d9', geri: cikisSor('Yarıştan çekilirsen puanın yazılmaz.', onlCik) });
  saatKur(Date.now() + d.kalan);
}
function soruCiz(o, d) {
  const q = d.soru, acik = d.asama === 'cevap';
  if (yeniEkran(o, `soru${d.mac}.${d.no}`)) {
    ekran(soruHtml({ q, no: d.no, sure: 15, tepe: yarisYolu(d.oyuncular), alt: tepkiCubugu() }), { oyun: katBilgi(q.k).renk, geri: cikisSor('Yarıştan çekilirsen puanın yazılmaz.', onlCik), isler: {
      tepki: tepkiYolla,
      async sik(i, b) {
        if (o.d.sik !== null || o.d.asama !== 'soru') return;
        const siklar = app.querySelectorAll('.sik'); siklar.forEach(x => x.disabled = true); b.classList.add('secili'); ses('dokun');
        try { await api('cevap', { mac: d.mac, no: d.no, sik: +i }); }
        catch (e) { if (o.d.asama === 'soru' && o.d.no === d.no) { siklar.forEach(x => x.disabled = false); b.classList.remove('secili'); duyur(e.message); } }
      } } });
    if (!acik) saatKur(Date.now() + d.kalan);
    o.sayildi = false;
  }
  const siklar = app.querySelectorAll('.sik');
  if (d.sik !== null) siklar.forEach((x, i) => { x.disabled = true; x.classList.toggle('secili', !acik && i === d.sik); });
  if (acik && !o.sayildi) {
    o.sayildi = true; clearInterval(sayac);
    const dogru = d.sik === d.dogru;
    siklar.forEach((x, i) => { x.disabled = true; if (i === d.dogru) x.classList.add('dogru'); else if (i === d.sik) x.classList.add('yanlis'); });
    if (d.sik === null) duyur('Süre doldu!');
    ses(dogru ? 'dogru' : 'yanlis'); cevapKaydet(q, dogru); kaydet();
  }
  yoluTasi(d.oyuncular);
  for (const x of d.oyuncular) { const k = $(`[data-k="${x.i}"]`); k.classList.toggle('tamam', !acik && x.cevapladi); k.classList.toggle('kopuk', !x.bagli); }
}
function bittiCiz(o, d) {
  const l = d.oyuncular, ben = l.find(x => x.ben), kalan = l.filter(x => x.bagli || x.ben), yer = derece(kalan, ben), berabere = yer === 1 && kalan.some(x => !x.ben && x.p === ben.p);
  if (yeniEkran(o, 'bitti' + d.mac)) {
    const kazandi = yer === 1 && !berabere, tek = kalan.length < 2;
    const odul = !ben.p ? 0 : kazandi ? (l.length > 2 ? 120 : 75) : berabere ? 40 : 15; // gerçek rakip bottan fazla kazandırır
    skorYaz('ben', d.kat, ben.p, S.av); S.altin += odul;
    if (kazandi && ben.p) { S.ist.galibiyet++; rozetVer('galip'); if (S.ist.galibiyet >= 10) rozetVer('galip10'); ses('kazan'); }
    sonucEkrani({ simge: berabere ? '🤝' : kazandi ? '🏆' : '💪', ad: tek ? 'Rakibin ayrıldı' : berabere ? 'Berabere!' : kazandi ? 'Kazandın!' : `${yer}. oldun`, satirlar: [['Altın', '+' + odul]], ek: `<div id="son" style="display:grid;gap:8px"></div><div id="tekrarla" style="display:grid;gap:10px"></div>${tepkiCubugu()}`, kutla: kazandi && ben.p > 0, geri: onlCik });
    eylem = { tepki: tepkiYolla, ev() { onlCik(); anaEkran(); }, yeni() { const kisi = d.hedef; onl = null; onlineEkrani(); gir('esles', { kisi }); }, rovans() { api('rovans').catch(e => duyur(e.message)); } };
    o.sonHtml = '';
  }
  const html = sirala(l).map(x => lobiSatiri(x, `${x.rovans ? '🔁 ' : ''}${!x.bagli && !x.ben ? 'ayrıldı · ' : ''}${sayi(x.p)}`)).join('');
  if (html === o.sonHtml) return;
  o.sonHtml = html; $('#son').innerHTML = html;
  const bekleyen = kalan.length - kalan.filter(x => x.rovans).length;
  $('#tekrarla').innerHTML = (kalan.length < 2 ? '' : ben.rovans ? `<p class="merkez">Rövanş için ${bekleyen} kişi bekleniyor…</p>` : `<button class="ana" data-a="rovans">🔁 Rövanş${kalan.some(x => x.rovans) ? ' (rakibin hazır!)' : ''}</button>`) + (d.hizli ? '<button class="ikinci" data-a="yeni">Yeni Rakip Bul</button>' : '');
}

async function onlineSira(donem = 'gun') {
  const cizim = ic => ekran(`${siraSekme(false)}${donemSekme(donem)}${ic}`, { nav: 'sira', geri: anaEkran, isler: { yer: y => y === 'yerel' && yerelSira(), donem: onlineSira, oyna: onlineEkrani, yenile: () => onlineSira(donem) } });
  if (!onlineAcik()) return cizim('<div class="buyuk">🛠️</div><p class="merkez">Online sunucu henüz açılmadı.</p>');
  cizim('<p class="soluk merkez" style="padding:40px">Yükleniyor…</p>'); const benim = nesil;
  let ic;
  try {
    const { liste, ben } = await api('sira', { donem });
    ic = liste.length ? kursu(liste) + (ben && ben.sira > liste.length ? kisiSatiri(ben.sira, ben.av, ben.ad, ben.p, true) : '') + '<p class="soluk merkez">1\'e 1 ve 5\'li online maçların puanları. İlk 50 oyuncu.</p>'
      : '<div class="buyuk">🏆</div><p class="merkez">Tablo boş. İlk sıra seni bekliyor!</p><button class="ana" data-a="oyna">Online Yarış</button>';
  } catch (e) { ic = `<div class="buyuk">📡</div><p class="merkez">${kacir(e.message)}</p><button class="ikinci" data-a="yenile">Yeniden Dene</button>`; }
  if (benim === nesil) cizim(ic);
}

// ---- Uygulama güncellemesi (yalnız APK) ----
// surum.json yayın sonrası main dalına gönderilir; oyun ortasını bölmemek için ana ekranda sorulur.
let yeniSurum = null;
async function guncelBak() {
  try {
    const r = await fetch('https://raw.githubusercontent.com/abdurrahmanayd1n/bilgic/main/surum.json', { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    const s = await r.json();
    if (r.ok && s.kod > Kabuk.surum()) { yeniSurum = s; if ($('#nav .sec')?.dataset.a === 'nav:ana') guncelSor(); }
  } catch { /* internet yoksa oyun sürer, sonraki açılışta yine bakılır */ }
}
function guncelSor() {
  if (!yeniSurum || !modal.hidden) return;
  const s = yeniSurum; yeniSurum = null; // açılış başına bir kez
  modalAc(`<div class="buyuk">🚀</div><h2>Yeni sürüm: ${kacir(s.ad)}</h2><p class="soluk">${kacir(s.not)}</p><p class="soluk">Puanların ve altının korunur. Android kurulum için onay ister.</p>
    <button class="ana" data-a="kur">Şimdi Güncelle</button><button class="ikinci" data-a="sonra">Sonra</button>`,
  { sonra: modalKapat, kur(_, b) { b.disabled = true; b.textContent = 'İndiriliyor…'; Kabuk.guncelle(); } });
}
function guncelHazir() { const b = modal.querySelector('[data-a=kur]'); if (b) { b.disabled = false; b.textContent = 'Yeniden Dene'; } }

temaUygula(); anaEkran();
if (!S.ad) profilModal();
if (window.Kabuk?.guncellenir()) guncelBak();
