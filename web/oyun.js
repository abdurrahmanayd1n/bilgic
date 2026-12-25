'use strict';
// ---- Kayıt ----
const ANAHTAR = 'bilgic1';
const VARSAYILAN = { ad: '', av: '🦊', altin: 300, can: 10, canZaman: Date.now(), puan: 0, gorulen: {}, rozet: {}, skor: {}, etk: {}, gunluk: { son: '', seri: 0 }, ist: { dogru: 0, yanlis: 0, galibiyet: 0, kat: {} }, ses: true, tema: 'oto', kimlik: '' };
let S = structuredClone(VARSAYILAN);
try { S = { ...S, ...JSON.parse(localStorage.getItem(ANAHTAR) || '{}') }; } catch { /* bozuk kayıt: sıfırdan başla */ }
const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); } catch { duyur('Kayıt yapılamadı, depolama dolu olabilir.'); } };

const $ = s => document.querySelector(s);
const app = $('#app'), modal = $('#modal');
const kacir = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const bekle = ms => new Promise(r => setTimeout(r, ms));
const sayi = n => n.toLocaleString('tr-TR');

let duyuruT;
function duyur(m) { const d = $('#duyuru'); d.textContent = m; d.classList.add('gor'); clearTimeout(duyuruT); duyuruT = setTimeout(() => d.classList.remove('gor'), 2200); }

// ses/ klasöründen paketlenen efektler (web/sesler.js)
let ac; const cozulen = {};
async function ses(tur) {
  if (tur === 'yanlis') navigator.vibrate?.(120);
  if (!S.ses) return;
  try {
    ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume();
    cozulen[tur] ||= ac.decodeAudioData(Uint8Array.from(atob(SESLER[tur]), c => c.charCodeAt(0)).buffer);
    const o = ac.createBufferSource(); o.buffer = await cozulen[tur]; o.connect(ac.destination); o.start();
  } catch { /* ses yoksa oyun sürer */ }
}

// ---- Tema ----
// Android kabuğu telefonun temasını Kabuk.gece() ile bildirir; tarayıcıda medya sorgusu yeter.
const gece = matchMedia('(prefers-color-scheme: dark)');
const koyuMu = () => S.tema === 'koyu' || (S.tema === 'oto' && (window.Kabuk ? Kabuk.gece() : gece.matches));
function temaUygula() {
  const k = koyuMu(); document.documentElement.dataset.tema = k ? 'koyu' : 'acik';
  $('meta[name=theme-color]').content = k ? '#1d1050' : '#ded5ff';
  cubukla();
}
// Saat ve pil simgeleri: koyu zeminde, renkli soru sahnesinde ve karartılmış pencerede açık renk
const cubukla = () => window.Kabuk?.cubuk(koyuMu(), koyuMu() || app.className === 'oyun' || !modal.hidden);
// Android kabuğu saat çubuğunun yüksekliği değişince çağırır
function ustPay() { document.documentElement.style.setProperty('--pay', (window.Kabuk?.ust() || 0) + 'px'); }
ustPay();
gece.addEventListener('change', temaUygula);

const IKON = Object.fromEntries(Object.entries({
  ev: '<path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  takvim: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/>',
  kupa: '<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3c0 4 2 6 4 6M17 6h4c0 4-2 6-4 6M12 15v5M8 20h8"/>',
  madalya: '<circle cx="12" cy="15" r="6"/><path d="M9 9 6 3M15 9l3-6M12 12v5"/>',
  kisi: '<circle cx="12" cy="8" r="4.5"/><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7"/>',
  geri: '<path d="m15 5-7 7 7 7"/>', kapat: '<path d="M6 6l12 12M18 6 6 18"/>',
}).map(([k, v]) => [k, `<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true">${v}</svg>`]));

// ---- Ekran altyapısı ----
// Her ekran değişiminde nesil artar; eski ekranın bekleyen işleri kendini iptal eder.
let nesil = 0, sayac = 0, geriIsi = null, eylem = {};
function ekran(html, { geri = null, oyun = '', isler = {}, nav = '' } = {}) {
  nesil++; clearInterval(sayac); modalKapat();
  app.className = oyun ? 'oyun' : nav ? 'navli' : ''; app.style.setProperty('--r', oyun || '');
  app.innerHTML = html; geriIsi = geri; eylem = isler; scrollTo(0, 0);
  navCiz(nav); cubukla();
}
const NAV = { ana: ['ev', 'Oyna', () => anaEkran()], etkinlik: ['takvim', 'Etkinlik', () => etkinlikEkrani()], sira: ['kupa', 'Sıralama', () => siraEkrani()], rozet: ['madalya', 'Rozetler', () => rozetEkrani()], profil: ['kisi', 'Profil', () => profilEkrani()] };
function navCiz(secili) {
  const n = $('#nav'); n.hidden = !secili;
  n.innerHTML = !secili ? '' : Object.entries(NAV).map(([id, [ik, ad]]) => `<button data-a="nav:${id}" class="${id === secili ? 'sec' : ''}" ${id === secili ? 'aria-current="page"' : ''}><span>${IKON[ik]}</span>${ad}</button>`).join('');
}
const baslik = (ad, sag = '') => `<div class="ust"><button class="yuv" data-a="geri" aria-label="Geri">${IKON.geri}</button><h1>${ad}</h1>${sag || '<span style="width:48px"></span>'}</div>`;
let modalEylem = null, modalGeri = null;
function modalAc(html, isler = {}, geri = modalKapat) { modal.innerHTML = `<div role="dialog" aria-modal="true">${html}</div>`; modal.hidden = false; modalEylem = isler; modalGeri = geri; cubukla(); modal.querySelector('button,input')?.focus({ preventScroll: true }); }
function modalKapat() { modal.hidden = true; modal.innerHTML = ''; modalEylem = modalGeri = null; cubukla(); }
// Android geri tuşu da bunu çağırır; false dönerse uygulama kapanır.
function geri() { if (!modal.hidden) { modalGeri?.(); return true; } if (geriIsi) { geriIsi(); return true; } return false; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const [ad, arg] = b.dataset.a.split(':');
  if (!b.closest('.siklar, .jok')) ses('dokun');
  if (ad === 'geri') return geri();
  if (ad === 'nav') return NAV[arg][2]();
  (modal.hidden ? eylem : modalEylem)?.[ad]?.(arg, b);
});
modal.addEventListener('click', e => { if (e.target === modal && modalGeri === modalKapat) modalKapat(); });
addEventListener('keydown', e => { if (e.key === 'Escape') geri(); });
function konfeti() {
  const k = document.createElement('div'); k.className = 'konfeti';
  k.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#ffc531', '#e5263a', '#2e9e44', '#3b82f6', '#a855f7'][i % 5]};animation-delay:${Math.random() * .7}s"></i>`).join('');
  document.body.append(k); setTimeout(() => k.remove(), 3600);
}

// ---- Ortak oyuncu işleri ----
const cerceve = p => { const i = seviye(p).i; return i >= 6 ? 'c3' : i >= 4 ? 'c2' : i >= 2 ? 'c1' : ''; };
const avatar = (av, c = '', k = '') => `<div class="av ${c} ${k}" aria-hidden="true">${av}</div>`;
const benimAd = () => S.ad || 'Oyuncu';
const cuzdan = () => { canYenile(S, Date.now()); return `<span class="hap" aria-label="Altın ${S.altin}">🪙 ${sayi(S.altin)}</span><span class="hap" aria-label="Can ${S.can}">❤️ ${S.can}</span>`; };

// Skorlar gün gün, kişi ve ana kategori bazında toplanır. kim: "ben" | "bot:Ad" | "kisi:Ad"
// shortcut: günlükler hiç silinmez (yılda ~1 MB altı), localStorage 5 MB'a yaklaşırsa eski günler birleştirilmeli.
function skorYaz(kim, kat, puan, av) {
  if (!puan) return;
  const g = S.skor[gunAnahtar()] ||= {}, k = g[kim] ||= { av, p: {} }, a = anaKat(kat);
  k.av = av; k.p[a] = (k.p[a] || 0) + puan;
  if (kim === 'ben') {
    const once = seviye(S.puan).i; S.puan += puan; const s = seviye(S.puan);
    if (s.i > once) { S.altin += 100; duyur(`Yeni unvan: ${s.ad}! +100 altın`); ses('kazan'); }
  }
}
const ROZETLER = {
  ilk: ['🌱', 'İlk Doğru', 'Bir soruyu doğru bil'], seri7: ['🔥', 'Yedide Yedi', 'Tek başına 7 soruyu üst üste bil'],
  yuz: ['💯', 'Yüzlük', '100 doğru cevap ver'], bin: ['🧠', 'Binlik', '1.000 doğru cevap ver'],
  galip: ['⚔️', 'İlk Galibiyet', 'Bir yarışmayı kazan'], galip10: ['🏆', 'Yenilmez', '10 yarışma kazan'],
  hafta: ['📅', 'Sadık Oyuncu', '7 gün üst üste ödül al'], etkinlik: ['🥇', 'Altın Madalya', 'Bir etkinlikte %90 başarı'],
  ...Object.fromEntries(Object.entries(KAT).filter(([, k]) => k.ana).map(([id, k]) => ['kat_' + id, [k.ikon, `${k.ad} Ustası`, `${k.ad} alanında 50 doğru`]])),
};
function rozetVer(id) { if (S.rozet[id]) return; S.rozet[id] = gunAnahtar(); setTimeout(() => duyur(`Rozet kazandın: ${ROZETLER[id][1]} ${ROZETLER[id][0]}`), 500); }
function cevapKaydet(q, dogru) {
  S.gorulen[q.s] = (S.gorulen[q.s] || 0) + 1;
  if (!dogru) { S.ist.yanlis++; return; }
  S.ist.dogru++; const a = anaKat(q.k); S.ist.kat[a] = (S.ist.kat[a] || 0) + 1;
  rozetVer('ilk'); if (S.ist.dogru >= 100) rozetVer('yuz'); if (S.ist.dogru >= 1000) rozetVer('bin');
  if (S.ist.kat[a] >= 50) rozetVer('kat_' + a);
}

// ---- Tek soru ----
// r: {dogru, atla, kalan(sn), ms} ; cevapta(r) sonuç gösterilirken çalışır.
const JOKER = { yari: ['50:50', 50, 'Yarı yarıya'], cift: ['x2', 75, 'Çift cevap'], atla: ['⏭', 100, 'Soruyu atla'] };
const soruHtml = ({ q, no, sure, tepe, alt }) => { const k = katBilgi(q.k); return `<div id="tepe">${tepe}</div>
  <div class="bilgi"><span class="no" aria-label="Soru ${no}">${no}</span><span>${k.ikon} ${k.ad}</span>${sure ? `<span class="saat" role="timer">${sure}</span>` : '<span class="no" style="border:0">∞</span>'}</div>
  <div class="soru"><p>${kacir(q.s)}</p></div>
  <div class="siklar">${q.siklar.map((x, i) => `<button class="sik" data-a="sik:${i}">${kacir(x)}</button>`).join('')}</div>${alt}`; };
// Kalan süreyi yazar, son 5 saniyede tik sesi çalar; süre dolunca bitince() çağrılır.
function saatKur(bitis, bitince) {
  let son = -1; clearInterval(sayac);
  const isle = () => {
    const kalan = Math.max(0, Math.ceil((bitis - Date.now()) / 1000));
    if (kalan !== son) { son = kalan; const s = $('.saat'); if (s) { s.textContent = kalan; s.classList.toggle('az', kalan <= 5); } if (kalan && kalan <= 5) ses('tik'); }
    if (!kalan) { clearInterval(sayac); bitince?.(); }
  };
  sayac = setInterval(isle, 100); isle();
}
function sor({ q, no, sure = 0, tepe = '', jokerler = [], cik, cevapta }) {
  return new Promise(coz => {
    const k = katBilgi(q.k), bas = Date.now(), bitis = bas + sure * 1000;
    let kilit = false, cift = false;
    ekran(soruHtml({ q, no, sure, tepe, alt:
      jokerler.length ? `<div class="jok">${jokerler.map(j => `<button data-a="joker:${j}" aria-label="${JOKER[j][2]}, ${JOKER[j][1]} altın">${JOKER[j][0]}<small>🪙 ${JOKER[j][1]}</small></button>`).join('')}</div>` : '' }),
    { geri: cik, oyun: k.renk, isler: {
      sik(i, b) {
        if (kilit) return;
        if (q.siklar[i] === q.d) return bitir({ dogru: true });
        b.classList.add('yanlis');
        if (cift) { cift = false; b.disabled = true; ses('yanlis'); duyur('Bir hakkın daha var!'); return; }
        bitir({ dogru: false });
      },
      joker(j, b) {
        if (kilit) return;
        if (S.altin < JOKER[j][1]) return duyur('Altının yetmiyor.');
        S.altin -= JOKER[j][1]; b.disabled = true; kaydet(); ses('joker');
        const a = $('#altin'); if (a) a.textContent = sayi(S.altin);
        if (j === 'atla') return bitir({ dogru: false, atla: true });
        if (j === 'cift') { cift = true; b.classList.add('acik'); duyur('Çift cevap hakkı açık.'); return; }
        const yanlis = [...app.querySelectorAll('.sik')].filter((s, i) => q.siklar[i] !== q.d);
        const acik = yanlis.filter(s => !s.disabled);
        // Çift cevapla biri zaten elendiyse yine tek yanlış şık kalsın
        karistir(acik).slice(0, acik.length - 1).forEach(s => { s.disabled = true; s.classList.add('yok'); });
      },
    } });
    const benim = nesil;
    if (sure) saatKur(bitis, () => { duyur('Süre doldu!'); bitir({ dogru: false }); });
    async function bitir(r) {
      if (kilit) return;
      kilit = true; clearInterval(sayac);
      app.querySelectorAll('.sik').forEach((s, i) => { s.disabled = true; if (q.siklar[i] === q.d) { s.classList.remove('yok'); s.classList.add('dogru'); } });
      app.querySelectorAll('.jok button').forEach(b => b.disabled = true);
      if (!r.atla) ses(r.dogru ? 'dogru' : 'yanlis');
      const tam = { atla: false, ...r, kalan: sure ? Math.max(0, (bitis - Date.now()) / 1000) : 0, ms: Date.now() - bas };
      cevapta?.(tam); kaydet();
      await bekle(r.dogru || r.atla ? 1100 : 1900);
      if (benim === nesil) coz(tam);
    }
  });
}
const cikisSor = (metin, evet) => () => modalAc(`<h2>Çıkmak istiyor musun?</h2><p class="soluk">${metin}</p><button class="ana" data-a="kal">Devam Et</button><button class="ikinci" data-a="cik">Çık</button>`, { kal: modalKapat, cik: evet });

// ---- Ana ekran ----
const gunKalan = () => { const d = new Date(); const dk = Math.ceil((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d) / 6e4); return `${Math.floor(dk / 60)} sa ${dk % 60} dk`; };
function anaEkran() {
  const gun = gunAnahtar(), e = gunEtkinlikleri(gun)[0], hazir = S.gunluk.son !== gun;
  ekran(`<div class="ust">${cuzdan()}<span class="bos"></span><button class="hap ${hazir ? 'nokta' : ''}" style="position:relative;min-height:48px" data-a="gunluk" aria-label="Günlük ödül${hazir ? ', hazır' : ''}">🎁</button><button class="profil" data-a="nav:profil" aria-label="Profil, ${kacir(benimAd())}">${avatar(S.av, cerceve(S.puan))}</button></div>
    <button class="afis dev" style="--r:#6d28d9" data-a="online"><span class="canli">${onlineAcik() ? '● Gerçek rakipler' : 'Yakında'}</span><b>Online Yarış</b><span>1'e 1, 5'li ya da arkadaş odası</span><span class="ik">⚔️</span></button>
    <div class="iki"><button class="afis" style="--r:#c2410c" data-a="tek"><b>Tek Başına</b><span>Canın bitene kadar</span><span class="ik">🎯</span></button>
      <button class="afis" style="--r:#1d4ed8" data-a="bot"><b>Botla Yarış</b><span>İnternet gerekmez</span><span class="ik">🤖</span></button></div>
    <button class="afis" style="--r:#0f766e" data-a="nav:etkinlik"><span>Günün etkinliği · ⏱ ${gunKalan()}</span><b>${KAT[e].ad}</b><span class="ik">${KAT[e].ikon}</span></button>
    <button class="afis" style="--r:#be185d" data-a="oda"><b>Tek Telefonda Oda</b><span>2-10 kişi, telefon elden ele</span><span class="ik">👥</span></button>`,
  { nav: 'ana', isler: { online: onlineEkrani, tek: () => kategoriEkrani('tek'), bot: () => kategoriEkrani('birebir'), oda: odaEkrani, gunluk: gunlukModal } });
  guncelSor();
}
function kategoriEkrani(mod) {
  const dugme = id => { const k = katBilgi(id); return `<button class="kat" style="--r:${k.renk}" data-a="sec:${id}"><span>${k.ikon}</span>${k.ad}</button>`; };
  const ids = Object.keys(KAT), gruplar = [...new Set(ids.map(i => KAT[i].grup).filter(Boolean))];
  ekran(`${baslik('Kategoriler', '<button class="yuv" data-a="yardim" aria-label="Nasıl oynanır">?</button>')}
    ${mod === 'birebir' || mod === 'besli' ? `<div class="sekme"><button data-a="kisi:birebir" class="${mod === 'birebir' ? 'sec' : ''}" aria-pressed="${mod === 'birebir'}">1'e 1</button><button data-a="kisi:besli" class="${mod === 'besli' ? 'sec' : ''}" aria-pressed="${mod === 'besli'}">5'li yarış</button></div>` : ''}
    <div class="izgara">${['karisik', ...ids.filter(i => KAT[i].ana)].map(dugme).join('')}</div>
    ${mod === 'tek' ? gruplar.map(g => `<h2>${g}</h2><div class="izgara">${ids.filter(i => KAT[i].grup === g).map(dugme).join('')}</div>`).join('') : ''}`,
  { geri: mod === 'oda' ? odaEkrani : mod === 'online' ? kurSon : anaEkran, isler: { yardim, kisi: kategoriEkrani, sec: id => mod === 'online' ? odaBaslat(id) : mod === 'tek' ? tekBasina(id) : mod === 'oda' ? odaOyna(id) : macOyna(id, mod === 'besli' ? 4 : 1) } });
}
function yardim() {
  modalAc(`<h2>Nasıl oynanır?</h2><p class="soluk" style="text-align:left;line-height:1.6">
    ⏱ Tek başına 20, yarışmada 15 saniyen var.<br>⭐ Doğru cevap 10 puan, kalan her saniye 1 puan.<br>❤️ Tek başına oyunda her yanlış 1 can götürür. 10 dakikada 1 can yenilenir.<br>🔥 7 doğru üst üste: +50 altın.<br>
    50:50 iki yanlışı eler.<br>x2 ikinci bir cevap hakkı verir.<br>⏭ can kaybetmeden soruyu geçer.</p><button class="ana" data-a="kapat">Anladım</button>`, { kapat: modalKapat });
}

// ---- Tek başına ----
async function tekBasina(kat) {
  canYenile(S, Date.now());
  const o = { dogru: 0, yanlis: 0, puan: 0, altin: 0, seri: 0 };
  let kuyruk = [], no = 0;
  const bitti = () => sonucEkrani({ simge: '🎯', ad: `${katBilgi(kat).ad} bitti`, satirlar: [['Doğru', o.dogru], ['Yanlış', o.yanlis], ['Puan', '+' + o.puan], ['Altın', '+' + o.altin]], tekrar: () => tekBasina(kat), geri: () => kategoriEkrani('tek') });
  const tepe = () => `<div class="ust"><button class="yuv" data-a="geri" aria-label="Çık">${IKON.kapat}</button><span class="hap">🪙 <span id="altin">${sayi(S.altin)}</span></span><span class="hap">❤️ <span id="can">${S.can}</span></span><span class="bos"></span><span class="hap">⭐ <span id="puan">${o.puan}</span></span></div>
    <div class="seri" aria-label="Seri ${o.seri} / 7">${[1, 2, 3, 4, 5, 6, 7].map(i => `<i class="${i <= o.seri ? 'd' : ''}">${i}</i>`).join('')}</div>`;
  for (;;) {
    if (S.can < 1 && !await canAl(no ? bitti : () => kategoriEkrani('tek'))) return;
    if (!kuyruk.length) kuyruk = sec(kat, 20, S.gorulen);
    const q = kuyruk.shift();
    await sor({ q, no: ++no, sure: 20, tepe: tepe(), jokerler: ['yari', 'cift', 'atla'], cik: cikisSor('Kazandığın puan ve altın sende kalır.', bitti),
      cevapta(r) {
        if (r.atla) return;
        cevapKaydet(q, r.dogru);
        if (r.dogru) {
          const p = soruPuani(r.kalan); o.dogru++; o.puan += p; o.altin += 2; S.altin += 2; skorYaz('ben', q.k, p, S.av);
          if (++o.seri === 7) { o.altin += 50; S.altin += 50; rozetVer('seri7'); duyur('7 doğru üst üste! +50 altın'); ses('kazan'); }
        } else { o.yanlis++; o.seri = 0; canYenile(S, Date.now()); S.can--; }
        $('#tepe').innerHTML = tepe(); if (o.seri === 7) o.seri = 0;
      } });
  }
}
// Can bitince: altınla al ya da bitir. true dönerse oyun sürer.
function canAl(bitir) {
  return new Promise(coz => {
    const kapat = () => { modalKapat(); coz(false); bitir(); };
    modalAc(`<div class="buyuk">💔</div><h2>Canın bitti</h2><p class="soluk">10 dakikada 1 can yenilenir. Altının: ${sayi(S.altin)}</p>
      <button class="ana" data-a="al:1" ${S.altin < 100 ? 'disabled' : ''}>1 can · 🪙 100</button><button class="ikinci" data-a="al:5" ${S.altin < 400 ? 'disabled' : ''}>5 can · 🪙 400</button><button class="ikinci" data-a="bitir">Oyunu Bitir</button>`,
    { al(n) { S.can += +n; S.altin -= n === '1' ? 100 : 400; kaydet(); modalKapat(); coz(true); }, bitir: kapat }, kapat);
  });
}
function sonucEkrani({ simge, ad, satirlar, ek = '', tekrar, kutla, geri: g }) {
  kaydet(); if (kutla) konfeti();
  ekran(`${baslik('Sonuç')}<div class="buyuk oyna">${simge}</div><h1 style="flex:none">${ad}</h1>
    ${satirlar.length ? `<div class="kutu">${satirlar.map(([a, b]) => `<div class="satir" style="padding:7px 0"><span class="bos">${a}</span><b>${b}</b></div>`).join('')}</div>` : ''}${ek}
    <span class="bos"></span>${tekrar ? '<button class="ana" data-a="tekrar">Tekrar Oyna</button>' : ''}<button class="ikinci" data-a="ev">Ana Sayfa</button>`,
  { geri: g, isler: { tekrar, ev: anaEkran } });
}

// ---- Karşılıklı ----
const BOTLAR = [['Zeynep', '👩🏻'], ['Mert', '🧑🏻'], ['Elif', '👧🏻'], ['Kerem', '👨🏻‍🦱'], ['Defne', '👩🏻‍🦰'], ['Ozan', '🧔🏻'], ['Nehir', '👩🏽'], ['Tuna', '👦🏼']];
const sirala = l => [...l].sort((a, b) => b.p - a.p);
const derece = (l, x) => 1 + l.filter(y => y.p > x.p).length;
function yarisYolu(l) {
  const s = sirala(l), n = s.length;
  return `<div class="ust" style="position:absolute;z-index:2"><button class="yuv" data-a="geri" aria-label="Çık">${IKON.kapat}</button></div><div class="yol"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 76 C35 78 55 60 100 34 V100 H0Z" fill="#0004"/><path d="M0 76 C35 78 55 60 100 34" fill="none" stroke="#fff" stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-dasharray="6 5"/></svg>
    <span style="position:absolute;right:0;top:4px;font-size:22px">🏁</span>
    ${l.map(x => { const t = 1 - s.indexOf(x) / Math.max(1, n - 1); return `<div class="kosan ${x.ben ? 'ben' : ''}" data-k="${x.i}" style="left:${7 + t * 82}%;top:${66 - t * t * 28}%"><span class="der">${derece(l, x)}.</span>${avatar(x.av)}<span class="pu">${x.p}</span></div>`; }).join('')}</div>`;
}
function yoluTasi(l) {
  const s = sirala(l), n = s.length;
  for (const x of l) { const d = $(`[data-k="${x.i}"]`), t = 1 - s.indexOf(x) / Math.max(1, n - 1); d.style.left = 7 + t * 82 + '%'; d.style.top = 66 - t * t * 28 + '%'; d.querySelector('.der').textContent = derece(l, x) + '.'; d.querySelector('.pu').textContent = x.p; }
}
const kisiSatiri = (sira, av, ad, p, ben) => `<div class="kisi ${ben ? 'ben' : ''}"><span>${sira}.</span>${avatar(av, '', 'k')}<span>${kacir(ad)}</span><b>${sayi(p)}</b></div>`;
const kisiListesi = l => sirala(l).map(x => kisiSatiri(derece(l, x), x.av, x.ad, x.p, x.ben)).join('');

async function macOyna(kat, rakip) {
  const l = [{ i: 0, ad: benimAd(), av: S.av, p: 0, ben: true }, ...karistir(BOTLAR).slice(0, rakip).map(([ad, av], i) => ({ i: i + 1, ad: ad + ' 🤖', av, p: 0, guc: .45 + Math.random() * .35 }))];
  const sorular = sec(kat, 10, S.gorulen);
  for (const [i, q] of sorular.entries())
    await sor({ q, no: i + 1, sure: 15, tepe: yarisYolu(l), jokerler: ['yari', 'cift'], cik: cikisSor('Yarıştan çekilirsen puanın yazılmaz.', anaEkran),
      cevapta(r) {
        cevapKaydet(q, r.dogru);
        if (r.dogru) l[0].p += soruPuani(r.kalan);
        for (const b of l.slice(1)) if (Math.random() < b.guc) b.p += soruPuani(3 + Math.random() * 9);
        yoluTasi(l);
      } });
  // Kategori "karisik" ise puan genel sıralamaya yazılır.
  skorYaz('ben', kat, l[0].p, S.av); l.slice(1).forEach(b => skorYaz('bot:' + b.ad, kat, b.p, b.av));
  const d = derece(l, l[0]), berabere = d === 1 && l.some(x => !x.ben && x.p === l[0].p), odul = d === 1 ? (berabere ? 25 : rakip > 1 ? 80 : 50) : 10;
  S.altin += odul;
  if (d === 1 && !berabere) { S.ist.galibiyet++; rozetVer('galip'); if (S.ist.galibiyet >= 10) rozetVer('galip10'); ses('kazan'); }
  sonucEkrani({ simge: berabere ? '🤝' : d === 1 ? '🏆' : '💪', ad: berabere ? 'Berabere!' : d === 1 ? 'Kazandın!' : `${d}. oldun`, satirlar: [['Altın', '+' + odul]], ek: kisiListesi(l), tekrar: () => macOyna(kat, rakip), kutla: d === 1 && !berabere, geri: () => kategoriEkrani(rakip > 1 ? 'besli' : 'birebir') });
}

// ---- Özel oda: tek telefonda sırayla ----
const ODA_AV = ['🦊', '🐼', '🦁', '🐸', '🐯', '🐨', '🐙', '🦄', '🐧', '🐝'], ODA_SORU = 5;
let oda = [];
function odaEkrani() {
  if (!oda.length) oda = [benimAd()];
  ekran(`${baslik('Özel Oda')}<p class="soluk merkez">Herkes sırayla ${ODA_SORU} soru cevaplar. Telefonu elden ele verin.</p>
    ${oda.map((ad, i) => `<div class="kisi">${avatar(ODA_AV[i], '', 'k')}<span>${kacir(ad)}</span>${i ? `<button class="yuv" data-a="sil:${i}" aria-label="${kacir(ad)} çıkar">${IKON.kapat}</button>` : '<b>Sen</b>'}</div>`).join('')}
    ${oda.length < 10 ? '<form class="satir"><input type="text" id="yeni" maxlength="14" placeholder="Arkadaşının adı" aria-label="Arkadaşının adı" autocomplete="off"><button class="ikinci" style="width:auto">Ekle</button></form>' : ''}
    <span class="bos"></span><button class="ana" data-a="devam" ${oda.length < 2 ? 'disabled' : ''}>Kategori Seç</button>`,
  { geri: () => { oda = []; anaEkran(); }, isler: { sil(i) { oda.splice(i, 1); odaEkrani(); }, devam: () => kategoriEkrani('oda') } });
  $('form')?.addEventListener('submit', e => {
    e.preventDefault(); const ad = $('#yeni').value.trim();
    if (!ad) return;
    if (oda.some(x => x.toLocaleLowerCase('tr') === ad.toLocaleLowerCase('tr'))) return duyur('Bu ad zaten odada.');
    oda.push(ad); odaEkrani(); $('#yeni')?.focus();
  });
}
async function odaOyna(kat) {
  const l = oda.map((ad, i) => ({ i, ad, av: ODA_AV[i], p: 0 }));
  const havuzu = []; while (havuzu.length < l.length * ODA_SORU) havuzu.push(...sec(kat, l.length * ODA_SORU, S.gorulen));
  const cik = cikisSor('Oda dağılır, puanlar yazılmaz.', odaEkrani);
  for (let tur = 1; tur <= ODA_SORU; tur++) for (const x of l) {
    await new Promise(coz => ekran(`${baslik(`${tur}. Tur`)}<span class="bos"></span><div class="buyuk">${x.av}</div><h1 style="flex:none">Sıra: ${kacir(x.ad)}</h1><p class="soluk merkez">Telefonu ${kacir(x.ad)} alsın.</p><span class="bos"></span><button class="ana" data-a="hazir">Hazırım</button>`, { geri: cik, isler: { hazir: coz } }));
    const q = havuzu.pop();
    await sor({ q, no: tur, sure: 15, tepe: yarisYolu(l.map(y => ({ ...y, ben: y === x }))), cik, cevapta(r) { S.gorulen[q.s] = (S.gorulen[q.s] || 0) + 1; if (r.dogru) x.p += soruPuani(r.kalan); yoluTasi(l); } });
  }
  l.forEach(x => skorYaz(x.i ? 'kisi:' + x.ad : 'ben', kat, x.p, x.i ? x.av : S.av));
  const ilk = l.filter(x => derece(l, x) === 1); ses('kazan');
  sonucEkrani({ simge: '🏆', ad: ilk.length > 1 ? 'Berabere!' : `${kacir(ilk[0].ad)} kazandı!`, satirlar: [], ek: kisiListesi(l), tekrar: () => odaOyna(kat), kutla: true, geri: odaEkrani });
}

// ---- Etkinlikler ----
const MADALYA = { altin: ['🥇', 100], gumus: ['🥈', 60], bronz: ['🥉', 30] };
function etkinlikEkrani() {
  const gun = gunAnahtar(), yarin = gunEtkinlikleri(gunEkle(gun, 1));
  ekran(`<div class="ust"><h1>Etkinlikler</h1></div>
    <h2>Bugün · ⏱ ${gunKalan()} kaldı</h2>
    ${gunEtkinlikleri(gun).map(k => { const e = S.etk[gun + k] || { i: 0, d: 0 }, m = madalya(e.d / 20); return `<button class="afis" style="--r:${KAT[k].renk}" data-a="ac:${k}" ${e.i >= 20 ? 'disabled' : ''}><b>${KAT[k].ad}</b><span>${e.i >= 20 ? `Bitti: ${e.d}/20 ${m ? MADALYA[m][0] : ''}` : `${e.i}/20 soru`}</span><div class="cubuk" style="width:60%"><i style="width:${e.i * 5}%"></i></div><span class="ik">${KAT[k].ikon}</span></button>`; }).join('')}
    <p class="soluk merkez">Süre ve can yok. %90 altın, %70 gümüş, %50 bronz madalya.</p>
    <h2>Yarın</h2><div class="izgara">${yarin.map(k => `<div class="rozet"><span>${KAT[k].ikon}</span>${KAT[k].ad}</div>`).join('')}</div>`,
  { nav: 'etkinlik', geri: anaEkran, isler: { ac: k => etkinlikOyna(gun, k) } });
}
async function etkinlikOyna(gun, kat) {
  const e = S.etk[gun + kat] ||= { i: 0, d: 0, ms: 0 }, sorular = etkinlikSorulari(gun, kat);
  while (e.i < 20) {
    const q = sorular[e.i];
    await sor({ q, no: e.i + 1, tepe: `<div class="ust"><button class="yuv" data-a="geri" aria-label="Çık">${IKON.kapat}</button><div class="cubuk bos" style="margin:0"><i style="width:${e.i * 5}%"></i></div><span class="hap">✅ ${e.d}</span></div>`,
      cik: etkinlikEkrani, // ilerleme her cevapta kaydedilir
      cevapta(r) { cevapKaydet(q, r.dogru); e.i++; e.ms += r.ms; if (r.dogru) { e.d++; skorYaz('ben', q.k, 10, S.av); } } });
    if (e.i === 10) await new Promise(coz => ekran(`${baslik('Mola')}<div class="buyuk">☕</div><h2 class="merkez">Yarısı bitti: ${e.d}/10 doğru</h2><div class="kutu"><div class="soluk">Aklında kalsın</div>${karistir(sorular.slice(0, 10)).slice(0, 3).map(x => `<p style="padding:8px 0">${kacir(x.s)}<br><span style="color:var(--altin)">${kacir(x.d)}</span></p>`).join('')}</div><span class="bos"></span><button class="ana" data-a="devam">Devam Et</button>`, { geri: etkinlikEkrani, isler: { devam: coz } }));
  }
  const m = madalya(e.d / 20), odul = m ? MADALYA[m][1] : 10;
  S.altin += odul; if (m === 'altin') { rozetVer('etkinlik'); ses('kazan'); }
  const sn = Math.round(e.ms / 1000);
  sonucEkrani({ simge: m ? MADALYA[m][0] : '🎪', ad: `${KAT[kat].ad} tamam`, satirlar: [['Doğru', `${e.d}/20`], ['Süre', `${Math.floor(sn / 60)} dk ${sn % 60} sn`], ['Altın', '+' + odul]], geri: etkinlikEkrani });
}

// ---- Sıralama ----
const siraSekme = yerel => `<div class="ust"><h1>Sıralama</h1></div><div class="sekme"><button data-a="yer:online" class="${yerel ? '' : 'sec'}" aria-pressed="${!yerel}">🌍 Online</button><button data-a="yer:yerel" class="${yerel ? 'sec' : ''}" aria-pressed="${!!yerel}">📱 Bu telefon</button></div>`;
const donemSekme = donem => `<div class="sekme">${[['gun', 'Günlük'], ['hafta', 'Haftalık'], ['tum', 'Tümü']].map(([d, ad]) => `<button data-a="donem:${d}" class="${d === donem ? 'sec' : ''}" aria-pressed="${d === donem}">${ad}</button>`).join('')}</div>`;
const kursu = l => `<div class="kursu">${l.slice(0, 3).map((x, i) => `<div class="${['bir', 'ikincilik', 'uc'][i]}">${derece(l, x)}.${avatar(x.av, ['c3', 'c2', 'c1'][i])}${kacir(x.ad)}<br>${sayi(x.p)}</div>`).join('')}</div>${l.slice(3).map(x => kisiSatiri(derece(l, x), x.av, x.ad, x.p, x.ben)).join('')}`;
const siraEkrani = () => onlineAcik() ? onlineSira() : yerelSira();
function yerelSira(kat = '', donem = 'tum') {
  const bugun = gunAnahtar(), alt = donem === 'gun' ? bugun : donem === 'hafta' ? gunEkle(bugun, -6) : '';
  const t = {};
  for (const [g, kisiler] of Object.entries(S.skor)) if (g >= alt) for (const [kim, { av, p }] of Object.entries(kisiler)) {
    const x = t[kim] ||= { ad: kim === 'ben' ? benimAd() : kim.slice(kim.indexOf(':') + 1), av, p: 0, ben: kim === 'ben' };
    x.av = av; x.p += kat ? p[kat] || 0 : Object.values(p).reduce((a, b) => a + b, 0);
  }
  if (t.ben) t.ben.av = S.av;
  const l = sirala(Object.values(t).filter(x => x.p));
  ekran(`${siraSekme(true)}${donemSekme(donem)}
    <div class="serit">${['', ...Object.keys(KAT).filter(k => KAT[k].ana)].map(k => `<button class="hap" style="flex:none;min-height:48px;${k === kat ? 'background:var(--vurgu);color:#fff' : ''}" aria-pressed="${k === kat}" data-a="kat:${k}">${k ? KAT[k].ikon + ' ' + KAT[k].ad : '⭐ Genel'}</button>`).join('')}</div>
    ${l.length ? kursu(l) : '<div class="buyuk">📊</div><p class="merkez">Henüz puan yok. Bir oyun oyna, tablo dolsun.</p>'}
    <p class="soluk merkez">Bu telefondaki oyuncular ve bot rakipler (🤖).</p>`,
  { nav: 'sira', geri: anaEkran, isler: { yer: y => y === 'online' && onlineSira(), kat: k => yerelSira(k, donem), donem: d => yerelSira(kat, d) } });
}

// ---- Rozet, profil, günlük ödül ----
function rozetEkrani() {
  ekran(`<div class="ust"><h1>Rozetler</h1></div><p class="soluk merkez">${Object.keys(S.rozet).length}/${Object.keys(ROZETLER).length} rozet · ${sayi(S.ist.dogru)} doğru · ${sayi(S.ist.yanlis)} yanlış · ${S.ist.galibiyet} galibiyet</p>
    <div class="izgara">${Object.entries(ROZETLER).map(([id, [ik, ad, n]]) => `<div class="rozet ${S.rozet[id] ? '' : 'kapali'}"><span>${ik}</span>${ad}<div class="soluk" style="font-size:12px">${S.rozet[id] ? 'Kazanıldı' : n}</div></div>`).join('')}</div>`, { nav: 'rozet', geri: anaEkran });
}
function profilEkrani() {
  const s = seviye(S.puan), sek = (a, liste, secili) => `<div class="sekme">${liste.map(([v, ad]) => `<button data-a="${a}:${v}" class="${v === secili ? 'sec' : ''}" aria-pressed="${v === secili}">${ad}</button>`).join('')}</div>`;
  const kare = (ik, n, ad) => `<div class="rozet"><span>${ik}</span><div style="font-size:18px">${sayi(n)}</div>${ad}</div>`;
  ekran(`<div class="ust"><h1>Profil</h1></div>
    <button class="kutu satir" data-a="duzenle">${avatar(S.av, cerceve(S.puan))}<div class="bos"><div>${kacir(benimAd())}</div><div class="soluk">${s.ad} · ${sayi(S.puan)} puan</div><div class="cubuk"><i style="width:${s.oran * 100}%"></i></div><div class="soluk">${s.kalan ? `Sonraki unvana ${sayi(s.kalan)} puan` : 'En yüksek unvandasın'}</div></div><span style="color:var(--vurgu)">Düzenle</span></button>
    <div class="izgara">${kare('✅', S.ist.dogru, 'Doğru')}${kare('❌', S.ist.yanlis, 'Yanlış')}${kare('🏆', S.ist.galibiyet, 'Galibiyet')}</div>
    <h2>Görünüm</h2>${sek('tema', [['oto', 'Telefon'], ['acik', '☀️ Açık'], ['koyu', '🌙 Koyu']], S.tema)}
    <h2>Ses</h2>${sek('ses', [['1', '🔊 Açık'], ['0', '🔇 Kapalı']], S.ses ? '1' : '0')}
    <button class="ikinci" data-a="yardim">Nasıl oynanır?</button><button class="ikinci" data-a="gizlilik">Gizlilik politikası</button>`,
  { nav: 'profil', geri: anaEkran, isler: { duzenle: profilModal, yardim, gizlilik, tema(t) { S.tema = t; kaydet(); temaUygula(); profilEkrani(); }, ses(v) { S.ses = v === '1'; kaydet(); ses('dokun'); profilEkrani(); } } });
}
function gizlilik() {
  modalAc(`<iframe src="gizlilik.html#${koyuMu() ? 'koyu' : 'acik'}" title="Gizlilik politikası" style="border:0;height:65vh;flex:none"></iframe><button class="ana" data-a="kapat">Kapat</button>`, { kapat: modalKapat });
}
function profilModal() {
  let av = S.av;
  modalAc(`<h2>${S.ad ? 'Profilin' : 'Hoş geldin!'}</h2><input type="text" id="ad" maxlength="14" placeholder="Adın" aria-label="Adın" value="${kacir(S.ad)}" autocomplete="off">
    <div class="izgara" style="grid-template-columns:repeat(4,1fr)">${AVATARLAR.map(a => `<button class="av ${a === av ? 'c3' : ''}" style="margin:auto" data-a="av:${a}" aria-label="Avatar ${a}">${a}</button>`).join('')}</div>
    <p class="soluk">Adın online maçlarda ve sıralamada herkese görünür.</p><p class="soluk">Çırak bronz, Usta gümüş, Şampiyon altın çerçeve açar.</p><button class="ana" data-a="tamam">Kaydet</button>`,
  { av(a, b) { av = a; modal.querySelectorAll('.av').forEach(x => x.classList.toggle('c3', x === b)); }, tamam() { S.ad = $('#ad').value.trim() || 'Oyuncu'; S.av = av; kaydet(); $('#nav .sec')?.dataset.a === 'nav:profil' ? profilEkrani() : anaEkran(); } });
}
const ODUL = [[50, 1], [75, 1], [100, 2], [125, 2], [150, 3], [200, 3], [400, 5]];
function gunlukModal() {
  const gun = gunAnahtar(), alindi = S.gunluk.son === gun;
  const seri = alindi ? S.gunluk.seri : S.gunluk.son === gunEkle(gun, -1) ? S.gunluk.seri + 1 : 1, bu = (seri - 1) % 7;
  modalAc(`<h2>🎁 Günlük Ödül</h2><p class="soluk">Seri: ${seri}. gün. Bir gün kaçırırsan baştan başlar.</p>
    <div class="gunler">${ODUL.map(([a, c], i) => `<div class="${i === bu ? 'bugun' : ''} ${i < bu ? 'alindi' : ''}">${i + 1}. gün<br>🪙 ${a}<br>❤️ ${c}</div>`).join('')}</div>
    <button class="ana" data-a="al" ${alindi ? 'disabled' : ''}>${alindi ? 'Yarın yine gel' : 'Ödülü Al'}</button><button class="ikinci" data-a="kapat">Kapat</button>`,
  { kapat: modalKapat, al() { canYenile(S, Date.now()); S.gunluk = { son: gun, seri }; S.altin += ODUL[bu][0]; S.can += ODUL[bu][1]; if (seri >= 7) rozetVer('hafta'); kaydet(); ses('odul'); anaEkran(); duyur(`+${ODUL[bu][0]} altın, +${ODUL[bu][1]} can`); } });
}
