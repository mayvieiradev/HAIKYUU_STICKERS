/* Interações da página Sobre Nós */
(() => {
  "use strict";
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const modals = ["#about-album-modal", "#about-detail-modal", "#about-console-modal", "#milk-game-modal"]
    .map(sel => $(sel)).filter(Boolean);
  let previousFocus = null;

  function openModal(modal) {
    if (!modal) return;
    previousFocus = document.activeElement;
    modals.forEach(item => { item.classList.remove("is-open"); item.setAttribute("aria-hidden", "true"); });
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("about-modal-open");
    modal.querySelector(".about-modal-close")?.focus();
    if (window.lucide) window.lucide.createIcons();
  }
  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (modal.id === "about-detail-modal" && previousFocus?.closest?.("#about-album-modal")) {
      const album = $("#about-album-modal");
      album?.classList.add("is-open");
      album?.setAttribute("aria-hidden", "false");
    }
    if (!modals.some(item => item.classList.contains("is-open"))) document.body.classList.remove("about-modal-open");
    previousFocus?.focus?.();
  }
  function closeAll() {
    modals.forEach(modal => { modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true"); });
    document.body.classList.remove("about-modal-open");
    stopMilkGame();
  }

  $("#open-about-album")?.addEventListener("click", () => openModal($("#about-album-modal")));
  $("#open-about-console")?.addEventListener("click", () => openModal($("#about-console-modal")));
  document.querySelectorAll("[data-close-about]").forEach(btn => btn.addEventListener("click", () => closeModal($("#about-album-modal"))));
  document.querySelectorAll("[data-close-detail]").forEach(btn => btn.addEventListener("click", () => closeModal($("#about-detail-modal"))));
  document.querySelectorAll("[data-close-console]").forEach(btn => btn.addEventListener("click", () => closeModal($("#about-console-modal"))));
  document.querySelectorAll("[data-close-milk]").forEach(btn => btn.addEventListener("click", () => { stopMilkGame(); if (intro) intro.hidden = false; if (gameOver) gameOver.hidden = true; closeModal($("#milk-game-modal")); }));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      const active = modals.find(modal => modal.classList.contains("is-open"));
      if (active) {
        if (active.id === "milk-game-modal") { stopMilkGame(); if (intro) intro.hidden = false; if (gameOver) gameOver.hidden = true; }
        closeModal(active);
      }
    }
  });

  const detailContent = $("#about-detail-content");
  function showDetail(html) {
    if (!detailContent) return;
    detailContent.innerHTML = html;
    openModal($("#about-detail-modal"));
  }
  document.querySelectorAll("[data-paper]").forEach(button => {
    button.addEventListener("click", () => {
      const isSchool = button.dataset.paper === "school";
      const heading = isSchool ? "Um pouquinho sobre nós" : "O que é o Haikyuu Stickers?";
      const copy = isSchool
        ? "Somos duas alunas do curso Técnico em Informática do IFPA e criamos este site como trabalho final do professor Reno Nooblath."
        : "O HAIKYUU STICKERS é um site que transforma o álbum de figurinhas físico de Haikyuu!! em um álbum virtual. Com ele, você registra as figurinhas que conquistou, acompanha o progresso de cada time e completa a coleção sem precisar carregar o álbum de papel para todo lugar.";
      showDetail(`<article class="detail-paper ${isSchool ? "school" : ""}"><span class="paper-kicker">${heading}</span><p>${copy}</p><p>✦ HAIKYUU STICKERS ✦</p></article>`);
    });
  });

  const people = {
    mayara: { name: "Mayara Vieira", photo: "mayara-photo.png", github: "https://github.com/mayvieiradev", handle: "@mayvieiradev" },
    isabela: { name: "Isabela Borges C. da Silva", photo: "isabela-photo.png", github: "https://github.com/iszastar", handle: "@iszastar" }
  };
  document.querySelectorAll("[data-person]").forEach(button => {
    button.addEventListener("click", () => {
      const person = people[button.dataset.person];
      if (!person) return;
      showDetail(`<article class="person-detail"><img class="detail-photo${button.dataset.person === "isabela" ? " isabela-crop" : ""}" src="${person.photo}" alt="${person.name}"><h2>${person.name}</h2><p>Aluna do curso Técnico em Informática do IFPA e uma das criadoras do Haikyuu Stickers.</p><a class="github-link" href="${person.github}" target="_blank" rel="noopener noreferrer"><i data-lucide="github"></i> VISITAR GITHUB · ${person.handle}</a></article>`);
      if (window.lucide) window.lucide.createIcons();
    });
  });

  // Console: abre o Milk Rush.
  $("#launch-milk-game")?.addEventListener("click", () => {
    openModal($("#milk-game-modal"));
    updateRecord();
  });
  $("#back-to-games")?.addEventListener("click", () => { stopMilkGame(); if (intro) intro.hidden = false; if (gameOver) gameOver.hidden = true; openModal($("#about-console-modal")); });

  // Jogo Kageyama: Leite em Jogo!
  const stage = $("#milk-game-stage");
  const player = $("#milk-player");
  const fallingLayer = $("#milk-falling-layer");
  const scoreLabel = $("#milk-score");
  const heartsLabel = $("#milk-hearts");
  const recordLabel = $("#milk-record");
  const intro = $("#milk-intro-overlay");
  const gameOver = $("#milk-gameover-overlay");
  const RECORD_KEY = "haikyuu-kageyama-milk-record";
  let running = false, rafId = 0, lastFrame = 0, elapsed = 0, spawnClock = 0;
  let score = 0, hearts = 3, record = Number(localStorage.getItem(RECORD_KEY)) || 0;
  let items = [], dragging = false, pointerOffset = 0;

  function updateRecord() {
    record = Number(localStorage.getItem(RECORD_KEY)) || 0;
    if (recordLabel) recordLabel.innerHTML = `RECORDE <strong>${record}</strong>`;
    const introRecord = $("#milk-intro-record");
    if (introRecord) introRecord.textContent = String(record);
  }
  function updateHud() {
    if (scoreLabel) scoreLabel.textContent = String(score);
    if (heartsLabel) {
      heartsLabel.textContent = "♥ ".repeat(hearts).trim() + (hearts < 3 ? "♡ ".repeat(3 - hearts).trim() : "");
      heartsLabel.setAttribute("aria-label", `${hearts} de 3 corações`);
    }
    updateRecord();
  }
  function clearItems() {
    items.forEach(item => item.el.remove());
    items = [];
  }
  function stopMilkGame() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    dragging = false;
    clearItems();
  }
  function endGame() {
    if (!running) return;
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    if (score > record) {
      record = score;
      localStorage.setItem(RECORD_KEY, String(record));
    }
    updateHud();
    $("#milk-final-score").textContent = String(score);
    $("#milk-final-record").textContent = String(record);
    gameOver.hidden = false;
  }
  function loseHeart() {
    hearts = Math.max(0, hearts - 1);
    updateHud();
    if (hearts <= 0) endGame();
  }
  function spawnItem() {
    const isMilk = Math.random() < 0.66;
    const el = document.createElement("img");
    el.className = `milk-falling-item ${isMilk ? "is-milk" : "is-ball"}`;
    el.src = isMilk ? "milk-carton-game.png" : "volleyball-game.svg";
    el.alt = "";
    el.draggable = false;
    const maxX = Math.max(12, stage.clientWidth - (isMilk ? 48 : 46) - 12);
    const x = 12 + Math.random() * (maxX - 12);
    fallingLayer.appendChild(el);
    items.push({ el, x, y: -70, speed: 150 + Math.min(190, elapsed * 5.5), type: isMilk ? "milk" : "ball", width: isMilk ? 48 : 46, height: isMilk ? 58 : 46 });
  }
  function intersects(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }
  function frame(now) {
    if (!running) return;
    const dt = Math.min(.045, (now - (lastFrame || now)) / 1000);
    lastFrame = now;
    elapsed += dt;
    spawnClock += dt * 1000;
    const interval = Math.max(420, 1120 - elapsed * 17);
    if (spawnClock >= interval) { spawnClock = 0; spawnItem(); }

    const stageRect = stage.getBoundingClientRect();
    const playerRect = player.getBoundingClientRect();
    const playerBox = { left: playerRect.left + 12, right: playerRect.right - 12, top: playerRect.top + 12, bottom: playerRect.bottom - 5 };

    for (let i = items.length - 1; i >= 0; i--) {
      const item = items[i];
      item.y += item.speed * dt;
      item.el.style.transform = `translate(${item.x}px, ${item.y}px)`;
      const box = { left: stageRect.left + item.x + 5, right: stageRect.left + item.x + item.width - 5, top: stageRect.top + item.y + 5, bottom: stageRect.top + item.y + item.height - 5 };
      if (intersects(playerBox, box)) {
        if (item.type === "milk") { score += 1; updateHud(); }
        else loseHeart();
        item.el.remove(); items.splice(i, 1);
        if (!running) break;
        continue;
      }
      if (item.y > stage.clientHeight) {
        if (item.type === "milk") loseHeart();
        item.el.remove(); items.splice(i, 1);
        if (!running) break;
      }
    }
    if (running) rafId = requestAnimationFrame(frame);
  }
  function startGame() {
    if (!stage || !player) return;
    stopMilkGame();
    score = 0; hearts = 3; elapsed = 0; spawnClock = 0; lastFrame = 0;
    player.style.left = `${Math.max(0, (stage.clientWidth - player.offsetWidth) / 2)}px`;
    intro.hidden = true;
    gameOver.hidden = true;
    updateHud();
    running = true;
    rafId = requestAnimationFrame(frame);
  }
  $("#milk-start")?.addEventListener("click", startGame);
  $("#milk-restart")?.addEventListener("click", startGame);

  const settingsToggle = $("#milk-settings-toggle");
  const settingsPanel = $("#milk-settings-panel");
  const resetRecordButton = $("#milk-reset-record");
  const resetFeedback = $("#milk-reset-feedback");
  settingsToggle?.addEventListener("click", () => {
    if (!settingsPanel) return;
    settingsPanel.hidden = !settingsPanel.hidden;
    settingsToggle.setAttribute("aria-expanded", String(!settingsPanel.hidden));
    if (!settingsPanel.hidden) updateRecord();
  });
  resetRecordButton?.addEventListener("click", () => {
    localStorage.setItem(RECORD_KEY, "0");
    record = 0;
    updateRecord();
    if (resetFeedback) resetFeedback.textContent = "Recorde resetado com sucesso!";
  });
  window.addEventListener("storage", event => {
    if (event.key === RECORD_KEY) updateRecord();
  });

  player?.addEventListener("pointerdown", event => {
    if (!running) return;
    dragging = true;
    const rect = player.getBoundingClientRect();
    pointerOffset = event.clientX - rect.left;
    player.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  });
  stage?.addEventListener("pointermove", event => {
    if (!dragging || !running) return;
    const rect = stage.getBoundingClientRect();
    const max = stage.clientWidth - player.offsetWidth;
    const left = Math.max(0, Math.min(max, event.clientX - rect.left - pointerOffset));
    player.style.left = `${left}px`;
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(type => {
    player?.addEventListener(type, () => { dragging = false; });
  });
  updateHud();
})();
