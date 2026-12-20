# Mengaktifkan Peringkat Online (Firebase, gratis)

Cukup dari HP. Skor dikirim otomatis setelah menang tanpa petunjuk. Nama dan skor tampil publik.

1. Buka https://console.firebase.google.com, masuk dengan akun Google, tekan **Create a project** (nama bebas, mis. `rubik-kirana`). Matikan Google Analytics, lalu **Create**.
2. Menu **Build > Realtime Database > Create Database**. Pilih lokasi (mis. Singapore), mode **locked**, lalu **Enable**.
3. Buka tab **Rules**, ganti seluruh isinya dengan ini, lalu **Publish**:

       {
         "rules": {
           "lb": {
             "$k": {
               ".read": true,
               ".indexOn": ["time"],
               "$n": {
                 ".write": true,
                 ".validate": "newData.hasChildren(['time','moves','date']) && newData.child('time').isNumber() && newData.child('time').val() >= 3000"
               }
             }
           }
         }
       }

4. Di tab **Data**, salin alamat di bagian atas (diawali `https://` dan diakhiri `firebasedatabase.app` atau `firebaseio.com`).
5. Di GitHub buka `js/config.js` (kalau belum ada: folder `js` > Add file > Create new file > nama `config.js`), tempel satu baris ini dengan alamat Anda, lalu **Commit changes**:

       window.RMK_CONFIG = { firebaseDb: "ALAMAT-ANDA" };

   File ini milik Anda dan TIDAK ada di dalam ZIP, jadi tidak akan tertimpa saat Anda mengunggah ZIP pembaruan. Contohnya ada di `js/config.example.js`. Build ulang APK kalau ingin APK-nya juga aktif.
6. Buka game > Rekor Terbaik > **Peringkat Online**. Tamu mengisi nama sekali, akun memakai nama akunnya.

Catatan keamanan: aturan di atas membuat siapa pun bisa menulis skor, jadi skor bisa dipalsukan oleh yang paham teknis. Cocok untuk seru-seruan, bukan kompetisi resmi. Akun online lintas HP (login yang sama di banyak HP) belum ada; akun saat ini tersimpan di HP masing-masing.


## Opsi B: aturan lebih ketat (disarankan setelah Opsi A jalan)
Aturan ini hanya menerima kunci seperti `3_pemula`, hanya mengizinkan skor yang lebih baik dari skor lama pemain itu, melarang penghapusan, dan memeriksa bentuk datanya. Tempel di Realtime Database > Rules, lalu **Publish**. Uji dulu di **Rules Playground** kalau ragu. Kalau setelah ini skor tidak terkirim, kembalikan ke aturan Opsi A (di atas).

    {
      "rules": {
        "lb": {
          "$k": {
            ".validate": "$k.matches(/^(2|3|4|5|6|7|P|K|M)_(pemula|menengah|ahli)$/)",
            ".read": true,
            ".indexOn": [
              "time"
            ],
            "$n": {
              ".write": "newData.exists() && (!data.exists() || newData.child('time').val() < data.child('time').val())",
              ".validate": "$n.matches(/^[A-Za-z0-9_-]{1,16}$/) && newData.hasChildren(['name','time','moves','date']) && newData.child('name').isString() && newData.child('name').val().length <= 16 && newData.child('time').isNumber() && newData.child('time').val() >= 3000 && newData.child('time').val() <= 36000000 && newData.child('moves').isNumber() && newData.child('moves').val() >= 1 && newData.child('moves').val() <= 5000 && newData.child('date').isNumber()",
              "$other": {
                ".validate": false
              }
            }
          }
        }
      }
    }

## Cek koneksi dari dalam game
Rekor Terbaik > Peringkat Online > **🔧 CEK KONEKSI** menjelaskan penyebab masalah: alamat kosong atau salah, aturan menolak baca, atau ".indexOn" belum ada.
