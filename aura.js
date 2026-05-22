// AuraScope — deterministic aura reader (client-side only)

// ── Hash ──────────────────────────────────────────────────────
function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return h >>> 0;
}
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Aura archetypes ──────────────────────────────────────────
// Each: name, label, palette (5 hex), and reading templates.
const ARCHETYPES = [
  { name: "Solar Flare",        label: "Bold · Radiant · Untamed",      palette: ["#FF4D6D","#FF8A3D","#FFD23F","#FF6AD5","#7B1E7A"] },
  { name: "Midnight Velvet",    label: "Deep · Reflective · Magnetic",   palette: ["#1B0036","#3A0070","#7B2CBF","#9D4EDD","#F4ACFB"] },
  { name: "Crystal Tide",       label: "Cool · Clear · Endless",         palette: ["#001F3F","#0077B6","#00B4D8","#90E0EF","#CAF0F8"] },
  { name: "Sage Garden",        label: "Grounded · Wise · Quiet Power",  palette: ["#2D3A2E","#4F6F52","#86A789","#D2E3C8","#F7F9F2"] },
  { name: "Lavender Haze",      label: "Soft · Dreamy · Romantic",       palette: ["#3C096C","#7B2CBF","#C77DFF","#E0AAFF","#F8E1FF"] },
  { name: "Ember Wolf",         label: "Fierce · Loyal · Brave",         palette: ["#1A0F0A","#52201A","#A8351E","#E76F51","#F4A261"] },
  { name: "Cyber Bloom",        label: "Electric · Future · Limitless",  palette: ["#0F0F23","#5B5BFF","#FF2EC4","#00F5D4","#F0FF42"] },
  { name: "Honey Sun",          label: "Warm · Joyful · Generous",       palette: ["#5C2A00","#C16E00","#F2A93B","#FFD45A","#FFF1A8"] },
  { name: "Ocean Drift",        label: "Calm · Adaptive · Open",         palette: ["#013A63","#01497C","#2A9D8F","#83C5BE","#EDF6F9"] },
  { name: "Rose Quartz",        label: "Gentle · Healing · Devoted",     palette: ["#5C0032","#A4133C","#FF4D6D","#FFB3C1","#FFE5EC"] },
  { name: "Aurora Veil",        label: "Otherworldly · Curious · Free",  palette: ["#0D1B2A","#1B998B","#06D6A0","#A0FFE6","#F0FFF4"] },
  { name: "Stormcaller",        label: "Intense · Honest · Unstoppable", palette: ["#0A0A14","#22223B","#4A4E69","#9A8C98","#F2E9E4"] },
  { name: "Peach Bloom",        label: "Playful · Sweet · Spontaneous",  palette: ["#7B2A12","#E76F51","#F4A261","#FFCDB2","#FFE8D6"] },
  { name: "Indigo Mystic",      label: "Insightful · Quiet · Knowing",   palette: ["#10002B","#240046","#3C096C","#5A189A","#9D4EDD"] },
  { name: "Citrus Spark",       label: "Vibrant · Witty · Alive",        palette: ["#264653","#2A9D8F","#E9C46A","#F4A261","#E76F51"] },
  { name: "Snow Petal",         label: "Pure · Composed · Refined",      palette: ["#1F2937","#4B5563","#9CA3AF","#E5E7EB","#FFFFFF"] },
  { name: "Coral Reef",         label: "Bright · Social · Buoyant",      palette: ["#003049","#D62828","#F77F00","#FCBF49","#EAE2B7"] },
  { name: "Moonlit Forest",     label: "Mysterious · Poetic · Loyal",    palette: ["#0D2818","#1B4332","#52796F","#84A98C","#CAD2C5"] },
  { name: "Gold Phoenix",       label: "Resilient · Reborn · Royal",     palette: ["#3A0CA3","#7209B7","#F72585","#FFB703","#FFD60A"] },
  { name: "Plum Velvet",        label: "Sensual · Quiet · Confident",    palette: ["#231942","#5E548E","#9F86C0","#BE95C4","#E0B1CB"] },
  { name: "Iceberg Sky",        label: "Sharp · Lucid · Honest",         palette: ["#03045E","#0077B6","#48CAE4","#ADE8F4","#FFFFFF"] },
  { name: "Cherry Static",      label: "Loud · Loved · Unforgettable",   palette: ["#370617","#9D0208","#DC2F02","#F48C06","#FFBA08"] },
  { name: "Galactic Tide",      label: "Cosmic · Wandering · Vast",      palette: ["#03071E","#370617","#6A040F","#9D0208","#F48C06"] },
  { name: "Mint Whisper",       label: "Fresh · Light · Kind",           palette: ["#1B4332","#40916C","#74C69D","#B7E4C7","#D8F3DC"] },
];

const READINGS = {
  energy: [
    "You enter rooms and the air shifts. People feel it before they see you.",
    "Your energy moves like a slow tide — quiet, then everywhere at once.",
    "There's a steady current under everything you do. It doesn't burn out.",
    "You operate on a frequency most can't tune into. Trust it.",
  ],
  calm: [
    "Even in chaos, something inside you stays still. That's a superpower.",
    "Your stillness teaches the people around you how to breathe.",
    "You hold space without needing to fill it. Rare.",
    "Calm isn't your absence of feeling — it's how deeply you process.",
  ],
  magnetism: [
    "You don't chase. People orient themselves toward you naturally.",
    "Connection finds you because you don't perform for it.",
    "Your presence is the message. Words are optional.",
    "The right people recognize you instantly. The wrong ones never will.",
  ],
  clarity: [
    "You see straight through pretense. It scares some people. Good.",
    "Your mind sharpens under pressure — clarity is your default state.",
    "You name things others avoid naming. That's how you free them.",
    "Truth has a frequency, and yours is dialed in.",
  ],
};

const CLOSERS = [
  "This week, protect your peace and follow the thing that keeps catching your attention.",
  "Say less. The right person is already listening.",
  "What you've been quietly building is closer than it looks.",
  "Trust the pattern. You've been right about it the whole time.",
  "Stop explaining yourself to people who only understand on paper.",
  "Your next chapter starts the moment you stop rehearsing it.",
];

// ── Compute aura ─────────────────────────────────────────────
function computeAura(name, vibe) {
  const seedStr = (name.trim().toLowerCase() + "::" + vibe.trim().toLowerCase());
  const h = fnv1a(seedStr || "auras");
  const rand = mulberry32(h);

  const archetype = ARCHETYPES[Math.floor(rand() * ARCHETYPES.length)];

  // Scores 30-95 with archetype-flavored bias
  const score = (base) => Math.round(base + (rand() - 0.5) * 24);
  const energy   = Math.max(20, Math.min(99, score(60 + rand() * 30)));
  const calm     = Math.max(20, Math.min(99, score(55 + rand() * 35)));
  const magnet   = Math.max(20, Math.min(99, score(58 + rand() * 32)));
  const clarity  = Math.max(20, Math.min(99, score(52 + rand() * 36)));

  const pick = (arr) => arr[Math.floor(rand() * arr.length)];

  const reading = [
    pick(READINGS.energy),
    pick(READINGS.calm),
    pick(READINGS.magnetism),
    pick(READINGS.clarity),
  ];
  // Pick 2 unique reading lines and one closer
  const indices = new Set();
  while (indices.size < 2) indices.add(Math.floor(rand() * reading.length));
  const picked = [...indices].map((i) => reading[i]);
  const closer = pick(CLOSERS);

  return {
    archetype,
    scores: { energy, calm, magnet, clarity },
    reading: picked.join(" ") + " " + closer,
    seed: h,
  };
}

// ── Aura visual (canvas) ─────────────────────────────────────
function drawAura(canvas, aura) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Background
  ctx.fillStyle = "#050510";
  ctx.fillRect(0, 0, w, h);

  const palette = aura.archetype.palette;
  const rand = mulberry32(aura.seed ^ 0xA5A5A5);

  // Soft starfield
  for (let i = 0; i < 90; i++) {
    const x = rand() * w, y = rand() * h, r = rand() * 1.4 + 0.2;
    ctx.globalAlpha = 0.18 + rand() * 0.5;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Concentric aura rings (radial gradient layered)
  const cx = w / 2, cy = h / 2;
  for (let i = 0; i < 5; i++) {
    const radius = 90 + i * 70 + rand() * 24;
    const grad = ctx.createRadialGradient(cx, cy, radius * 0.05, cx, cy, radius);
    const c1 = palette[i % palette.length];
    const c2 = palette[(i + 2) % palette.length];
    grad.addColorStop(0, c1 + "ff");
    grad.addColorStop(0.55, c2 + "66");
    grad.addColorStop(1, c2 + "00");
    ctx.fillStyle = grad;
    ctx.globalCompositeOperation = "lighter";
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";

  // Core orb
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 90);
  core.addColorStop(0, "#ffffff");
  core.addColorStop(0.5, palette[2] + "cc");
  core.addColorStop(1, palette[2] + "00");
  ctx.fillStyle = core;
  ctx.beginPath(); ctx.arc(cx, cy, 90, 0, Math.PI * 2); ctx.fill();

  // Particle trails
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 280; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = 60 + rand() * 280;
    const x = cx + Math.cos(angle) * dist;
    const y = cy + Math.sin(angle) * dist;
    ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
    ctx.globalAlpha = 0.4 + rand() * 0.5;
    ctx.beginPath(); ctx.arc(x, y, rand() * 2.4 + 0.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}

// ── Share card (canvas-generated PNG) ────────────────────────
function buildCard(aura, name) {
  const W = 1080, H = 1350; // 4:5 (TikTok / IG-friendly)
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");

  // BG gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0a0a18");
  bg.addColorStop(1, "#1a0a30");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // Aura visualization in upper portion
  const aw = 800, ah = 800;
  const ax = (W - aw) / 2, ay = 80;
  const off = document.createElement("canvas");
  off.width = aw; off.height = ah;
  drawAura(off, aura);
  ctx.drawImage(off, ax, ay);

  // Soft fade under aura
  const fade = ctx.createLinearGradient(0, ay + ah - 200, 0, ay + ah + 80);
  fade.addColorStop(0, "rgba(10,10,24,0)");
  fade.addColorStop(1, "rgba(10,10,24,1)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, ay + ah - 200, W, 280);

  // Text block
  ctx.fillStyle = "#9aa0c0";
  ctx.font = "500 28px -apple-system, Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(aura.archetype.label.toUpperCase(), W / 2, ay + ah + 30);

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 84px -apple-system, Inter, sans-serif";
  ctx.fillText(aura.archetype.name, W / 2, ay + ah + 110);

  if (name) {
    ctx.fillStyle = "#c0c0ff";
    ctx.font = "500 32px -apple-system, Inter, sans-serif";
    ctx.fillText("for " + name.trim(), W / 2, ay + ah + 160);
  }

  // Palette swatches
  const pal = aura.archetype.palette;
  const sw = 96, gap = 16;
  const totalW = pal.length * sw + (pal.length - 1) * gap;
  let x = (W - totalW) / 2;
  const y = ay + ah + 200;
  for (const hex of pal) {
    ctx.fillStyle = hex;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, sw, sw, 18);
    else ctx.rect(x, y, sw, sw);
    ctx.fill();
    x += sw + gap;
  }

  // Footer brand
  ctx.fillStyle = "#9aa0c0";
  ctx.font = "500 24px -apple-system, Inter, sans-serif";
  ctx.fillText("AuraScope · what's your aura?", W / 2, H - 50);

  return c;
}

// ── Wire up UI ───────────────────────────────────────────────
const $ = (id) => document.getElementById(id);

let currentAura = null;
let currentName = "";

function setBar(id, v) { $(id).style.width = v + "%"; }

function reveal() {
  const name = $("name").value;
  const vibe = $("vibe").value;
  if (!vibe.trim() && !name.trim()) {
    $("vibe").focus();
    return;
  }
  const aura = computeAura(name, vibe);
  currentAura = aura;
  currentName = name;

  $("aura-label").textContent = aura.archetype.label;
  $("aura-name").textContent = aura.archetype.name;
  $("aura-reading").textContent = aura.reading;

  // Palette
  const pal = $("palette");
  pal.innerHTML = "";
  for (const hex of aura.archetype.palette) {
    const s = document.createElement("div");
    s.className = "swatch";
    s.style.background = hex;
    s.dataset.hex = hex;
    s.title = hex;
    s.onclick = () => navigator.clipboard?.writeText(hex);
    pal.appendChild(s);
  }

  // Animate bars after reveal
  $("result-card").classList.remove("hidden");
  drawAura($("aura-canvas"), aura);

  // Reset bars then animate
  ["bar-energy", "bar-calm", "bar-magnet", "bar-clarity"].forEach((id) => setBar(id, 0));
  setTimeout(() => {
    setBar("bar-energy", aura.scores.energy);
    setBar("bar-calm", aura.scores.calm);
    setBar("bar-magnet", aura.scores.magnet);
    setBar("bar-clarity", aura.scores.clarity);
  }, 50);

  $("result-card").scrollIntoView({ behavior: "smooth", block: "start" });
}

function reset() {
  $("result-card").classList.add("hidden");
  $("vibe").focus();
}

function downloadCard() {
  if (!currentAura) return;
  const card = buildCard(currentAura, currentName);
  const link = document.createElement("a");
  link.download = "aura-" + currentAura.archetype.name.toLowerCase().replace(/\s+/g, "-") + ".png";
  link.href = card.toDataURL("image/png");
  link.click();
}

async function shareCard() {
  if (!currentAura) return;
  const card = buildCard(currentAura, currentName);
  const text = `My aura is ${currentAura.archetype.name} — ${currentAura.archetype.label}. What's yours?`;

  card.toBlob(async (blob) => {
    const file = new File([blob], "aura.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "My Aura", text });
        return;
      } catch (e) { /* fall through */ }
    }
    // Fallback: copy text + download
    if (navigator.clipboard) {
      try { await navigator.clipboard.writeText(text); } catch (e) {}
    }
    downloadCard();
    alert("Card downloaded. Reading copied to clipboard.");
  }, "image/png");
}

document.addEventListener("DOMContentLoaded", () => {
  $("reveal").addEventListener("click", reveal);
  $("again").addEventListener("click", reset);
  $("download").addEventListener("click", downloadCard);
  $("share").addEventListener("click", shareCard);

  $("vibe").addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") reveal();
  });
});
