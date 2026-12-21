(function () {
  "use strict";

  const CONFIG = window.GIFT_CONFIG;
  if (!CONFIG) return;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cards = CONFIG.cards || [];
  const STORAGE_KEY = "shlyn23.unlockedCards.v2";
  const WRONG_PASSCODE = "Incorrect passcode — try again";
  const DOG_SRC = "assets/shlyn-dog-profile-23-hat-transparent.png";
  const DOUG_IDLE = "assets/dimmadome-pixel-sprite-transparent.png";
  const DOUG_FRAMES = [
    "assets/doug-wave-mid.png",
    "assets/doug-wave-up.png",
    "assets/doug-wave-left.png",
    "assets/doug-wave-up.png",
    "assets/doug-wave-right.png",
    "assets/doug-wave-up.png",
    "assets/doug-wave-left.png"
  ];

  $("footText").textContent = CONFIG.footerText;
  document.title = "Happy Birthday, " + CONFIG.recipientName + " — Gifts from Bea";

  const track = $("carouselTrack");
  const dots = $("dots");
  const carousel = $("carousel");

  cards.forEach((c, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "gcard " + c.tone;
    b.dataset.card = c.id;
    b.setAttribute("aria-label", "Open " + c.brand + " gift card, " + c.amount);
    b.innerHTML =
      '<div class="sheen"></div><div class="quilt"></div>' +
      '<div class="gcard-inner">' +
      '<div class="gcard-top"><span class="brand">' + esc(c.brand) + '</span><span class="amt">' + esc(c.amount) + "</span></div>" +
      '<div class="gift" aria-hidden="true"><svg width="46" height="46"><use href="#giftSvg"/></svg></div>' +
      '<div class="cue">Tap to open</div></div>';
    track.appendChild(b);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", "Show " + c.brand + " card");
    if (i === 0) dot.classList.add("on");
    dot.addEventListener("click", () => {
      const card = track.children[i];
      if (card) card.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    });
    dots.appendChild(dot);
  });

  function syncDots() {
    const items = Array.from(track.children);
    if (!items.length) return;
    const left = carousel.scrollLeft;
    let best = 0;
    let bestDist = Infinity;
    items.forEach((el, i) => {
      const dist = Math.abs(el.offsetLeft - left);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    Array.from(dots.children).forEach((d, i) => d.classList.toggle("on", i === best));
  }
  carousel.addEventListener("scroll", syncDots, { passive: true });

  let pointerStartX = 0;
  let pointerStartY = 0;
  let swiped = false;
  track.addEventListener("pointerdown", (e) => {
    pointerStartX = e.clientX;
    pointerStartY = e.clientY;
    swiped = false;
  });
  track.addEventListener("pointermove", (e) => {
    if (Math.abs(e.clientX - pointerStartX) > 10 || Math.abs(e.clientY - pointerStartY) > 10) swiped = true;
  });
  track.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-card]");
    if (!btn || swiped) return;
    openCard(btn.dataset.card);
  });

  $("heroCard").addEventListener("click", openBirthday);

  let current = null;
  let unlocked = !CONFIG.passcodeEnabled;
  let speaking = false;

  function cardsAreReady() {
    return cards.every((c) => Array.isArray(c.fields) && c.fields.length > 0 && c.fields.every((f) => f && f.value));
  }

  function applyFields(map) {
    if (!map || typeof map !== "object") return false;
    for (const c of cards) {
      const fields = map[c.id];
      if (!Array.isArray(fields) || !fields.length) return false;
      for (const f of fields) {
        if (!f || typeof f.label !== "string" || typeof f.value !== "string" || !f.value) return false;
      }
      c.fields = fields.map((f) => ({
        label: f.label,
        value: f.value,
        big: Boolean(f.big)
      }));
    }
    return cardsAreReady();
  }

  function cacheFields() {
    const map = {};
    cards.forEach((c) => {
      map[c.id] = c.fields;
    });
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch (e) {
      /* private mode / quota — unlock still works for this page view */
    }
  }

  function restoreCachedFields() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      return applyFields(JSON.parse(raw));
    } catch (e) {
      return false;
    }
  }

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function decryptCards(passcode) {
    const enc = CONFIG.encryptedCards;
    if (!enc || !enc.salt || !enc.iv || !enc.data) throw new Error("missing payload");
    if (!window.crypto || !window.crypto.subtle) throw new Error("web crypto unavailable");

    const salt = b64ToBytes(enc.salt);
    const iv = b64ToBytes(enc.iv);
    const data = b64ToBytes(enc.data);
    const iterations = Number(enc.iterations) || 200000;

    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(passcode),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    const key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: salt, iterations: iterations, hash: "SHA-256" },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );
    const plainBuf = await crypto.subtle.decrypt({ name: "AES-GCM", iv: iv }, key, data);
    return JSON.parse(new TextDecoder().decode(plainBuf));
  }

  function showHome() {
    stopSpeech();
    document.body.classList.remove("is-detail", "is-note");
    current = null;
    window.scrollTo(0, 0);
  }

  function openCard(id) {
    if (!unlocked || !cardsAreReady()) return;
    const c = cards.find((x) => x.id === id);
    if (!c) return;
    current = c;
    $("dpillText").textContent = "Unlocked · " + c.brand;
    $("dTitle").textContent = CONFIG.recipientName + "'s " + c.brand + " Card";
    $("dBrand").textContent = c.short;
    $("dAmount").textContent = c.amount;
    $("dFields").innerHTML = c.fields
      .map(
        (f, i) =>
          "<div><div class=\"lbl\">" +
          esc(f.label) +
          '</div><div class="row"><span class="num' +
          (f.big ? " pin" : "") +
          (String(f.value).replace(/\s+/g, "").length > 12 ? " long" : "") +
          '">' +
          esc(f.value) +
          '</span><button class="copy" type="button" data-field="' +
          i +
          '" aria-label="Copy ' +
          esc(f.label) +
          '">Copy</button></div></div>'
      )
      .join("");
    const link = $("dLink");
    if (c.balanceUrl) {
      link.style.display = "flex";
      link.href = c.balanceUrl;
      link.textContent = c.balanceLinkText;
    } else {
      link.style.display = "none";
    }
    $("dHow").innerHTML = c.how;
    document.body.classList.remove("is-note");
    document.body.classList.add("is-detail");
    const dc = $("dcard");
    dc.style.animation = "none";
    void dc.offsetWidth;
    dc.style.animation = "";
    window.scrollTo(0, 0);
    sparkleBurst(dc);
  }

  function openBirthday() {
    if (!unlocked) return;
    const bc = CONFIG.birthdayCard;
    $("noteMsg").textContent = bc.letter;
    $("budgetJoke").textContent = "“" + bc.budgetJoke + "”";
    $("noteSignature").textContent = "— " + bc.signature;
    document.body.classList.remove("is-detail");
    document.body.classList.add("is-note");
    window.scrollTo(0, 0);
    sparkleBurst($("note"));
  }

  $("noteBack").addEventListener("click", showHome);
  $("detailBack").addEventListener("click", showHome);
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (document.body.classList.contains("is-note") || document.body.classList.contains("is-detail")) showHome();
  });

  function noteSpeechText() {
    const bc = CONFIG.birthdayCard;
    return [
      "Happy Birthday, " + CONFIG.recipientName + ".",
      bc.letter,
      bc.budgetJoke,
      "From " + bc.signature + "."
    ].join(" ");
  }

  function setListenState(on) {
    speaking = on;
    const btn = $("listenBtn");
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    $("listenLabel").textContent = on ? "Stop" : "Listen to note";
    btn.querySelector(".listen-ico").textContent = on ? "■" : "▶";
  }

  function stopSpeech() {
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    }
    setListenState(false);
  }

  $("listenBtn").addEventListener("click", () => {
    const fallback = $("listenFallback");
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
      fallback.hidden = false;
      fallback.textContent = "Speech isn’t available on this device.";
      return;
    }
    fallback.hidden = true;
    if (speaking) {
      stopSpeech();
      return;
    }
    const utter = new SpeechSynthesisUtterance(noteSpeechText());
    utter.rate = 0.96;
    utter.pitch = 1.02;
    let started = false;
    utter.onstart = () => {
      started = true;
      setListenState(true);
    };
    utter.onend = () => setListenState(false);
    utter.onerror = () => {
      setListenState(false);
      if (!started) {
        fallback.hidden = false;
        fallback.textContent = "Speech isn’t available on this device.";
      }
    };
    setListenState(true);
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
      window.speechSynthesis.speak(utter);
    } catch (e) {
      setListenState(false);
      fallback.hidden = false;
    }
    window.setTimeout(() => {
      if (!speaking) return;
      if (!started && !window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
        setListenState(false);
        fallback.hidden = false;
        fallback.textContent = "Speech isn’t available on this device.";
      }
    }, 1800);
  });

  const gate = $("gate");
  const gateForm = $("gateForm");
  const gateInput = $("gateInput");
  const gateBtn = $("gateBtn");
  const gateErr = $("gateErr");
  const page = document.querySelector(".page");

  function showGate() {
    document.body.classList.add("is-locked");
    gate.classList.add("on");
    gate.setAttribute("aria-hidden", "false");
    page.setAttribute("aria-hidden", "true");
    gateInput.focus();
  }

  function hideGate() {
    unlocked = true;
    document.body.classList.remove("is-locked");
    gate.classList.remove("on", "shake");
    gate.setAttribute("aria-hidden", "true");
    page.removeAttribute("aria-hidden");
    gateErr.textContent = "";
    gateInput.value = "";
    startDougScheduler();
  }

  function showGateError(message) {
    gateErr.textContent = message;
    gate.classList.remove("shake");
    void gate.offsetWidth;
    gate.classList.add("shake");
    gateInput.select();
    gateInput.focus();
  }

  function setUnlockBusy(busy) {
    gateBtn.disabled = busy;
    gateInput.disabled = busy;
    gateBtn.textContent = busy ? "Unlocking…" : "Unlock";
  }

  async function tryUnlock() {
    const entered = String(gateInput.value || "").replace(/\D/g, "");
    gateInput.value = entered;
    if (entered.length !== 6) {
      showGateError(WRONG_PASSCODE);
      return;
    }
    setUnlockBusy(true);
    gateErr.textContent = "";
    try {
      const map = await decryptCards(entered);
      if (!applyFields(map)) throw new Error("invalid payload");
      cacheFields();
      hideGate();
    } catch (e) {
      showGateError(WRONG_PASSCODE);
    } finally {
      setUnlockBusy(false);
    }
  }

  if (CONFIG.passcodeEnabled) {
    if (restoreCachedFields()) {
      hideGate();
    } else {
      showGate();
      gateForm.addEventListener("submit", (e) => {
        e.preventDefault();
        tryUnlock();
      });
      gateInput.addEventListener("input", () => {
        gateInput.value = String(gateInput.value || "").replace(/\D/g, "").slice(0, 6);
        if (gateErr.textContent) gateErr.textContent = "";
      });
    }
  } else {
    hideGate();
  }

  function sparkleBurst(el) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layer = $("burst");
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + Math.min(r.height / 2, 180);
    const colors = ["#E9C3AE", "#C9967F", "#B76E79", "#F6E1D6", "#FFFFFF", "#E8B8B4"];
    for (let i = 0; i < 18; i++) {
      const p = document.createElement("i");
      const size = 6 + Math.random() * 9;
      p.style.width = size + "px";
      p.style.height = size + "px";
      p.style.background = colors[i % colors.length];
      p.style.clipPath = "polygon(50% 0,61% 38%,100% 50%,61% 62%,50% 100%,39% 62%,0 50%,39% 38%)";
      layer.appendChild(p);
      const ang = Math.random() * Math.PI * 2;
      const dist = 110 + Math.random() * 120;
      const dx = Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist * 0.8;
      const a = p.animate(
        [
          { transform: "translate(" + cx + "px," + cy + "px) scale(.2)", opacity: 0 },
          {
            transform: "translate(" + (cx + dx * 0.6) + "px," + (cy + dy * 0.6) + "px) scale(1) rotate(60deg)",
            opacity: 1,
            offset: 0.35
          },
          { transform: "translate(" + (cx + dx) + "px," + (cy + dy + 30) + "px) scale(.3) rotate(140deg)", opacity: 0 }
        ],
        { duration: 1300 + Math.random() * 500, delay: 350 + Math.random() * 250, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" }
      );
      a.onfinish = () => p.remove();
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("aria-hidden", "true");
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "0";
    ta.style.width = "1px";
    ta.style.height = "1px";
    ta.style.padding = "0";
    ta.style.border = "0";
    ta.style.outline = "none";
    ta.style.boxShadow = "none";
    ta.style.background = "transparent";
    ta.style.opacity = "0";
    ta.style.fontSize = "16px";
    document.body.appendChild(ta);

    ta.readOnly = false;
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    const range = document.createRange();
    range.selectNodeContents(ta);
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(range);
    }

    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    if (sel) sel.removeAllRanges();
    return ok;
  }

  function copyText(text) {
    let clipboardWrite = null;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function" && window.isSecureContext) {
      clipboardWrite = navigator.clipboard.writeText(text);
    }
    const fallbackOk = fallbackCopy(text);
    if (clipboardWrite) {
      return clipboardWrite.catch(() => {
        if (!fallbackOk) throw new Error("copy failed");
      });
    }
    return fallbackOk ? Promise.resolve() : Promise.reject(new Error("copy failed"));
  }

  function markCopied(btn) {
    btn.textContent = "Copied!";
    btn.classList.add("done");
    clearTimeout(btn._t);
    btn._t = setTimeout(() => {
      btn.textContent = "Copy";
      btn.classList.remove("done");
    }, 1600);
  }

  function handleCopy(btn) {
    if (!btn || !current) return;
    const val = String(current.fields[+btn.dataset.field].value).replace(/\s+/g, "");
    copyText(val)
      .then(() => markCopied(btn))
      .catch(() => {
        btn.textContent = "Copy";
        btn.classList.remove("done");
      });
  }

  $("dFields").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-field]");
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    handleCopy(btn);
  });

  /* ---- Doug Dimmadome Easter egg ---- */
  const dougEgg = $("dougEgg");
  const dougSprite = $("dougSprite");
  const dougBubble = $("dougBubble");
  let dougBusy = false;
  let dougTimer = 0;
  let dougCount = 0;
  let dougMax = 0;
  let dougStarted = false;

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function playDoug() {
    if (dougBusy || document.body.classList.contains("is-locked")) return;
    dougBusy = true;
    dougSprite.src = DOUG_IDLE;
    dougBubble.classList.remove("is-on");
    dougEgg.classList.remove("is-up", "is-ducking", "is-wave");
    dougEgg.classList.add("is-rising");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const riseMs = reduce ? 20 : 560;

    window.setTimeout(() => {
      dougEgg.classList.remove("is-rising");
      dougEgg.classList.add("is-up", "is-wave");
      let frame = 0;
      const wave = window.setInterval(() => {
        dougSprite.src = DOUG_FRAMES[frame % DOUG_FRAMES.length];
        frame += 1;
      }, reduce ? 400 : 140);

      window.setTimeout(() => {
        dougBubble.classList.add("is-on");
      }, 280);

      window.setTimeout(() => {
        window.clearInterval(wave);
        dougSprite.src = DOUG_IDLE;
        dougBubble.classList.remove("is-on");
        dougEgg.classList.remove("is-wave", "is-up");
        dougEgg.classList.add("is-ducking");
        window.setTimeout(() => {
          dougEgg.classList.remove("is-ducking");
          dougBusy = false;
        }, reduce ? 20 : 500);
      }, 3200);
    }, riseMs);
  }

  function scheduleDoug(first) {
    if (dougCount >= dougMax) return;
    const delay = first ? rand(12000, 28000) : rand(12000, 45000);
    dougTimer = window.setTimeout(() => {
      playDoug();
      dougCount += 1;
      scheduleDoug(false);
    }, delay);
  }

  function startDougScheduler() {
    if (dougStarted) return;
    dougStarted = true;
    const force = /(?:\?|&)doug=1(?:&|$)/.test(location.search);
    if (force) {
      dougMax = 1;
      dougTimer = window.setTimeout(() => {
        playDoug();
        dougCount = 1;
      }, 900);
      return;
    }
    // Some visits never see him; when he does appear, keep it rare.
    if (Math.random() > 0.48) return;
    dougMax = Math.random() < 0.35 ? 3 : 2;
    scheduleDoug(true);
  }

  // Preload wave frames so the first pop is crisp.
  [DOUG_IDLE].concat(DOUG_FRAMES).forEach((src) => {
    const img = new Image();
    img.src = src;
  });
  void DOG_SRC;
})();
