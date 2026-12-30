// Aftertone website interactions — vanilla ES module, zero dependencies.

const NOTCH_STATES = {
  idle: {
    tag: "",
    status: "Standing by",
    meta: "Menu bar ready · 0.0% CPU",
    label: "Waiting for hotkey",
    text: "Click into any app and press Right ⌥ to start.",
    chip: "Idle · Right ⌥ to dictate",
    engine: "TinyASR · 34 MB · 33 MB idle RAM",
    badge: "Menu bar · Ready",
  },
  listening: {
    tag: "",
    status: "Listening…",
    meta: "Quiet stretch · static dots",
    label: "Mic armed — silence detected",
    text: "…waiting for speech (libfvad 20 ms window)…",
    chip: "Listening · Quiet",
    engine: "libfvad · 52 KB · zero model",
    badge: "In-memory audio only",
  },
  speaking: {
    tag: "",
    status: "Listening…",
    meta: "Speech active · live bars",
    label: "Speaking into Notes",
    text: "“Um, send it to John, no sorry, Mike, on Tuesday morning.”",
    chip: "Speaking · Voice detected",
    engine: "TinyASR · 34 MB · 33 MB idle RAM",
    badge: "Instant cleanup · Local",
  },
  transcribing: {
    tag: "CLEAN",
    status: "Cleaning transcript…",
    meta: "Blood WASM · 0 host imports",
    label: "Running Blood + WASM core",
    text: "Stripping “um” · resolving “John → Mike” · casing “Tuesday”",
    chip: "Cleaning locally",
    engine: "aftertone_core.wasm · 196 KB",
    badge: "Deterministic pass",
  },
  translating: {
    tag: "FR",
    status: "Translating to French…",
    meta: "Hy-MT3 1.8B · offline",
    label: "Spoken command consumed",
    text: "“Send it to Mike on Tuesday morning.” → French",
    chip: "Translating offline",
    engine: "Hy-MT3 1.8B · 102 languages",
    badge: "Command removed",
  },
  success: {
    tag: "DONE",
    status: "Inserted & Copied",
    meta: "Live target · Notes",
    label: "Inserted directly into Notes",
    text: "Send it to Mike on Tuesday morning.",
    chip: "Inserted & Copied · 100% local",
    engine: "Direct AX verified",
    badge: "Done · 0 bytes uploaded",
  },
};

const CLEANUP_PRESETS = {
  backtrack: {
    raw: "um send it to john no sorry mike on tuesday morning",
    clean: "Send it to Mike on Tuesday morning.",
    label: "Aftertone output",
    badge: "Blood WASM · Instant",
    changes: [
      { text: "− “um” filler", cls: "is-removed" },
      { text: "↶ John → Mike", cls: "is-removed" },
      { text: "✓ Cased & punctuated", cls: "is-good" },
    ],
  },
  fillers: {
    raw: "uh i i think we should like you know ship the the mac build tonight",
    clean: "I think we should ship the Mac build tonight.",
    label: "Aftertone output",
    badge: "Blood WASM · Instant",
    changes: [
      { text: "− “uh”, “like”, “you know”", cls: "is-removed" },
      { text: "− accidental repeats", cls: "is-removed" },
      { text: "✓ Clean prose", cls: "is-good" },
    ],
  },
  commands: {
    raw: "first item buy milk new line second item call alex scratch that call jordan",
    clean: "First item: buy milk\nSecond item: call Jordan",
    label: "Aftertone output",
    badge: "Blood WASM · Instant",
    changes: [
      { text: "⌘ “new line” applied", cls: "is-translated" },
      { text: "↶ “scratch that” consumed", cls: "is-removed" },
      { text: "✓ No leaked commands", cls: "is-good" },
    ],
  },
  format: {
    raw: "email zahin at example dot com about the november fifth deadline",
    clean: "Email zahin@example.com about the November 5th deadline.",
    label: "Aftertone output",
    badge: "Blood WASM · Instant",
    changes: [
      { text: "✓ Email normalized", cls: "is-good" },
      { text: "✓ Date formatted", cls: "is-good" },
    ],
  },
  question: {
    raw: "wait did we already test the offline translation model on android",
    clean: "Wait, did we already test the offline translation model on Android?",
    label: "Aftertone output",
    badge: "Blood WASM · Instant",
    changes: [
      { text: "✓ Kept as question", cls: "is-good" },
      { text: "✓ Never answers you", cls: "is-good" },
    ],
  },
  fr: {
    raw: "hello the train arrives tomorrow morning translate this to french",
    clean: "Bonjour, le train arrive demain matin.",
    label: "Translated to French (offline)",
    badge: "Hy-MT3 1.8B · Offline",
    changes: [
      { text: "⌘ “translate this to french” removed", cls: "is-removed" },
      { text: "⇄ Offline FR output", cls: "is-translated" },
    ],
  },
  bn: {
    raw: "the train arrives tomorrow translate this to bengali",
    clean: "ট্রেনটি আগামীকাল আসবে।",
    label: "Translated to Bengali (offline)",
    badge: "Hy-MT3 1.8B · Offline",
    changes: [
      { text: "⌘ “translate this to bengali” removed", cls: "is-removed" },
      { text: "⇄ Offline BN output", cls: "is-translated" },
    ],
  },
};

const LANG_NAMES = new Intl.DisplayNames(["en"], { type: "language" });
function langLabel(code) {
  if (!code) return "";
  if (code === "auto") return "Multilingual";
  if (code === "ku-Kurmanji") return "Kurdish (Kurmanji)";
  if (code === "ku-Sorani") return "Kurdish (Sorani)";
  if (code === "uz-Cyrl") return "Uzbek (Cyrillic)";
  if (code === "uz-Latn") return "Uzbek (Latin)";
  try {
    return LANG_NAMES.of(code) || code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

function fmtMB(bytes) {
  const mb = bytes / 1e6;
  return mb >= 1000 ? `${(mb / 1000).toFixed(2)} GB` : `${Math.round(mb)} MB`;
}

// Header scroll state + mobile menu
const header = document.getElementById("siteHeader");
window.addEventListener("scroll", () => {
  header.classList.toggle("is-scrolled", window.scrollY > 18);
}, { passive: true });

const menuToggle = document.getElementById("menuToggle");
const mobileDrawer = document.getElementById("mobileDrawer");
menuToggle?.addEventListener("click", () => {
  const open = mobileDrawer.hasAttribute("hidden");
  mobileDrawer.toggleAttribute("hidden", !open);
  menuToggle.setAttribute("aria-expanded", String(open));
});
mobileDrawer?.querySelectorAll("a").forEach((a) => {
  a.addEventListener("click", () => {
    mobileDrawer.setAttribute("hidden", "");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Toast feedback
const toast = document.getElementById("toast");
let toastTimer;
function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2100);
}

// Copy buttons
document.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-copy]");
  if (!btn) return;
  const val = btn.getAttribute("data-copy") || "";
  try {
    await navigator.clipboard.writeText(val);
    const old = btn.textContent;
    btn.textContent = "Copied";
    showToast("Copied to clipboard");
    setTimeout(() => { btn.textContent = old; }, 1400);
  } catch {
    showToast("Select and copy manually");
  }
});

// Interactive MacBook Notch Simulator
const notchEl = document.getElementById("dynamicNotch");
const notchTag = document.getElementById("notchTag");
const notchStatusText = document.getElementById("notchStatusText");
const notchMetaText = document.getElementById("notchMetaText");
const mockStageLabel = document.getElementById("mockStageLabel");
const mockTranscript = document.getElementById("mockTranscript");
const mockResultChip = document.getElementById("mockResultChip");
const mockEngineChip = document.getElementById("mockEngineChip");
const mockModeBadge = document.getElementById("mockModeBadge");
const stateButtons = [...document.querySelectorAll("[data-notch-state]")];
const playDemoBtn = document.getElementById("playDemoBtn");
let demoTimer = null;

function setNotchState(state) {
  const info = NOTCH_STATES[state] || NOTCH_STATES.speaking;
  notchEl.dataset.state = state;
  notchTag.textContent = info.tag;
  notchStatusText.textContent = info.status;
  notchMetaText.textContent = info.meta;
  mockStageLabel.textContent = info.label;
  mockTranscript.textContent = info.text;
  mockResultChip.textContent = info.chip;
  mockEngineChip.textContent = info.engine;
  mockModeBadge.textContent = info.badge;
  stateButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.notchState === state));
}

stateButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    clearTimeout(demoTimer);
    demoTimer = null;
    setNotchState(btn.dataset.notchState);
  });
});

function runDemoSequence() {
  clearTimeout(demoTimer);
  const seq = [
    ["listening", 1000],
    ["speaking", 1900],
    ["transcribing", 1500],
    ["success", 2400],
  ];
  let idx = 0;
  function step() {
    if (idx >= seq.length) return;
    const [st, delay] = seq[idx++];
    setNotchState(st);
    if (idx < seq.length) demoTimer = setTimeout(step, delay);
  }
  step();
}

playDemoBtn?.addEventListener("click", runDemoSequence);

// Press Right Option on real keyboard to cycle the hero demo
const cycleOrder = ["idle", "listening", "speaking", "transcribing", "success"];
window.addEventListener("keydown", (e) => {
  if (e.code === "AltRight" && !e.repeat) {
    const cur = notchEl.dataset.state;
    const next = cycleOrder[(cycleOrder.indexOf(cur) + 1) % cycleOrder.length];
    clearTimeout(demoTimer);
    setNotchState(next);
  }
});

// Hotkey lab inside Bento card
let hkKey = "Right ⌥";
let hkMode = "Tap to toggle";
const hkSummary = document.getElementById("hkSummary");
document.querySelectorAll(".keycap[data-key]").forEach((btn) => {
  btn.addEventListener("click", () => {
    hkKey = btn.dataset.key;
    document.querySelectorAll(".keycap[data-key]").forEach((k) => k.classList.toggle("is-selected", k === btn));
    hkSummary.textContent = `${hkKey} · ${hkMode}`;
  });
});
document.querySelectorAll(".seg-btn[data-hk-mode]").forEach((btn) => {
  btn.addEventListener("click", () => {
    hkMode = btn.dataset.hkMode;
    document.querySelectorAll(".seg-btn[data-hk-mode]").forEach((b) => b.classList.toggle("is-active", b === btn));
    hkSummary.textContent = `${hkKey} · ${hkMode}`;
  });
});

// Draggable Android floating bubble demo
const sandbox = document.getElementById("phoneSandbox");
const bubble = document.getElementById("draggableBubble");
if (sandbox && bubble) {
  let dragging = false;
  let offX = 0;
  let offY = 0;
  bubble.addEventListener("pointerdown", (e) => {
    dragging = true;
    bubble.setPointerCapture(e.pointerId);
    const br = bubble.getBoundingClientRect();
    offX = e.clientX - br.left;
    offY = e.clientY - br.top;
  });
  bubble.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const sr = sandbox.getBoundingClientRect();
    const x = Math.max(8, Math.min(sr.width - bubble.offsetWidth - 8, e.clientX - sr.left - offX));
    const y = Math.max(8, Math.min(sr.height - bubble.offsetHeight - 8, e.clientY - sr.top - offY));
    bubble.style.right = "auto";
    bubble.style.left = `${x}px`;
    bubble.style.top = `${y}px`;
  });
  bubble.addEventListener("pointerup", () => { dragging = false; });
  bubble.addEventListener("pointercancel", () => { dragging = false; });
}

// Retention pill preview
const retNote = document.getElementById("retNote");
const retNotes = {
  "7 days": "Entries older than 7 days are automatically pruned on launch.",
  "30 days": "Entries older than 30 days are automatically pruned on launch.",
  "90 days": "Entries older than 90 days are automatically pruned on launch.",
  "Forever": "History stays on your device until you clear it manually.",
};
document.querySelectorAll(".ret-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".ret-pill").forEach((p) => p.classList.toggle("is-active", p === btn));
    if (retNote) retNote.textContent = retNotes[btn.dataset.ret] || "";
  });
});

// Cleanup Playground
let activePreset = "backtrack";
let cleanupOn = true;
const pgRaw = document.getElementById("pgRaw");
const pgClean = document.getElementById("pgClean");
const pgChanges = document.getElementById("pgChanges");
const pgOutLabel = document.getElementById("pgOutLabel");
const pgEngineBadge = document.getElementById("pgEngineBadge");
const cleanupToggle = document.getElementById("cleanupToggle");
const cleanupToggleLabel = document.getElementById("cleanupToggleLabel");

function renderPlayground() {
  const p = CLEANUP_PRESETS[activePreset];
  if (!p) return;
  pgRaw.textContent = p.raw;
  if (!cleanupOn && !["fr", "bn"].includes(activePreset)) {
    pgClean.textContent = p.raw;
    pgOutLabel.textContent = "Raw passthrough (cleanup off)";
    pgEngineBadge.textContent = "No edits applied";
    pgChanges.innerHTML = `<span class="diff-chip">Exact raw ASR text preserved</span>`;
    return;
  }
  pgClean.textContent = p.clean;
  pgOutLabel.textContent = p.label;
  pgEngineBadge.textContent = p.badge;
  pgChanges.innerHTML = p.changes
    .map((c) => `<span class="diff-chip ${c.cls}">${c.text}</span>`)
    .join("");
}

document.querySelectorAll("#cleanupPresets .pg-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    activePreset = btn.dataset.preset;
    document.querySelectorAll("#cleanupPresets .pg-pill").forEach((p) => p.classList.toggle("is-active", p === btn));
    renderPlayground();
  });
});

cleanupToggle?.addEventListener("click", () => {
  cleanupOn = !cleanupOn;
  cleanupToggle.setAttribute("aria-pressed", String(cleanupOn));
  cleanupToggleLabel.textContent = cleanupOn ? "Cleanup: Instant" : "Cleanup: Off";
  renderPlayground();
});
renderPlayground();

// Model Library + TinyASR Modal
const modelGrid = document.getElementById("modelGrid");
const catalogSummary = document.getElementById("catalogSummary");
const tinyModal = document.getElementById("tinyModal");
const tinyModalClose = document.getElementById("tinyModalClose");
const tinyPackList = document.getElementById("tinyPackList");
const tinySearch = document.getElementById("tinySearch");
let allCatalog = [];
let tinyPacks = [];
let currentFilter = "all";

function renderModels() {
  const others = allCatalog.filter((p) => p.kind !== "tiny");
  const cards = [];

  if (currentFilter === "all" || currentFilter === "speech") {
    const langs = new Set();
    let minBytes = Infinity;
    let maxBytes = 0;
    tinyPacks.forEach((p) => {
      p.languages.forEach((l) => langs.add(l));
      minBytes = Math.min(minBytes, p.bytes);
      maxBytes = Math.max(maxBytes, p.bytes);
    });
    cards.push(`
      <article class="model-card${currentFilter === "all" ? " is-featured" : ""}">
        <div>
          <div class="model-card-head">
            <span class="model-tier">Telegram · INT4</span>
            <span class="model-size">${tinyPacks.length ? `${fmtMB(minBytes)}–${fmtMB(maxBytes)}` : "34–40 MB"}</span>
          </div>
          <h3 class="model-title">TinyASR</h3>
          <p class="model-detail">Grouped language packs for blazing-fast everyday dictation. One compact entry with a searchable picker—download only the pack you need.</p>
        </div>
        <div class="model-foot">
          <span class="model-langs">${tinyPacks.length || 38} packs · ${langs.size || 75} languages</span>
          <button class="model-link" id="openTinyPicker" type="button" style="background:none;border:0;padding:0;cursor:pointer;">Browse packs →</button>
        </div>
      </article>
    `);
  }

  others.forEach((p) => {
    const isTrans = p.kind === "translation" || p.kind === "translate";
    if (currentFilter === "speech" && isTrans) return;
    if (currentFilter === "translation" && !isTrans) return;
    const langText = isTrans
      ? "102 languages"
      : p.languages.length === 1
        ? langLabel(p.languages[0])
        : `${p.languages.length} languages`;
    cards.push(`
      <article class="model-card">
        <div>
          <div class="model-card-head">
            <span class="model-tier">${p.tier}</span>
            <span class="model-size">${fmtMB(p.bytes)}</span>
          </div>
          <h3 class="model-title">${p.title}</h3>
          <p class="model-detail">${p.detail}</p>
        </div>
        <div class="model-foot">
          <span class="model-langs">${langText}</span>
          <a class="model-link" href="${p.source}" target="_blank" rel="noopener">Source ↗</a>
        </div>
      </article>
    `);
  });

  modelGrid.innerHTML = cards.join("");
  document.getElementById("openTinyPicker")?.addEventListener("click", openTinyModal);
}

function renderTinyPacks(query = "") {
  const q = query.trim().toLowerCase();
  const filtered = tinyPacks.filter((p) => {
    if (!q) return true;
    const names = p.languages.map((l) => `${l} ${langLabel(l)}`).join(" ").toLowerCase();
    return p.id.toLowerCase().includes(q) || names.includes(q);
  });
  if (!filtered.length) {
    tinyPackList.innerHTML = "";
    const empty = document.createElement("p");
    empty.className = "modal-sub";
    empty.style.padding = "18px 4px";
    empty.textContent = `No TinyASR packs matched “${q}”.`;
    tinyPackList.appendChild(empty);
    return;
  }
  tinyPackList.innerHTML = filtered
    .map((p) => {
      const names = p.languages.map(langLabel).join(", ");
      return `
        <div class="tp-row">
          <div>
            <div class="tp-langs">${names}</div>
            <div class="tp-id">${p.id}</div>
          </div>
          <span class="tp-size">${fmtMB(p.bytes)}</span>
        </div>
      `;
    })
    .join("");
}

function openTinyModal() {
  tinyModal.removeAttribute("hidden");
  document.body.style.overflow = "hidden";
  tinySearch.value = "";
  renderTinyPacks("");
  setTimeout(() => tinySearch.focus(), 40);
}

function closeTinyModal() {
  tinyModal.setAttribute("hidden", "");
  document.body.style.overflow = "";
}

tinyModalClose?.addEventListener("click", closeTinyModal);
tinyModal?.addEventListener("click", (e) => {
  if (e.target === tinyModal) closeTinyModal();
});
tinySearch?.addEventListener("input", () => renderTinyPacks(tinySearch.value));
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && tinyModal && !tinyModal.hasAttribute("hidden")) closeTinyModal();
});

document.querySelectorAll(".filter-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    currentFilter = tab.dataset.filter;
    document.querySelectorAll(".filter-tab").forEach((t) => t.classList.toggle("is-active", t === tab));
    renderModels();
  });
});

fetch("assets/catalog-data.json")
  .then((r) => r.json())
  .then((data) => {
    allCatalog = data;
    tinyPacks = data.filter((p) => p.kind === "tiny");
    const uniqueLangs = new Set(tinyPacks.flatMap((p) => p.languages)).size;
    catalogSummary.textContent = `${data.length} verified packs · ${uniqueLangs} TinyASR languages · SHA-256 pinned`;
    renderModels();
  })
  .catch(() => {
    renderModels();
  });

// Platform detection — highlight recommended card
const ua = navigator.userAgent || "";
const isAndroid = /Android/i.test(ua);
if (isAndroid) {
  document.getElementById("dlMacCard")?.classList.remove("is-recommended");
  document.getElementById("dlAndroidCard")?.classList.add("is-recommended");
  document.getElementById("macRecBadge")?.setAttribute("hidden", "");
  document.getElementById("androidRecBadge")?.removeAttribute("hidden");
  document.getElementById("heroMacCta")?.classList.replace("btn-primary", "btn-secondary");
  document.getElementById("heroAndroidCta")?.classList.replace("btn-secondary", "btn-primary");
}

// Scroll reveal
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Initialize hero notch state
setNotchState("speaking");
