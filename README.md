# Pemantik

Generator pertanyaan acak berbahasa Indonesia untuk memulai obrolan. Satu klik menghasilkan satu pertanyaan, tanpa akun, tanpa iklan, tanpa pengaturan.

**263 pertanyaan** dalam 9 kategori + mode campuran: Pembuka Obrolan, Obrolan Mendalam, Seru & Kocak, Pasangan, Teman, Trivia, Anak & Keluarga, Tim & Kerja Sama, Mau Mana?, dan Campuran.

## Fitur

- Generator satu klik dengan kategori yang bisa dipilih kapan saja.
- Tanpa pengulangan: setiap kategori punya ronde acak, dan pertanyaan tidak muncul dua kali sebelum ronde habis.
- Tombol salin untuk menempelkan pertanyaan ke chat saat acara daring.
- Roda kategori: serahkan pilihan kategori ke roda, hasilnya langsung dipakai generator.
- Sisi klien penuh (HTML, CSS, JavaScript murni), tanpa dependensi dan tanpa backend.

## Menjalankan

Buka `index.html` langsung di browser, atau sajikan lewat server statis apa pun:

```bash
python -m http.server 8080
```

lalu buka `http://localhost:8080`.

## Struktur berkas

```
index.html   struktur halaman
styles.css   seluruh gaya
data.js      kategori dan kumpulan pertanyaan
app.js       logika generator, roda, salin, dan menu
```

## Menambah pertanyaan

Semua pertanyaan tinggal di `data.js`. Tambahkan string baru ke array kategori yang sesuai, dan jumlah pada badge serta daftar kategori akan menghitung ulang secara otomatis saat halaman dimuat.

## Sumber data

Pertanyaan dikurasi dari berbagai situs pemantik obrolan dan artikel ice breaking berbahasa Indonesia, lalu ditulis ulang dengan gaya yang santai dan seragam.
