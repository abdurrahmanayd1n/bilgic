# Bilgiç

İnternetsiz ve reklamsız Android bilgi yarışması. 21 kategori, 659 soru.

## İndir

**[bilgic.apk](https://github.com/abdurrahmanayd1n/bilgic/releases/latest/download/bilgic.apk)** (Android 8 ve üstü)

Dosyayı telefonda aç. Android sorarsa tarayıcına "bilinmeyen uygulama yükleme" izni ver.

## Modlar

- **Tek başına:** Canın bitene kadar, 20 saniyelik sorular ve üç joker.
- **Karşılıklı:** Bot rakiplerle 1'e 1 ya da 5'li yarış.
- **Özel oda:** 2-10 kişi, tek telefonda sırayla.
- **Etkinlikler:** Her gün üç yeni konu, süre sınırı yok.

Çevrimiçi oyun henüz yok. İlerleme yalnız telefonda saklanır.

## Geliştirme

Oyun `web/` içinde düz HTML, CSS ve JavaScript'tir; `android/` onu WebView ile paketler.

```
node test.js            # soru bankası ve oyun mantığı kontrolü
bash android/build.sh   # APK (Windows, Git Bash, Android SDK 35, build-tools 36.1.0, JDK)
```

Bağımsız bir projedir; herhangi bir yayın kuruluşuyla bağlantısı yoktur.
