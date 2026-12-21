/**
 * tokoh.md Universal Renderer
 * Memuat konfigurasi tokoh JSON secara dinamis melalui ?tokoh=<path> atau dropdown.
 */
(() => {
  const Sound = window.TokohAudio;
  const $ = (id) => document.getElementById(id);

  let CONFIG = null;
  let activeKind = "";
  let searchQuery = "";
  let currentShotIdx = -1;
  let currentSceneIdx = -1;
  let animPhase = 0;
  let modalText = "";
  let toastTimer = null;

  function showToast(msg) {
    const el = $("om-toast");
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-show"), 2400);
  }

  function copyText(text, okMsg = "Disalin ke clipboard") {
    Sound.unlock();
    Sound.playUiClick();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(okMsg)).catch(() => fallbackCopy(text, okMsg));
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  function fallbackCopy(text, okMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); showToast(okMsg); }
    catch { showToast("Gagal menyalin otomatis — silakan salin manual."); }
    document.body.removeChild(ta);
  }

  function formatCaption(line) {
    const [pos, raw] = line.split("|");
    const [at, al] = (pos || "low c").split(" ");
    const html = (raw || "").replace(/\*([^*]+)\*/g, '<span class="hi">$1</span>');
    return `<p class="om-say" data-at="${at}" data-al="${al}">${html}</p>`;
  }

  // Canvases
  const bgCanvas = $("om-bg");
  const glCanvas = $("om-gl");
  const bgCtx = bgCanvas.getContext("2d");
  const glCtx = glCanvas.getContext("2d");

  function resizeCanvases() {
    bgCanvas.width = 96;
    bgCanvas.height = Math.max(64, Math.round((96 * window.innerHeight) / Math.max(1, window.innerWidth)));
    glCanvas.width = window.innerWidth;
    glCanvas.height = window.innerHeight;
  }
  resizeCanvases();
  window.addEventListener("resize", resizeCanvases);

  function drawStage() {
    animPhase += 0.014;
    const act = Number($("om-stage").dataset.act || 0);
    const hues = (CONFIG && CONFIG.accentHues) || [155, 38, 162, 192, 152, 168, 42, 154];
    const hue = hues[act] || 155;

    const bW = bgCanvas.width, bH = bgCanvas.height;
    const grd = bgCtx.createRadialGradient(bW * (0.5 + 0.14 * Math.sin(animPhase * 0.7)), bH * 0.35, 4, bW * 0.5, bH * 0.5, bW * 0.9);
    grd.addColorStop(0, `hsla(${hue}, 60%, 34%, 0.9)`);
    grd.addColorStop(1, "#070b09");
    bgCtx.fillStyle = grd;
    bgCtx.fillRect(0, 0, bW, bH);

    glCtx.clearRect(0, 0, glCanvas.width, glCanvas.height);
    glCtx.save();
    glCtx.strokeStyle = `hsla(${hue}, 68%, 62%, 0.11)`;
    glCtx.lineWidth = 1;
    const cx = glCanvas.width * 0.5, cy = glCanvas.height * 0.48;
    for (let i = 0; i < 6; i++) {
      const r = Math.min(glCanvas.width, glCanvas.height) * (0.18 + i * 0.085) + Math.sin(animPhase + i) * 6;
      glCtx.beginPath();
      glCtx.arc(cx, cy, r, animPhase * 0.18 + i, animPhase * 0.18 + i + Math.PI * 1.35);
      glCtx.stroke();
    }
    glCtx.restore();
    requestAnimationFrame(drawStage);
  }
  requestAnimationFrame(drawStage);

  function updateShot(idx, progress) {
    if (!CONFIG || !CONFIG.shots || !CONFIG.shots[idx]) return;
    const sh = CONFIG.shots[idx];
    const frameBg = $("om-frame-bg");

    $("om-stage").dataset.act = String(sh.act);
    $("om-actn").textContent = String(sh.act + 1).padStart(2, "0");
    $("om-actl").textContent = CONFIG.acts[sh.act] || "";
    $("om-shot").textContent = `${idx + 1} / ${CONFIG.shots.length}`;
    $("om-hero").classList.toggle("is-dim", idx > 0);
    $("om-ctas").hidden = idx < CONFIG.shots.length - 1;

    const moneyEl = $("om-money");
    if (sh.big === "metric" && CONFIG.metric) {
      moneyEl.hidden = false;
      moneyEl.setAttribute("aria-hidden", "false");
      const localP = Math.min(1, Math.max(0, progress * CONFIG.shots.length - idx));
      const val = Math.round(1 + localP * ((CONFIG.metric.targetNumber || 100) - 1));
      $("om-money-n").textContent = val >= 1000000
        ? `${(val / 1000000).toFixed(2).replace(".", ",")} Jt+`
        : val.toLocaleString("id-ID");
    } else {
      moneyEl.hidden = true;
      moneyEl.setAttribute("aria-hidden", "true");
    }

    if (idx !== currentShotIdx) {
      currentShotIdx = idx;
      $("om-cap").innerHTML = (sh.say || []).map(formatCaption).join("") + `<p class="om-say-sub">${sh.cap || ""}</p>`;
      Sound.playSfx(sh.sfx || "piano", idx);

      const sceneUrl = CONFIG.scenes && CONFIG.scenes[sh.scene ?? 0];
      if (sceneUrl) {
        if (sh.scene !== currentSceneIdx) {
          currentSceneIdx = sh.scene;
          frameBg.classList.add("is-swap");
          setTimeout(() => {
            frameBg.src = sceneUrl;
            frameBg.hidden = false;
            frameBg.style.transform = `scale(${sh.zoom || 1.04})`;
            frameBg.classList.remove("is-swap");
          }, 160);
        } else {
          frameBg.style.transform = `scale(${sh.zoom || 1.04})`;
        }
      } else {
        frameBg.hidden = true;
      }
    }
  }

  function onScroll() {
    if (!CONFIG) return;
    const tour = $("om-tour");
    const rect = tour.getBoundingClientRect();
    const maxScroll = Math.max(1, tour.offsetHeight - window.innerHeight);
    const scrolled = Math.min(maxScroll, Math.max(0, -rect.top));
    const p = scrolled / maxScroll;
    $("om-bar").style.transform = `scaleX(${p.toFixed(4)})`;
    Sound.setAmbientActive(rect.top <= 40 && rect.bottom >= window.innerHeight * 0.35);
    const idx = Math.min(CONFIG.shots.length - 1, Math.floor(p * CONFIG.shots.length));
    updateShot(idx, p);
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  function jumpToAct(actIdx) {
    if (!CONFIG) return;
    const tour = $("om-tour");
    const firstShot = CONFIG.shots.findIndex((s) => s.act === actIdx);
    const targetIdx = firstShot >= 0 ? firstShot : 0;
    const maxScroll = Math.max(1, tour.offsetHeight - window.innerHeight);
    window.scrollTo({ top: tour.offsetTop + ((targetIdx + 0.15) / CONFIG.shots.length) * maxScroll, behavior: "smooth" });
  }

  function renderChips() {
    const cats = [{ key: "", label: "Semua" }].concat(CONFIG.categories || []);
    $("wb-chips").innerHTML = cats.map((c) => {
      const count = c.key === "" ? CONFIG.items.length : CONFIG.items.filter((i) => i.kind === c.key).length;
      return `<button type="button" class="wb-chip ${activeKind === c.key ? "is-on" : ""}" data-kind="${c.key}">${c.label} <span>${count}</span></button>`;
    }).join("");
  }

  function renderCards() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = (CONFIG.items || []).filter((it) => {
      const okKind = !activeKind || it.kind === activeKind;
      const hay = `${it.title} ${it.what} ${it.by} ${it.note}`.toLowerCase();
      return okKind && (!q || hay.includes(q));
    });
    $("wb-count").textContent = `Menampilkan ${filtered.length} dari ${CONFIG.items.length} materi`;
    if (!filtered.length) {
      $("wb-list").innerHTML = `<div style="grid-column:1/-1;padding:28px;border:1px dashed var(--line);border-radius:14px;text-align:center;color:var(--muted);">Tidak ada materi yang cocok dengan kata kunci "${q}".</div>`;
      return;
    }
    $("wb-list").innerHTML = filtered.map((it) => {
      const btn = it.url
        ? `<a class="wb-act-link" href="${it.url}" target="_blank" rel="noopener noreferrer">Buka Tautan ↗</a>`
        : `<button type="button" class="wb-act-link" data-open-id="${it.id}">Lihat &amp; Salin</button>`;
      return `
        <article class="wb-card">
          <div class="wb-card-top">
            <span class="wb-kind">${it.kindLabel}</span>
            <span class="wb-stars">${it.stars || ""}</span>
          </div>
          <h3>${it.title}</h3>
          <p class="wb-by">${it.by || ""}</p>
          <p class="wb-what">${it.what || ""}</p>
          <p class="wb-note">${it.note || ""}</p>
          <div class="wb-foot">
            <button type="button" class="wb-film-link" data-jump-act="${it.act || 0}">Lihat di Babak 0${(it.act || 0) + 1}</button>
            ${btn}
          </div>
        </article>`;
    }).join("");
  }

  function applyConfig(data) {
    CONFIG = data;
    currentShotIdx = -1;
    currentSceneIdx = -1;
    activeKind = "";
    searchQuery = "";
    $("wb-search").value = "";

    document.title = `${data.name} · tokoh.md Universal`;
    $("brand-slug").textContent = `/ ${data.slug || "universal"}`;
    $("promo-text").innerHTML = `<b>${data.domain}</b> — Edisi <b>${data.name}</b> (${data.narrativeMode === "memorial" ? "In Memoriam" : "Tokoh Hidup"}).`;
    $("om-eyebrow").innerHTML = `<i></i><span>${data.statusBadge}</span>`;
    $("om-title").textContent = data.name;
    $("om-pitch").textContent = data.pitch || "";
    $("om-money-label").textContent = (data.metric && data.metric.label) || "";
    $("om-money-sub").textContent = (data.metric && data.metric.sub) || "";

    $("list-eyebrow").textContent = `Daftar Lengkap · ${data.items.length} Materi`;
    $("list-lede").textContent = data.listLede || "";
    $("master-summary").textContent = data.masterSummary || "";
    $("master-prompt-text").textContent = data.masterPrompt || "";
    $("note-audio").textContent = data.audioNote || "Audio Web disintesis langsung di peramban via Web Audio API.";
    $("note-sources").innerHTML = (data.sources || []).map((s) => `<a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.label}</a>`).join(" · ") || "Tambahkan daftar tautan sumber pada array <code>sources</code> di JSON.";
    $("foot-meta").textContent = `Mode: ${data.narrativeMode === "memorial" ? "In Memoriam (hft.md)" : "Tokoh Hidup (Masa Kecil → Posisi Terbaru)"} · Audio: ${data.audioPreset || "piano"}`;

    $("om-acts-list").innerHTML = (data.acts || [])
      .map((name, i) => `<button type="button" class="om-act-btn" data-act-jump="${i}"><b>0${i + 1}</b><span>${name}</span></button>`)
      .join("");

    Sound.setPreset(data.audioPreset || "piano");
    renderChips();
    renderCards();
    updateShot(0, 0);
  }

  async function loadFigure(path) {
    try {
      const res = await fetch(path, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      applyConfig(json);
    } catch (err) {
      showToast("Gagal memuat JSON tokoh. Jalankan lewat server lokal atau GitHub Pages.");
      console.error(err);
    }
  }

  // Event listeners
  ["pointerdown", "keydown"].forEach((ev) => window.addEventListener(ev, () => Sound.unlock(), { once: true, passive: true }));
  $("theme-btn").addEventListener("click", () => {
    Sound.unlock(); Sound.playUiClick();
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("tokoh-theme", next); } catch {}
  });
  $("menu-btn").addEventListener("click", () => {
    const open = $("menu-sheet").classList.toggle("is-open");
    $("menu-btn").setAttribute("aria-expanded", String(open));
  });
  $("om-sound").addEventListener("click", () => {
    const on = Sound.toggle();
    $("om-sound").setAttribute("aria-pressed", String(on));
    $("om-sound-icon").innerHTML = on
      ? '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>'
      : '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line>';
    showToast(on ? "Audio aktif" : "Audio dimatikan");
  });
  $("om-menu-open").addEventListener("click", () => $("om-menu").classList.add("is-open"));
  $("om-menu-close").addEventListener("click", () => $("om-menu").classList.remove("is-open"));
  $("om-menu").addEventListener("click", (e) => { if (e.target === $("om-menu")) $("om-menu").classList.remove("is-open"); });
  $("om-acts-list").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act-jump]");
    if (!btn) return;
    $("om-menu").classList.remove("is-open");
    jumpToAct(Number(btn.dataset.actJump));
  });
  $("btn-copy-master").addEventListener("click", () => CONFIG && copyText(CONFIG.masterPrompt, "Master Prompt disalin!"));
  $("om-copy-master").addEventListener("click", () => CONFIG && copyText(CONFIG.masterPrompt, "Master Prompt disalin!"));
  $("btn-dl-skill").addEventListener("click", () => {
    if (!CONFIG) return;
    const blob = new Blob([CONFIG.skillMd || ""], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `SKILL-${CONFIG.slug || "tokoh"}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(`SKILL-${CONFIG.slug || "tokoh"}.md diunduh`);
  });
  $("wb-chips").addEventListener("click", (e) => {
    const btn = e.target.closest(".wb-chip");
    if (!btn) return;
    activeKind = btn.dataset.kind;
    renderChips(); renderCards();
  });
  $("wb-search").addEventListener("input", (e) => { searchQuery = e.target.value; renderCards(); });
  $("wb-list").addEventListener("click", (e) => {
    const jumpBtn = e.target.closest("[data-jump-act]");
    if (jumpBtn) { jumpToAct(Number(jumpBtn.dataset.jumpAct)); return; }
    const openBtn = e.target.closest("[data-open-id]");
    if (openBtn && CONFIG) {
      const it = CONFIG.items.find((x) => x.id === openBtn.dataset.openId);
      if (!it) return;
      $("om-card-k").textContent = `${it.kindLabel} · ${it.by || ""}`;
      $("om-card-title").textContent = it.title;
      $("om-card-desc").textContent = it.what || "";
      $("om-card-body").textContent = it.body || "";
      modalText = it.body || "";
      $("om-card-ext").hidden = !it.url;
      if (it.url) $("om-card-ext").href = it.url;
      $("om-card").classList.add("is-open");
    }
  });
  $("om-card-copy").addEventListener("click", () => copyText(modalText, "Teks disalin!"));
  $("om-card-close").addEventListener("click", () => $("om-card").classList.remove("is-open"));
  $("om-card").addEventListener("click", (e) => { if (e.target === $("om-card")) $("om-card").classList.remove("is-open"); });
  $("figure-switcher").addEventListener("change", (e) => loadFigure(e.target.value));

  const params = new URLSearchParams(window.location.search);
  const initialPath = params.get("tokoh") || "data/examples/gita-wirjawan.json";
  $("figure-switcher").value = initialPath;
  loadFigure(initialPath);
})();
