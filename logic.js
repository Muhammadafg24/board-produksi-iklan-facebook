// Logika inti board produksi kreatif iklan Facebook.
// Dipisah dari tampilan supaya bisa dites pakai Node (test_logic.js).
(function (global) {
  "use strict";

  var STAGES = [
    { id: "ide", label: "Ide" },
    { id: "naskah", label: "Naskah & Copy" },
    { id: "produksi", label: "Produksi Desain/Video" },
    { id: "review", label: "Review" },
    { id: "siap", label: "Siap Tayang" },
    { id: "tayang", label: "Sudah Tayang" }
  ];

  var FORMATS = ["Gambar", "Video", "Carousel", "Story/Reels"];
  var PRIORITIES = ["Rendah", "Sedang", "Tinggi"];

  function stageIndex(id) {
    for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return i;
    return -1;
  }

  function stageLabel(id) {
    var i = stageIndex(id);
    return i === -1 ? id : STAGES[i].label;
  }

  // Geser kartu satu tahap. Balikin tahap baru, atau null kalau sudah di ujung.
  function moveStage(card, direction) {
    var i = stageIndex(card.stage);
    if (i === -1) return null;
    var next = i + (direction > 0 ? 1 : -1);
    if (next < 0 || next >= STAGES.length) return null;
    return STAGES[next].id;
  }

  function parseDate(s) {
    if (!s || typeof s !== "string") return null;
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (d.getFullYear() !== Number(m[1]) || d.getMonth() !== Number(m[2]) - 1 || d.getDate() !== Number(m[3])) return null;
    return d;
  }

  function startOfDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  // Selisih hari deadline terhadap hari ini. Negatif = lewat.
  function daysUntil(deadline, today) {
    var d = parseDate(deadline);
    if (!d) return null;
    var t = startOfDay(today || new Date());
    return Math.round((d - t) / 86400000);
  }

  // Lewat deadline dan belum tayang = terlambat. Sudah tayang tidak dihitung.
  function isOverdue(card, today) {
    if (card.stage === "tayang") return false;
    var n = daysUntil(card.deadline, today);
    return n !== null && n < 0;
  }

  // Deadline dalam 0..3 hari dan belum tayang.
  function isDueSoon(card, today) {
    if (card.stage === "tayang") return false;
    var n = daysUntil(card.deadline, today);
    return n !== null && n >= 0 && n <= 3;
  }

  function countByStage(cards) {
    var counts = {};
    STAGES.forEach(function (s) { counts[s.id] = 0; });
    cards.forEach(function (c) { if (counts.hasOwnProperty(c.stage)) counts[c.stage]++; });
    return counts;
  }

  function stats(cards, today) {
    var counts = countByStage(cards);
    var overdue = 0, dueSoon = 0;
    cards.forEach(function (c) {
      if (isOverdue(c, today)) overdue++;
      if (isDueSoon(c, today)) dueSoon++;
    });
    var total = cards.length;
    return {
      total: total,
      counts: counts,
      overdue: overdue,
      dueSoon: dueSoon,
      tayang: counts.tayang,
      persenTayang: total === 0 ? 0 : Math.round((counts.tayang / total) * 100)
    };
  }

  function filterCards(cards, f) {
    f = f || {};
    var q = (f.query || "").trim().toLowerCase();
    return cards.filter(function (c) {
      if (f.campaign && c.campaign !== f.campaign) return false;
      if (f.format && c.format !== f.format) return false;
      if (f.priority && c.priority !== f.priority) return false;
      if (q) {
        var hay = (c.title + " " + c.campaign + " " + c.pic + " " + (c.notes || "")).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  // Di dalam satu kolom: deadline paling dekat di atas, yang tanpa deadline di bawah.
  function sortByDeadline(cards) {
    return cards.slice().sort(function (a, b) {
      var da = parseDate(a.deadline), db = parseDate(b.deadline);
      if (da && db) return da - db;
      if (da) return -1;
      if (db) return 1;
      return String(a.title).localeCompare(String(b.title));
    });
  }

  function campaignsOf(cards) {
    var seen = {}, out = [];
    cards.forEach(function (c) {
      if (c.campaign && !seen[c.campaign]) { seen[c.campaign] = true; out.push(c.campaign); }
    });
    return out.sort();
  }

  function validateCard(card) {
    var errors = [];
    if (!card.title || !String(card.title).trim()) errors.push("Judul kreatif wajib diisi.");
    if (!card.campaign || !String(card.campaign).trim()) errors.push("Nama kampanye wajib diisi.");
    if (stageIndex(card.stage) === -1) errors.push("Tahap tidak dikenal.");
    if (FORMATS.indexOf(card.format) === -1) errors.push("Format tidak dikenal.");
    if (PRIORITIES.indexOf(card.priority) === -1) errors.push("Prioritas tidak dikenal.");
    if (card.deadline && !parseDate(card.deadline)) errors.push("Format deadline harus YYYY-MM-DD yang valid.");
    return errors;
  }

  function csvCell(v) {
    var s = v === null || v === undefined ? "" : String(v);
    if (/[",\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function toCsv(cards) {
    var head = ["Judul", "Kampanye", "Format", "Tahap", "PIC", "Deadline", "Prioritas", "Catatan"];
    var lines = [head.join(",")];
    sortByDeadline(cards).forEach(function (c) {
      lines.push([c.title, c.campaign, c.format, stageLabel(c.stage), c.pic, c.deadline || "", c.priority, c.notes || ""]
        .map(csvCell).join(","));
    });
    return lines.join("\n") + "\n";
  }

  var api = {
    STAGES: STAGES, FORMATS: FORMATS, PRIORITIES: PRIORITIES,
    stageIndex: stageIndex, stageLabel: stageLabel, moveStage: moveStage,
    parseDate: parseDate, daysUntil: daysUntil, isOverdue: isOverdue,
    isDueSoon: isDueSoon, countByStage: countByStage, stats: stats,
    filterCards: filterCards, sortByDeadline: sortByDeadline,
    campaignsOf: campaignsOf, validateCard: validateCard, toCsv: toCsv
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.BoardLogic = api;
})(typeof window !== "undefined" ? window : globalThis);
