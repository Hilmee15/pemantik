"use strict";

/* =========================================================
   Utilitas dan status
   ========================================================= */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const MIXED_ID = "campuran";

const el = {
  select: document.getElementById("kategori"),
  chip: document.getElementById("chip"),
  chipDot: document.getElementById("chipDot"),
  chipName: document.getElementById("chipName"),
  qText: document.getElementById("qText"),
  btnNew: document.getElementById("btnNew"),
  btnCopy: document.getElementById("btnCopy"),
  copyLabel: document.getElementById("copyLabel"),
  poolLeft: document.getElementById("poolLeft"),
  genError: document.getElementById("genError"),
  catGrid: document.getElementById("catGrid"),
  statCount: document.getElementById("statCount"),
  wheel: document.getElementById("wheel"),
  spinBtn: document.getElementById("spinBtn"),
  wheelResult: document.getElementById("wheelResult"),
  menuBtn: document.querySelector(".menu-btn"),
  mobilePanel: document.getElementById("mobilePanel")
};

// Kantong acak per kategori: satu ronde = seluruh isi kumpulan yang diacak,
// tanpa pengulangan sampai kantongnya habis.
const bags = {};

function shuffled(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function poolFor(id) {
  const cat = CATEGORIES.find(c => c.id === id);
  if (cat && cat.mixed) {
    return Object.keys(QUESTIONS).reduce((all, k) => all.concat(QUESTIONS[k]), []);
  }
  return QUESTIONS[id] || [];
}

function takeFromBag(id) {
  if (!bags[id] || bags[id].length === 0) {
    bags[id] = shuffled(poolFor(id));
  }
  const q = bags[id].pop();
  return { question: q, left: bags[id].length, total: poolFor(id).length };
}

let currentCatId = MIXED_ID;

function catById(id) {
  return CATEGORIES.find(c => c.id === id) || CATEGORIES[0];
}

function renderQuestion(animate) {
  try {
    const draw = takeFromBag(currentCatId);
    const cat = catById(currentCatId);
    const paint = () => {
      el.qText.textContent = draw.question;
      el.chipName.textContent = cat.name;
      el.chipDot.style.background = cat.dot;
      el.poolLeft.textContent = String(draw.left);
    };
    if (animate && !reduceMotion) {
      el.qText.classList.add("is-swapping");
      el.chip.classList.remove("is-new");
      void el.chip.offsetWidth;
      el.chip.classList.add("is-new");
      window.setTimeout(() => {
        paint();
        el.qText.classList.remove("is-swapping");
      }, 160);
    } else {
      paint();
    }
  } catch (err) {
    el.genError.hidden = false;
    el.btnNew.disabled = true;
    el.btnCopy.disabled = true;
    el.qText.textContent = "";
  }
}

/* ====== Isi dropdown, badge, dan daftar kategori ====== */
function buildSelect() {
  CATEGORIES.forEach(cat => {
    const opt = document.createElement("option");
    opt.value = cat.id;
    opt.textContent = cat.mixed ? cat.name + " (semua kategori)" : cat.name;
    el.select.appendChild(opt);
  });
  el.select.value = MIXED_ID;
}

function buildCategoryList() {
  CATEGORIES.forEach(cat => {
    const count = cat.mixed ? poolFor(MIXED_ID).length : QUESTIONS[cat.id].length;
    const li = document.createElement("button");
    li.type = "button";
    li.className = "cat-item";
    li.setAttribute("aria-label", "Pakai kategori " + cat.name + " di generator");
    li.innerHTML =
      '<span class="cat-name"><span class="dot" aria-hidden="true"></span>' +
      cat.name +
      '<span class="cat-count">' + count + " pertanyaan</span></span>" +
      '<span class="cat-desc">' + cat.desc + "</span>";
    li.querySelector(".dot").style.background = cat.dot;
    li.addEventListener("click", () => {
      el.select.value = cat.id;
      currentCatId = cat.id;
      renderQuestion(true);
      document.getElementById("generator").scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start"
      });
      window.setTimeout(() => el.qText.focus({ preventScroll: true }), reduceMotion ? 0 : 500);
    });
    el.catGrid.appendChild(li);
  });
}

/* ====== Salin ====== */
let copyTimer = null;
async function copyQuestion() {
  const text = el.qText.textContent;
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch (e) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (e2) {
      ok = false;
    }
  }
  el.copyLabel.textContent = ok ? "Tersalin!" : "Gagal menyalin";
  window.clearTimeout(copyTimer);
  copyTimer = window.setTimeout(() => {
    el.copyLabel.textContent = "Salin";
  }, 2000);
}

/* ====== Roda kategori ====== */
const WHEEL_COLORS = [
  { fill: "#FFE3CB", text: "#3E2D23" },
  { fill: "#A8431C", text: "#FFF9EF" },
  { fill: "#F2C14E", text: "#3E2D23" },
  { fill: "#4A6B54", text: "#FFF9EF" },
  { fill: "#DCE6D9", text: "#3E2D23" }
];
let wheelRotation = 0;
let wheelSpinning = false;

function drawWheel() {
  const canvas = el.wheel;
  const ctx = canvas.getContext("2d");
  const size = canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 6;
  const n = CATEGORIES.length;
  const seg = 360 / n;
  ctx.clearRect(0, 0, size, size);
  ctx.setLineDash([]);
  CATEGORIES.forEach((cat, i) => {
    const start = (i * seg - 90) * Math.PI / 180;
    const end = ((i + 1) * seg - 90) * Math.PI / 180;
    const color = WHEEL_COLORS[i % WHEEL_COLORS.length];
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, end);
    ctx.closePath();
    ctx.fillStyle = color.fill;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#FFF9EF";
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(((i + 0.5) * seg - 90) * Math.PI / 180);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color.text;
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(cat.short, r - 18, 0);
    ctx.restore();
  });
  // Titik pusat
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fillStyle = "#3E2D23";
  ctx.fill();
}

function wheelLandedIndex() {
  const n = CATEGORIES.length;
  const seg = 360 / n;
  const norm = ((360 - (wheelRotation % 360)) % 360 + 360) % 360;
  return Math.floor(norm / seg) % n;
}

function spinWheel() {
  if (wheelSpinning) return;
  wheelSpinning = true;
  el.wheelResult.textContent = "";
  const n = CATEGORIES.length;
  const seg = 360 / n;
  const target = Math.floor(Math.random() * n);
  const wantMod = (360 - (target * seg + seg / 2)) % 360;
  const currentMod = ((wheelRotation % 360) + 360) % 360;
  const delta = 360 * 5 + ((wantMod - currentMod) + 360) % 360;
  wheelRotation += delta;

  const applyResult = () => {
    const landed = wheelLandedIndex();
    const cat = CATEGORIES[landed];
    currentCatId = cat.id;
    el.select.value = cat.id;
    renderQuestion(true);
    el.wheelResult.innerHTML =
      "Roda memilih <strong>" + cat.name + "</strong>. Pertanyaan barunya sudah siap di atas. " +
      '<a href="#generator" class="jump-gen">Lihat pertanyaannya</a>';
    wheelSpinning = false;
  };

  if (reduceMotion) {
    applyResult();
    return;
  }
  el.wheel.style.transform = "rotate(" + wheelRotation + "deg)";
  const onEnd = () => {
    el.wheel.removeEventListener("transitionend", onEnd);
    applyResult();
  };
  el.wheel.addEventListener("transitionend", onEnd);
  // Jaring pengaman kalau event transitionend tidak terpicur
  window.setTimeout(() => {
    if (wheelSpinning) {
      el.wheel.removeEventListener("transitionend", onEnd);
      applyResult();
    }
  }, 4800);
}

/* ====== Menu ponsel ====== */
function setMenu(open) {
  el.mobilePanel.dataset.open = open ? "true" : "false";
  el.menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  el.menuBtn.setAttribute("aria-label", open ? "Tutup menu navigasi" : "Buka menu navigasi");
}

/* ====== Menautkan semua kontrol ====== */
function init() {
  buildSelect();
  buildCategoryList();

  const total = Object.keys(QUESTIONS).reduce((s, k) => s + QUESTIONS[k].length, 0);
  el.statCount.textContent = String(total);

  el.select.addEventListener("change", () => {
    currentCatId = el.select.value;
    renderQuestion(true);
  });
  el.btnNew.addEventListener("click", () => renderQuestion(true));
  el.btnCopy.addEventListener("click", copyQuestion);
  el.spinBtn.addEventListener("click", spinWheel);
  drawWheel();

  el.menuBtn.addEventListener("click", () => {
    setMenu(el.mobilePanel.dataset.open !== "true");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && el.mobilePanel.dataset.open === "true") setMenu(false);
  });
  document.addEventListener("click", (e) => {
    if (
      el.mobilePanel.dataset.open === "true" &&
      !el.mobilePanel.contains(e.target) &&
      !el.menuBtn.contains(e.target)
    ) {
      setMenu(false);
    }
  });
  el.mobilePanel.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", () => setMenu(false));
  });

  // Semua tautan menuju generator: gulir halus lalu fokus ke pertanyaan
  document.querySelectorAll('a[href="#generator"]').forEach(a => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      document.getElementById("generator").scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start"
      });
      window.setTimeout(() => el.qText.focus({ preventScroll: true }), reduceMotion ? 0 : 500);
    });
  });

  renderQuestion(false);
}

try {
  init();
} catch (err) {
  el.genError.hidden = false;
  el.qText.textContent = "";
}
