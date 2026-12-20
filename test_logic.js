// Tes logika board. Jalanin: node test_logic.js
"use strict";
const L = require("./logic.js");

let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; } else { fail++; console.log("GAGAL:", name); }
}
function eq(name, a, b) { check(name + " (" + a + " === " + b + ")", a === b); }

const today = new Date(2026, 11, 20); // 20 Des 2026, lokal
const card = (o) => Object.assign({
  id: "x", title: "Judul", campaign: "Promo", format: "Gambar",
  stage: "ide", pic: "Saya", deadline: "", priority: "Sedang", notes: ""
}, o);

// Tahap & geser kartu
eq("ada 6 tahap", L.STAGES.length, 6);
eq("geser maju dari ide", L.moveStage(card({ stage: "ide" }), 1), "naskah");
eq("geser mundur dari review", L.moveStage(card({ stage: "review" }), -1), "produksi");
eq("di tahap pertama tidak bisa mundur", L.moveStage(card({ stage: "ide" }), -1), null);
eq("di tahap terakhir tidak bisa maju", L.moveStage(card({ stage: "tayang" }), 1), null);
eq("tahap ngawur balikin null", L.moveStage(card({ stage: "ngawur" }), 1), null);
eq("label tahap", L.stageLabel("siap"), "Siap Tayang");

// Tanggal & deadline
check("parse tanggal valid", L.parseDate("2026-12-20") !== null);
eq("parse tanggal mustahil ditolak", L.parseDate("2026-02-30"), null);
eq("parse format salah ditolak", L.parseDate("20/12/2026"), null);
eq("hari ini = 0", L.daysUntil("2026-12-20", today), 0);
eq("kemarin = -1", L.daysUntil("2026-12-19", today), -1);
eq("3 hari lagi = 3", L.daysUntil("2026-12-23", today), 3);
eq("tanpa deadline = null", L.daysUntil("", today), null);

check("lewat deadline & belum tayang = terlambat",
  L.isOverdue(card({ deadline: "2026-12-18", stage: "produksi" }), today));
check("lewat deadline tapi sudah tayang = tidak terlambat",
  !L.isOverdue(card({ deadline: "2026-12-18", stage: "tayang" }), today));
check("deadline hari ini bukan terlambat",
  !L.isOverdue(card({ deadline: "2026-12-20" }), today));
check("deadline 2 hari lagi = mepet",
  L.isDueSoon(card({ deadline: "2026-12-22", stage: "review" }), today));
check("deadline 10 hari lagi bukan mepet",
  !L.isDueSoon(card({ deadline: "2026-12-30" }), today));
check("sudah tayang bukan mepet",
  !L.isDueSoon(card({ deadline: "2026-12-21", stage: "tayang" }), today));

// Statistik
const cards = [
  card({ id: "1", stage: "ide", deadline: "2026-12-19" }),
  card({ id: "2", stage: "produksi", deadline: "2026-12-22" }),
  card({ id: "3", stage: "tayang", deadline: "2026-12-10" }),
  card({ id: "4", stage: "tayang", deadline: "" })
];
const s = L.stats(cards, today);
eq("total kartu", s.total, 4);
eq("hitung per tahap ide", s.counts.ide, 1);
eq("hitung tayang", s.tayang, 2);
eq("persen tayang", s.persenTayang, 50);
eq("terlambat cuma 1", s.overdue, 1);
eq("mepet cuma 1", s.dueSoon, 1);
eq("board kosong persen 0", L.stats([], today).persenTayang, 0);

// Filter & cari
const mixed = [
  card({ id: "1", title: "Promo Kopi", campaign: "Desember", format: "Video", priority: "Tinggi", pic: "Rani" }),
  card({ id: "2", title: "Testimoni Pelanggan", campaign: "Desember", format: "Gambar", priority: "Rendah", pic: "Budi" }),
  card({ id: "3", title: "Flash Sale", campaign: "Januari", format: "Video", priority: "Tinggi", pic: "Rani" })
];
eq("filter kampanye", L.filterCards(mixed, { campaign: "Desember" }).length, 2);
eq("filter format+prioritas", L.filterCards(mixed, { format: "Video", priority: "Tinggi" }).length, 2);
eq("cari judul tidak peka huruf", L.filterCards(mixed, { query: "kopi" }).length, 1);
eq("cari PIC", L.filterCards(mixed, { query: "rani" }).length, 2);
eq("filter kosong balikin semua", L.filterCards(mixed, {}).length, 3);
eq("daftar kampanye unik terurut", L.campaignsOf(mixed).join("|"), "Desember|Januari");

// Urutan deadline
const sorted = L.sortByDeadline([
  card({ id: "a", title: "Tanpa deadline", deadline: "" }),
  card({ id: "b", title: "Belakangan", deadline: "2026-12-28" }),
  card({ id: "c", title: "Duluan", deadline: "2026-12-21" })
]);
eq("deadline terdekat di atas", sorted[0].id, "c");
eq("tanpa deadline paling bawah", sorted[2].id, "a");

// Validasi
eq("kartu valid tidak ada error", L.validateCard(card({ deadline: "2026-12-25" })).length, 0);
check("judul kosong error", L.validateCard(card({ title: " " })).length > 0);
check("kampanye kosong error", L.validateCard(card({ campaign: "" })).length > 0);
check("deadline ngawur error", L.validateCard(card({ deadline: "besok" })).length > 0);
check("format ngawur error", L.validateCard(card({ format: "GIF" })).length > 0);

// CSV
const csv = L.toCsv([card({ title: 'Promo "Spesial", Akhir Tahun', deadline: "2026-12-21", stage: "siap" })]);
check("csv ada header", csv.startsWith("Judul,Kampanye,Format,Tahap,PIC,Deadline,Prioritas,Catatan"));
check("csv escape koma & petik", csv.includes('"Promo ""Spesial"", Akhir Tahun"'));
check("csv tahap pakai label", csv.includes("Siap Tayang"));

console.log("\n" + pass + " lulus, " + fail + " gagal dari " + (pass + fail) + " tes.");
process.exit(fail === 0 ? 0 : 1);
