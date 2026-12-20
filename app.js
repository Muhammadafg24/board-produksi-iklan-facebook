// Tampilan board: render kolom/kartu, drag & drop, form, localStorage, ekspor CSV.
(function () {
  "use strict";
  var L = window.BoardLogic;
  var STORAGE_KEY = "board-produksi-iklan-facebook-v1";

  function isoOffset(days) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  // Data contoh — nama kampanye, PIC, dan deadline semuanya karangan buat demo.
  function seedCards() {
    return [
      { id: "c1", title: "Video unboxing produk best seller", campaign: "Promo Akhir Tahun (contoh)", format: "Video", stage: "produksi", pic: "Rani (contoh)", deadline: isoOffset(2), priority: "Tinggi", notes: "Durasi 15 detik, hook di 3 detik pertama, subtitle wajib." },
      { id: "c2", title: "Carousel 5 manfaat utama", campaign: "Promo Akhir Tahun (contoh)", format: "Carousel", stage: "review", pic: "Budi (contoh)", deadline: isoOffset(1), priority: "Tinggi", notes: "Slide terakhir CTA ke WhatsApp." },
      { id: "c3", title: "Gambar flash sale 12.12", campaign: "Flash Sale (contoh)", format: "Gambar", stage: "tayang", pic: "Rani (contoh)", deadline: isoOffset(-6), priority: "Sedang", notes: "Sudah tayang, tinggal pantau hasilnya." },
      { id: "c4", title: "Testimoni pelanggan versi story", campaign: "Branding Januari (contoh)", format: "Story/Reels", stage: "naskah", pic: "Sari (contoh)", deadline: isoOffset(5), priority: "Sedang", notes: "Minta izin pelanggan dulu sebelum pakai fotonya." },
      { id: "c5", title: "Iklan perbandingan sebelum–sesudah", campaign: "Branding Januari (contoh)", format: "Gambar", stage: "ide", pic: "Budi (contoh)", deadline: isoOffset(9), priority: "Rendah", notes: "Cek kebijakan iklan dulu, jangan janji berlebihan." },
      { id: "c6", title: "Video tutorial cara pakai", campaign: "Edukasi Produk (contoh)", format: "Video", stage: "siap", pic: "Sari (contoh)", deadline: isoOffset(0), priority: "Sedang", notes: "Thumbnail sudah dipilih, caption final." },
      { id: "c7", title: "Gambar promo bundling hemat", campaign: "Flash Sale (contoh)", format: "Gambar", stage: "produksi", pic: "Rani (contoh)", deadline: isoOffset(-2), priority: "Tinggi", notes: "Menunggu foto produk terbaru dari gudang." },
      { id: "c8", title: "Reels behind the scene packing", campaign: "Edukasi Produk (contoh)", format: "Story/Reels", stage: "ide", pic: "Budi (contoh)", deadline: "", priority: "Rendah", notes: "" }
    ];
  }

  function loadCards() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) { /* localStorage tidak tersedia, pakai data contoh */ }
    return seedCards();
  }

  var cards = loadCards();

  function saveCards() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cards)); } catch (e) { /* abaikan */ }
  }

  var els = {
    board: document.getElementById("board"),
    query: document.getElementById("f-query"),
    campaign: document.getElementById("f-campaign"),
    format: document.getElementById("f-format"),
    priority: document.getElementById("f-priority"),
    modal: document.getElementById("modal"),
    form: document.getElementById("card-form"),
    formTitle: document.getElementById("form-title"),
    formError: document.getElementById("form-error"),
    btnDelete: document.getElementById("btn-delete")
  };

  function esc(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function deadlineBadge(card) {
    if (!card.deadline) return "";
    var n = L.daysUntil(card.deadline);
    var label, cls;
    if (card.stage === "tayang") { label = "Deadline " + card.deadline; cls = "deadline-ok"; }
    else if (n < 0) { label = "Terlambat " + Math.abs(n) + " hari (" + card.deadline + ")"; cls = "deadline-danger"; }
    else if (n === 0) { label = "Deadline hari ini"; cls = "deadline-warn"; }
    else if (n <= 3) { label = "Deadline " + n + " hari lagi (" + card.deadline + ")"; cls = "deadline-warn"; }
    else { label = "Deadline " + card.deadline; cls = ""; }
    return '<span class="badge ' + cls + '">' + esc(label) + "</span>";
  }

  function cardHtml(card) {
    var idx = L.stageIndex(card.stage);
    return '<article class="card" draggable="true" data-id="' + esc(card.id) + '" tabindex="0" title="Klik buat edit">' +
      "<h3>" + esc(card.title) + "</h3>" +
      '<p class="meta">' + esc(card.campaign) + "</p>" +
      (card.pic ? '<p class="meta">PIC: ' + esc(card.pic) + "</p>" : "") +
      (card.notes ? '<p class="notes">' + esc(card.notes) + "</p>" : "") +
      '<div class="badges">' +
        '<span class="badge">' + esc(card.format) + "</span>" +
        '<span class="badge prio-' + esc(card.priority.toLowerCase()) + '">Prioritas ' + esc(card.priority) + "</span>" +
        deadlineBadge(card) +
      "</div>" +
      '<div class="card-actions">' +
        '<button type="button" data-move="-1" ' + (idx <= 0 ? "disabled" : "") + ' aria-label="Geser ke tahap sebelumnya">← Mundur</button>' +
        '<button type="button" data-move="1" ' + (idx >= L.STAGES.length - 1 ? "disabled" : "") + ' aria-label="Geser ke tahap berikutnya">Maju →</button>' +
      "</div></article>";
  }

  function currentFilter() {
    return {
      query: els.query.value,
      campaign: els.campaign.value,
      format: els.format.value,
      priority: els.priority.value
    };
  }

  function refreshCampaignOptions() {
    var selected = els.campaign.value;
    var names = L.campaignsOf(cards);
    els.campaign.innerHTML = '<option value="">Semua kampanye</option>' +
      names.map(function (n) { return '<option' + (n === selected ? " selected" : "") + ">" + esc(n) + "</option>"; }).join("");
    if (names.indexOf(selected) === -1) els.campaign.value = "";
  }

  function render() {
    var s = L.stats(cards);
    document.getElementById("stat-total").textContent = s.total;
    document.getElementById("stat-tayang").textContent = s.tayang;
    document.getElementById("stat-persen").textContent = s.persenTayang + "%";
    document.getElementById("stat-mepet").textContent = s.dueSoon;
    document.getElementById("stat-telat").textContent = s.overdue;

    refreshCampaignOptions();
    var visible = L.filterCards(cards, currentFilter());

    els.board.innerHTML = L.STAGES.map(function (stage) {
      var inStage = L.sortByDeadline(visible.filter(function (c) { return c.stage === stage.id; }));
      var body = inStage.length
        ? inStage.map(cardHtml).join("")
        : '<p class="column-empty">Belum ada kartu di tahap ini.</p>';
      return '<div class="column" data-stage="' + stage.id + '">' +
        '<div class="column-head"><span>' + esc(stage.label) + '</span>' +
        '<span class="column-count">' + inStage.length + "</span></div>" + body + "</div>";
    }).join("");

    bindCards();
  }

  function findCard(id) {
    for (var i = 0; i < cards.length; i++) if (cards[i].id === id) return cards[i];
    return null;
  }

  function bindCards() {
    els.board.querySelectorAll(".card").forEach(function (el) {
      var id = el.getAttribute("data-id");
      el.addEventListener("click", function (ev) {
        if (ev.target.closest("[data-move]")) return;
        openForm(findCard(id));
      });
      el.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") openForm(findCard(id));
      });
      el.querySelectorAll("[data-move]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var card = findCard(id);
          var next = L.moveStage(card, Number(btn.getAttribute("data-move")));
          if (next) { card.stage = next; saveCards(); render(); }
        });
      });
      el.addEventListener("dragstart", function (ev) {
        el.classList.add("dragging");
        ev.dataTransfer.setData("text/plain", id);
        ev.dataTransfer.effectAllowed = "move";
      });
      el.addEventListener("dragend", function () { el.classList.remove("dragging"); });
    });

    els.board.querySelectorAll(".column").forEach(function (col) {
      col.addEventListener("dragover", function (ev) {
        ev.preventDefault();
        col.classList.add("drag-over");
      });
      col.addEventListener("dragleave", function () { col.classList.remove("drag-over"); });
      col.addEventListener("drop", function (ev) {
        ev.preventDefault();
        col.classList.remove("drag-over");
        var card = findCard(ev.dataTransfer.getData("text/plain"));
        if (card) { card.stage = col.getAttribute("data-stage"); saveCards(); render(); }
      });
    });
  }

  // --- Form tambah/edit ---
  var stageSelect = document.getElementById("in-stage");
  stageSelect.innerHTML = L.STAGES.map(function (s) {
    return '<option value="' + s.id + '">' + esc(s.label) + "</option>";
  }).join("");

  function setVal(id, v) { document.getElementById(id).value = v || ""; }
  function getVal(id) { return document.getElementById(id).value.trim(); }

  function openForm(card) {
    els.formError.textContent = "";
    if (card) {
      els.formTitle.textContent = "Edit Kreatif";
      setVal("in-id", card.id);
      setVal("in-title", card.title);
      setVal("in-campaign", card.campaign);
      setVal("in-pic", card.pic);
      setVal("in-format", card.format);
      setVal("in-stage", card.stage);
      setVal("in-deadline", card.deadline);
      setVal("in-priority", card.priority);
      setVal("in-notes", card.notes);
      els.btnDelete.hidden = false;
    } else {
      els.formTitle.textContent = "Kreatif Baru";
      els.form.reset();
      setVal("in-id", "");
      setVal("in-priority", "Sedang");
      els.btnDelete.hidden = true;
    }
    els.modal.hidden = false;
    document.getElementById("in-title").focus();
  }

  function closeForm() { els.modal.hidden = true; }

  els.form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var data = {
      id: getVal("in-id") || "c" + Date.now().toString(36),
      title: getVal("in-title"),
      campaign: getVal("in-campaign"),
      pic: getVal("in-pic"),
      format: getVal("in-format"),
      stage: getVal("in-stage"),
      deadline: getVal("in-deadline"),
      priority: getVal("in-priority"),
      notes: getVal("in-notes")
    };
    var errors = L.validateCard(data);
    if (errors.length) { els.formError.textContent = errors.join(" "); return; }
    var existing = findCard(data.id);
    if (existing) Object.assign(existing, data); else cards.push(data);
    saveCards(); closeForm(); render();
  });

  els.btnDelete.addEventListener("click", function () {
    var id = getVal("in-id");
    var card = findCard(id);
    if (card && window.confirm('Hapus kreatif "' + card.title + '"?')) {
      cards = cards.filter(function (c) { return c.id !== id; });
      saveCards(); closeForm(); render();
    }
  });

  els.modal.querySelectorAll("[data-close]").forEach(function (el) {
    el.addEventListener("click", closeForm);
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && !els.modal.hidden) closeForm();
  });

  document.getElementById("btn-add").addEventListener("click", function () { openForm(null); });

  [els.query, els.campaign, els.format, els.priority].forEach(function (el) {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });

  document.getElementById("btn-export").addEventListener("click", function () {
    var csv = L.toCsv(L.filterCards(cards, currentFilter()));
    var blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "board-produksi-iklan-facebook.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  document.getElementById("btn-reset").addEventListener("click", function () {
    if (window.confirm("Balikin board ke data contoh awal? Perubahan kamu akan hilang.")) {
      cards = seedCards();
      saveCards(); render();
    }
  });

  saveCards();
  render();
})();
