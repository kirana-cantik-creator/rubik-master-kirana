# RUBIK MASTER KIRANA
Dibuat oleh KIRANA CANTIK. Kritik & saran: WhatsApp +62 895-3202-08440.

## Struktur
index.html, css/style.css, js/engine.js (mesin Rubik), js/app.js (game & UI), lib/three.min.js (Three.js r128, lokal),
manifest.json + sw.js (PWA), icons/.

## Menjalankan di komputer
    cd rubik-master-kirana
    python3 -m http.server 8080
Buka http://localhost:8080 (service worker butuh http://localhost atau HTTPS; file:// tidak mendukung PWA).

## Dites di HP Android
Unggah folder ke hosting HTTPS gratis (GitHub Pages / Netlify / Cloudflare Pages). Buka di Chrome HP,
lalu menu titik tiga > "Instal aplikasi" / "Tambahkan ke layar utama". Setelah dimuat sekali, game berjalan offline.

## Jadi APK
Cara termudah: setelah hosting HTTPS aktif, buka https://www.pwabuilder.com, masukkan URL, pilih Android, unduh paket.
Alternatif Capacitor (butuh Node.js + Android Studio):
    mkdir www && cp -r index.html css js lib icons manifest.json sw.js www/
    npm init -y && npm i @capacitor/core @capacitor/cli @capacitor/android
    npx cap init "RUBIK MASTER KIRANA" id.kirana.rubikmaster --web-dir=www
    npx cap add android && npx cap sync && npx cap open android
Lalu Build > Build APK di Android Studio.

## Publikasi ke GitHub
Lihat PANDUAN_GITHUB.md (Pages untuk web, GitHub Actions untuk APK).

Peringkat online: lihat PANDUAN_FIREBASE.md. Bagikan link via WhatsApp tersedia di menu utama, Tentang, dan kartu kemenangan.

## Hak cipta
(c) 2026 KIRANA CANTIK. Seluruh hak dilindungi, lihat berkas LICENSE. Pustaka pihak ketiga: THIRD_PARTY_NOTICES.md.
