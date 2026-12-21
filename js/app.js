(function () {
  "use strict";

  const CONFIG = window.GIFT_CONFIG;
  if (!CONFIG) return;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cards = CONFIG.cards || [];
  const STORAGE_KEY = "shlyn23.unlockedCards";
  const WRONG_PASSCODE = "Incorrect passcode — try again";

  $("eyebrow").textContent = CONFIG.eyebrow;
  $("greetLine").textContent = CONFIG.greetLine;
  $("greetName").textContent = CONFIG.recipientName;
  $("footText").textContent = CONFIG.footerText;
  document.title = "Happy 23rd Birthday, " + CONFIG.recipientName + " — 4 Gifts from Bea";

  const wallet = $("wallet");
  const PEEK = 64;
  const TOP = 0;
  cards.forEach((c, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "wcard " + c.tone;
    b.dataset.card = c.id;
    b.style.top = TOP + i * PEEK + "px";
    b.style.zIndex = String(i + 1);
    b.style.left = i * 7 + "px";
    b.style.right = i * 7 + "px";
    b.setAttribute("aria-label", "Reveal " + c.brand + " gift card, " + c.amount);
    b.innerHTML =
      '<div class="quilt"></div><div class="foil"></div>' +
      '<div class="band"><span class="brand">' + esc(c.brand) + '</span><span class="tag">' +
      esc(String(c.amount).replace(/\.00$/, "")) +
      "</span></div>" +
      '<div class="seam"></div>';
    b.addEventListener("click", () => openCard(c.id));
    wallet.appendChild(b);
  });

  const pocket = document.createElement("button");
  pocket.type = "button";
  pocket.id = "bdayCard";
  pocket.setAttribute("aria-label", "Open your 23rd birthday card");
  pocket.className = "pocket";
  pocket.style.zIndex = "11";
  pocket.style.top = TOP + cards.length * PEEK + 8 + "px";
  pocket.innerHTML =
    '<div class="quilt"></div><div class="foil"></div><div class="mono">' +
    '<div class="top"><span>23rd Birthday</span><span>' + cards.length + " Gifts</span></div>" +
    '<span class="nm">' + esc(CONFIG.recipientName) + "</span>" +
    '<span class="flourish" aria-hidden="true"><span></span><svg width="8" height="8"><use href="#starSvg"/></svg><span></span></span>' +
    '<span class="cue">' + esc(CONFIG.frontCardCue) + "</span>" +
    '<div class="bot"><span>' + esc(CONFIG.fromLine) + '</span><svg class="dach" width="50" height="24"><use href="#dachSvg"/></svg></div></div>';
  pocket.addEventListener("click", openBirthday);
  wallet.appendChild(pocket);

  let current = null;
  let unlocked = !CONFIG.passcodeEnabled;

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

  function openCard(id) {
    if (!unlocked || !cardsAreReady()) return;
    const c = cards.find((x) => x.id === id);
    if (!c) return;
    current = c;
    $("dpillText").textContent = "Unlocked · " + c.brand;
    $("dTitle").textContent = CONFIG.recipientName + "'s " + c.brand + " Card";
    $("dBrand").textContent = c.short;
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
    $("dBalance").textContent = c.amount;
    const link = $("dLink");
    if (c.balanceUrl) {
      link.style.display = "flex";
      link.href = c.balanceUrl;
      link.textContent = c.balanceLinkText;
    } else {
      link.style.display = "none";
    }
    $("dHow").innerHTML = c.how;
    $("dHow").hidden = false;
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
    $("noteSalute").textContent = bc.salutation;
    $("noteMsg").textContent = bc.message;
    $("noteSignOff").textContent = bc.signOff;
    $("noteSignature").textContent = bc.signature;
    document.body.classList.remove("is-detail");
    $("dHow").hidden = true;
    document.body.classList.add("is-note");
    const nc = $("noteCard");
    nc.style.animation = "none";
    void nc.offsetWidth;
    nc.style.animation = "";
    window.scrollTo(0, 0);
    sparkleBurst(nc);
    setFooterInteractive(true);
  }

  function backFromNote() {
    document.body.classList.remove("is-note");
    setFooterInteractive(false);
    window.scrollTo(0, 0);
  }

  function setFooterInteractive(on) {
    const foot = document.querySelector(".foot");
    if (on) {
      foot.removeAttribute("aria-hidden");
      foot.setAttribute("role", "button");
      foot.setAttribute("tabindex", "0");
      foot.setAttribute("aria-label", "Back to all cards");
    } else {
      foot.setAttribute("aria-hidden", "true");
      foot.removeAttribute("role");
      foot.removeAttribute("tabindex");
      foot.removeAttribute("aria-label");
    }
  }

  $("noteCard").addEventListener("click", backFromNote);
  $("noteCard").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      backFromNote();
    }
  });
  document.querySelector(".foot").addEventListener("click", () => {
    if (document.body.classList.contains("is-note")) backFromNote();
  });
  document.querySelector(".foot").addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && document.body.classList.contains("is-note")) {
      e.preventDefault();
      backFromNote();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (document.body.classList.contains("is-note")) backFromNote();
    else if (document.body.classList.contains("is-detail")) backToAll();
  });

  function backToAll() {
    document.body.classList.remove("is-detail");
    $("dHow").hidden = true;
    current = null;
    window.scrollTo(0, 0);
  }
  $("backTop").addEventListener("click", backToAll);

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
    const cy = r.top + r.height / 2;
    const colors = ["#E9C3AE", "#C9967F", "#B76E79", "#F6E1D6", "#FFFFFF", "#E8B8B4"];
    for (let i = 0; i < 22; i++) {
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

    // iOS Safari ignores select() on readonly fields, so unlock just long enough to copy.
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
    // Start the Clipboard API write inside the tap gesture, then use the
    // execCommand fallback that iOS Safari still honors when the API is blocked.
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
})();
