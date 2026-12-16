# Panduan: Web + APK RUBIK MASTER KIRANA di GitHub

Catatan: alur kerja ini belum pernah saya jalankan langsung. Kalau ada langkah yang gagal, buka log di tab Actions dan kirim pesan errornya.

## A. Unggah proyek ke GitHub (pakai komputer, paling mudah)
1. Masuk/daftar di https://github.com.
2. Klik **+** (kanan atas) > **New repository**. Nama: `rubik-master-kirana`. Pilih **Public**. Jangan centang README. Klik **Create repository**.
3. Ekstrak `rubik-master-kirana.zip` di komputer. Buka folder hasil ekstrak. Pastikan terlihat `index.html`, `css`, `js`, `lib`, `icons`, `package.json`, dan folder tersembunyi `.github`
   (Windows: View > Show > Hidden items. Mac: Cmd+Shift+titik).
4. Di halaman repo klik **uploading an existing file**. Seret SELURUH ISI folder (bukan foldernya) ke halaman, termasuk `.github`. Tunggu sampai semua terunggah, lalu **Commit changes**.
5. Cek: di repo harus ada `index.html` di halaman utama, dan `.github/workflows/build-apk.yml`.

Alternatif lewat terminal (Git terpasang):
    cd rubik-master-kirana
    git init && git add -A && git commit -m "RUBIK MASTER KIRANA v1.0"
    git branch -M main
    git remote add origin https://github.com/USERNAME/rubik-master-kirana.git
    git push -u origin main

## B. Web (GitHub Pages)
1. Di repo: **Settings > Pages**.
2. Source: **Deploy from a branch**. Branch: **main**, folder **/(root)**. Klik **Save**.
3. Tunggu 1-3 menit, lalu buka: `https://USERNAME.github.io/rubik-master-kirana/`
4. Di Chrome HP: menu titik tiga > **Instal aplikasi**. Setelah dimuat sekali, bisa dimainkan offline.

## C. APK Android (dibuat otomatis oleh GitHub)
1. Buka tab **Actions**. Jika muncul tombol untuk mengaktifkan workflow, klik.
2. Pilih **Build APK** di kiri > **Run workflow** > **Run workflow**.
3. Tunggu 5-10 menit sampai ada tanda centang hijau.
4. Klik proses yang selesai. Di bagian **Artifacts** unduh `rubik-master-kirana-apk` (berisi `RubikMasterKirana.apk`).
5. Di HP: ekstrak, buka file APK, izinkan "Instal dari sumber tidak dikenal".

APK yang dibuat adalah versi debug (cukup untuk uji coba dan dibagikan ke teman). Untuk Google Play dibutuhkan APK/AAB release yang ditandatangani dan akun developer.

### Tautan unduh permanen (Release)
Di repo: **Releases > Create a new release** > Tag `v1.0.0` > **Publish release**. Workflow berjalan sendiri dan melampirkan `RubikMasterKirana.apk` ke halaman Release.

## D. Memperbarui game
1. Ubah file, lalu commit ke `main` (web Pages ikut diperbarui sendiri).
2. Naikkan `VERSI` di `sw.js` (misal `rmk-v11`) agar HP yang sudah memasang menerima pembaruan.
3. Untuk APK baru: jalankan lagi Build APK, atau buat Release dengan tag baru (v1.0.1).

## E. Masalah umum
- Halaman Pages 404: pastikan `index.html` ada di akar repo (bukan di dalam subfolder) dan tunggu beberapa menit.
- Build APK merah: buka langkah yang gagal di log. Langkah ikon boleh gagal, ikon bawaan akan dipakai.
- Folder `.github` tidak ikut terunggah: unggah ulang lewat drag-and-drop folder `.github`, atau pakai cara terminal.
- Nomor WhatsApp di README/aplikasi akan terlihat publik di repo Public. Hapus dari README kalau tidak ingin.

## F. Sinkron otomatis (satu unggahan memperbarui semuanya)
Setelah `unzip.yml` dan `build-apk.yml` versi terbaru dipasang di repo (tempel isinya lewat ikon pensil di GitHub):
1. Hapus `rubik-master-kirana.zip` lama di repo kalau masih ada, lalu unggah ZIP baru ke halaman utama repo (Add file > Upload files).
2. GitHub otomatis: mengekstrak ZIP > memperbarui file proyek > web GitHub Pages ikut diperbarui > membuat APK baru.
3. APK terbaru selalu ada di tab **Releases** (rilis bernama `terbaru`). Tautan tetap:
   `https://github.com/USERNAME/rubik-master-kirana/releases/download/terbaru/RubikMasterKirana.apk`
Catatan: file di folder `.github/workflows` tidak ikut diperbarui oleh ekstraksi (batasan GitHub), jadi kalau saya memberi versi baru kedua file itu, tempel manual satu kali.
