# Struktur Board Notion — Manajemen Produksi Kreatif Iklan Facebook

Brief aslinya minta board Notion. Karena saya tidak bisa membagikan template
Notion langsung dari repo ini, di bawah ini struktur database-nya — tinggal
dibuat ulang di Notion dalam beberapa menit. Versi web-nya (yang bisa langsung
dicoba) ada di `index.html`.

## Database: "Produksi Kreatif Iklan"

Buat satu database full-page, lalu tambahkan properti ini:

| Properti | Tipe di Notion | Isi / pilihan |
|---|---|---|
| Judul Kreatif | Title | Nama materi iklannya |
| Kampanye | Select | Nama kampanye, mis. Promo Akhir Tahun |
| Format | Select | Gambar, Video, Carousel, Story/Reels |
| Tahap | Status (atau Select) | Ide → Naskah & Copy → Produksi Desain/Video → Review → Siap Tayang → Sudah Tayang |
| PIC | Person (atau Text) | Penanggung jawab materi |
| Deadline | Date | Tanggal materi harus siap |
| Prioritas | Select | Rendah, Sedang, Tinggi |
| Catatan | Text | Brief singkat, ukuran materi, referensi |

## Tampilan (Views) yang disarankan

1. **Board (utama)** — view type *Board*, group by **Tahap**. Ini tampilan
   pusatnya: satu kartu = satu materi iklan, digeser antar kolom sesuai progres.
2. **Deadline Terdekat** — view type *Table*, filter Tahap bukan "Sudah Tayang",
   sort Deadline naik. Buat ngecek mana yang paling mepet.
3. **Per Kampanye** — view type *Board* atau *Table*, group by **Kampanye**,
   buat lihat beban tiap kampanye.
4. **Kalender** — view type *Calendar* berdasarkan Deadline, buat lihat
   jadwal tayang sebulan.

## Aturan main yang saya pakai

- Kartu baru selalu masuk kolom **Ide**, tidak langsung loncat ke Produksi.
- Pindah ke **Review** hanya kalau materi sudah jadi, bukan masih setengah.
- **Siap Tayang** artinya caption, thumbnail, dan ukuran file sudah final.
- Deadline yang lewat tapi belum tayang harus kelihatan — di versi web saya
  kasih label merah "Terlambat", di Notion bisa pakai filter Deadline sebelum
  hari ini + Tahap bukan Sudah Tayang.

## Catatan jujur

Struktur di atas saya rancang sendiri berdasarkan brief Portolabs
"Pembuatan Board Notion untuk Manajemen Produksi Kreatif Iklan Facebook"
(https://portolabs.id/app/brief/pembuatan-board-notion-untuk-manajemen-produksi-kreatif-iklan-facebook).
Ini proyek konsep untuk portofolio, bukan template pesanan klien berbayar.
