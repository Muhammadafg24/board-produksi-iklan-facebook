# Board Produksi Kreatif Iklan Facebook

Halo, saya Muhammad Aditiya Fieri Gunawan. Ini board kanban buat ngatur
produksi materi iklan Facebook, dari ide sampai materinya sudah tayang.
Saya bikin pakai HTML, CSS, dan JavaScript biasa, tanpa framework dan
tanpa build step, jadi tinggal buka saja.

## Ini proyek konsep, bukan klien beneran

Jujur-jujuran dulu ya: proyek ini saya buat untuk portofolio berdasarkan
brief dari Portolabs yang judulnya
["Pembuatan Board Notion untuk Manajemen Produksi Kreatif Iklan Facebook"](https://portolabs.id/app/brief/pembuatan-board-notion-untuk-manajemen-produksi-kreatif-iklan-facebook).
Brief-nya sendiri singkat, intinya minta board yang jadi pusat manajemen
produksi kreatif iklan Facebook. Jadi ini bukan pekerjaan dari klien
berbayar, dan semua nama kampanye, PIC, dan deadline di dalamnya adalah
data contoh yang saya karang buat demo.

Karena brief aslinya minta Notion, saya sertakan juga
[`template-notion.md`](template-notion.md) yang isinya struktur database
Notion-nya (properti, pilihan tahap, dan tampilan yang disarankan),
biar bisa dibuat ulang langsung di Notion. Versi web di repo ini adalah
versi yang bisa langsung dicoba tanpa akun apa pun.

## Fitur

- **6 tahap produksi**: Ide → Naskah & Copy → Produksi Desain/Video →
  Review → Siap Tayang → Sudah Tayang, ditampilkan sebagai kolom board.
- **Geser kartu** antar tahap pakai drag & drop di desktop, atau tombol
  Mundur/Maju di tiap kartu (enak buat di HP).
- **Tambah, edit, hapus** kartu kreatif: judul, kampanye, PIC, format
  (Gambar/Video/Carousel/Story-Reels), tahap, deadline, prioritas, catatan.
- **Penanda deadline otomatis**: yang terlambat dikasih label merah,
  yang deadline-nya hari ini sampai 3 hari lagi dikasih label kuning.
  Kartu yang sudah tayang tidak dihitung terlambat.
- **Ringkasan di atas**: total kreatif, yang sudah tayang, persen progres,
  jumlah deadline mepet, dan jumlah yang terlambat.
- **Cari & filter** berdasarkan kata kunci, kampanye, format, dan prioritas.
- Di dalam kolom, kartu otomatis urut dari deadline paling dekat.
- **Ekspor CSV** sesuai filter yang sedang aktif, enak buat laporan.
- Data tersimpan di `localStorage` browser masing-masing, tidak dikirim
  ke server mana pun. Ada tombol reset buat balikin ke data contoh awal.
- Responsif (6 kolom di desktop, 3 di tablet, 1 di HP) dan SEO friendly
  (meta description, Open Graph, JSON-LD, `robots.txt`, `sitemap.xml`).

## Cara jalanin

Paling gampang: buka `index.html` langsung di browser.

Kalau mau pakai server lokal:

```bash
cd board-produksi-iklan-facebook
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Struktur file

| File | Isi |
|---|---|
| `index.html` | Struktur halaman + meta SEO |
| `styles.css` | Tampilan board, kartu, form, responsif |
| `logic.js` | Logika inti: tahap, deadline, statistik, filter, CSV |
| `app.js` | Render board, drag & drop, form, localStorage |
| `template-notion.md` | Struktur database Notion sesuai brief aslinya |
| `test_logic.js` | Tes otomatis buat `logic.js` |
| `robots.txt`, `sitemap.xml` | Buat SEO |

Logika intinya sengaja saya pisah di `logic.js` supaya bisa dites tanpa
browser. Tampilannya tinggal manggil fungsi-fungsi dari situ.

## Hasil tes

Tes logika saya jalanin pakai Node:

```bash
node test_logic.js
# 43 lulus, 0 gagal dari 43 tes.
```

Yang dites antara lain: geser kartu di ujung tahap, hitung terlambat dan
deadline mepet (termasuk kartu sudah tayang yang tidak boleh dihitung
terlambat), statistik dan persen tayang, filter dan pencarian, urutan
deadline, validasi form, dan escaping CSV.

Selain itu saya jalanin server lokal dan semua file (`index.html`,
`styles.css`, `app.js`, `logic.js`, `template-notion.md`, `robots.txt`,
`sitemap.xml`) kebaca dengan HTTP 200.

## Skill yang kepakai di proyek ini

JavaScript (manipulasi DOM, drag & drop HTML5, localStorage), HTML
semantik, CSS Grid/Flexbox responsif, pemisahan logika dan tampilan,
tes otomatis pakai Node, ekspor CSV, dan SEO dasar.

---

Proyek konsep berdasarkan brief Portolabs, bukan klien berbayar.
Dibuat oleh Muhammad Aditiya Fieri Gunawan.
