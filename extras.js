/* =====================================================================
   EXTRAS.JS — recursos novos compartilhados por todas as páginas
   1) Contador do carrinho em todas as páginas
   2) Animação "carrinho + faíscas" ao adicionar um produto
   3) Alto contraste salvo (garante a classe em páginas sem script.js)
   4) Cores por raridade (HKX.rarityKey)
   5) "Meus álbuns" da página inicial = mesmos números da Coleção
   ===================================================================== */
(() => {
  "use strict";
  const CART_KEY = "haikyuu-stickers-cart"; // mesma chave usada em script.js

  /* ---------- utilidades de raridade (use em qualquer página) ---------- */
  const slug = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  function rarityKey(r) {
    const k = slug(r);
    if (/^incomum/.test(k)) return "incomum";
    if (/^comum/.test(k)) return "comum";
    if (/^super/.test(k)) return "super-rara";
    if (/^ultra/.test(k)) return "ultra-rara";
    if (/^(legend|lend)/.test(k)) return "legendaria";
    if (/^rara/.test(k)) return "rara";
    return "comum";
  }

  /* ---------- 1) CONTADOR DO CARRINHO ---------- */
  function cartTotal() {
    try {
      const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(cart) ? cart.reduce((n, i) => n + Math.max(0, Number(i.quantity) || 0), 0) : 0;
    } catch { return 0; }
  }
  // Garante o selo no botão "Carrinho" do cabeçalho de TODAS as páginas.
  function ensureBadges() {
    document.querySelectorAll('.main-nav a[href="carrinho.html"]').forEach(link => {
      if (link.querySelector("[data-cart-count]")) return;
      const label = link.querySelector("span") || link;
      const badge = document.createElement("span");
      badge.className = "cart-count"; badge.setAttribute("data-cart-count", ""); badge.textContent = "0";
      badge.setAttribute("aria-label", "itens no carrinho");
      label.appendChild(badge);
    });
  }
  let lastTotal = null;
  function refreshBadges() {
    const total = cartTotal();
    document.querySelectorAll("[data-cart-count]").forEach(el => {
      if (el.textContent !== String(total)) el.textContent = total;
      el.classList.toggle("is-empty", total === 0);
      if (lastTotal !== null && total > lastTotal) { el.classList.remove("is-bump"); void el.offsetWidth; el.classList.add("is-bump"); }
    });
    lastTotal = total;
  }

  /* ---------- 2) ANIMAÇÃO DO CARRINHO COM FAÍSCAS ---------- */
  const CART_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>';
  const SPARK_COLORS = ["#ff7900", "#ffb347", "#ffd84d", "#ffffff", "#ff5a36"];
  function cartBurst() {
    document.querySelectorAll(".hk-cart-fx").forEach(n => n.remove());
    const box = document.createElement("div");
    box.className = "hk-cart-fx hk-fx"; box.setAttribute("aria-hidden", "true");
    box.innerHTML = '<div class="hk-cart-glow hk-fx"></div><div class="hk-cart-icon hk-fx">' + CART_SVG + "</div>";
    // Duas ondas de faíscas saindo do centro, como fogos de artifício.
    [{n: 22, d0: .35, min: 95, max: 140}, {n: 16, d0: .62, min: 60, max: 105}].forEach(wave => {
      for (let i = 0; i < wave.n; i++) {
        const a = (Math.PI * 2 * i) / wave.n + Math.random() * 0.35;
        const dist = wave.min + Math.random() * (wave.max - wave.min);
        const s = document.createElement("span");
        s.className = "hk-spark hk-fx" + (Math.random() < .35 ? " is-star" : "");
        s.style.setProperty("--x", Math.cos(a) * dist + "px");
        s.style.setProperty("--y", Math.sin(a) * dist + "px");
        s.style.setProperty("--c", SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)]);
        s.style.setProperty("--s", 7 + Math.random() * 7 + "px");
        s.style.setProperty("--d", wave.d0 + Math.random() * 0.12 + "s");
        box.appendChild(s);
      }
    });
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 2000);
  }

  /* ---------- 5) PÁGINA INICIAL: "MEUS ÁLBUNS" IGUAL À COLEÇÃO ---------- */
  // Usa o catálogo (catalogo.js) e a mesma conta da página Coleção: figurinhas / 16, arredondado.
  function syncHomeAlbums() {
    if (!window.HK) return;
    document.querySelectorAll("[data-album-team]").forEach(card => {
      const id = card.dataset.albumTeam, max = HK.TOTAL_POR_ALBUM, count = HK.ownedCount(id);
      const pct = max ? Math.round(count / max * 100) : 0;
      const set = (sel, fn) => { const el = card.querySelector(sel); if (el) fn(el); };
      set("[data-album-count]", el => el.textContent = count);
      set("[data-album-max]", el => el.textContent = max);
      set("[data-album-fill]", el => el.style.width = pct + "%");
      set("[data-album-percent]", el => el.textContent = pct + "% completo");
    });
  }

  // ACESSIBILIDADE GLOBAL: escala visual de toda a página (texto, ícones e controles).
  const SCALE_KEY = "kageyama-text-scale";
  function applyGlobalScale(value) {
    const scale = Math.min(1.3, Math.max(0.85, Number(value) || 1));
    document.documentElement.style.setProperty("--text-scale", String(scale));
    document.body.style.zoom = String(scale);
    localStorage.setItem(SCALE_KEY, String(scale));
    return scale;
  }

  // Favicon laranja individual conforme a página aberta.
  function setPageFavicon() {
    const page = (location.pathname.split("/").pop() || "inicial.html").toLowerCase();
    const icons = {
      "inicial.html": '<path d="M12 3 14.2 9.8 21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Z"/>',
      "colecao.html": '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V4Z"/><path d="M5 7H3v12a2 2 0 0 0 2 2h12M9 9h7M9 13h7"/>',
      "album.html": '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V4Z"/><path d="M9 9h7M9 13h7"/>',
      "favoritos.html": '<path d="M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.3 4.3 0 0 1 12 6.5a4.3 4.3 0 0 1 8.8 2.3Z"/>',
      "favorito_kageyamatobio.html": '<path d="M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.3 4.3 0 0 1 12 6.5a4.3 4.3 0 0 1 8.8 2.3Z"/>',
      "login.html": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
      "carrinho.html": '<path d="M3 4h2l2.1 10.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 1.9-1.5L21 8H6"/><circle cx="10" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/>',
      "loja.html": '<path d="M4 9 5.5 4h13L20 9v2a2.5 2.5 0 0 1-4 2 2.5 2.5 0 0 1-4 0 2.5 2.5 0 0 1-4 0 2.5 2.5 0 0 1-4-2V9Z"/><path d="M5 13v7h14v-7"/>',
      "jogador.html": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
      "perfilusuario.html": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
      "configuracoes.html": '<path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4"/><circle cx="12" cy="12" r="4"/>',
      "sobre.html": '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
      "editarperfil.html": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 12-7m1 3 4-4 2 2-4 4-3 1Z"/>'
    };
    const shape = icons[page] || icons["inicial.html"];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="7" fill="#fff4e9"/><g fill="none" stroke="#f47708" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${shape}</g></svg>`;
    let link = document.querySelector('link[rel~="icon"]');
    if (!link) { link = document.createElement("link"); link.rel = "icon"; document.head.appendChild(link); }
    link.type = "image/svg+xml";
    link.href = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  window.HKX = {rarityKey, cartBurst, refreshCartBadges: refreshBadges, applyGlobalScale};

  document.addEventListener("DOMContentLoaded", () => {
    applyGlobalScale(localStorage.getItem(SCALE_KEY) || 1);
    setPageFavicon();
    const increase = document.querySelector("#font-increase");
    const decrease = document.querySelector("#font-decrease");
    increase?.addEventListener("click", () => {
      if (document.querySelector("#settings-form") && document.querySelector("#font-larger")) document.querySelector("#font-larger").click();
      else applyGlobalScale((Number(localStorage.getItem(SCALE_KEY)) || 1) + 0.05);
    });
    decrease?.addEventListener("click", () => {
      if (document.querySelector("#settings-form") && document.querySelector("#font-smaller")) document.querySelector("#font-smaller").click();
      else applyGlobalScale((Number(localStorage.getItem(SCALE_KEY)) || 1) - 0.05);
    });
    // 3) alto contraste salvo
    if (localStorage.getItem("kageyama-high-contrast") === "true") document.body.classList.add("high-contrast");
    const toggle = document.querySelector("#contrast-toggle");
    if (toggle) toggle.setAttribute("aria-pressed", String(document.body.classList.contains("high-contrast")));
    ensureBadges(); refreshBadges(); syncHomeAlbums();
    // Atualiza o contador sempre que o texto dele mudar (script.js) ou em outra aba.
    new MutationObserver(() => {
      const t = cartTotal();
      document.querySelectorAll("[data-cart-count]").forEach(el => el.classList.toggle("is-empty", t === 0));
      if (lastTotal !== null && t > lastTotal) document.querySelectorAll("[data-cart-count]").forEach(el => { el.classList.remove("is-bump"); void el.offsetWidth; el.classList.add("is-bump"); });
      lastTotal = t;
    }).observe(document.body, {subtree: true, childList: true, characterData: true});
    window.addEventListener("storage", e => { if (e.key === CART_KEY) refreshBadges(); });
    // Marca a raridade na página do jogador (cor do "NÍVEL DE RARIDADE").
    const fact = document.querySelector("#fact-rarity");
    const LABELS = {"comum":"COMUM","incomum":"INCOMUM","rara":"RARA","super-rara":"SUPER RARA","ultra-rara":"ULTRA RARA","legendaria":"LEGENDÁRIA"};
    const paintRarity = () => {
      if (!fact || !fact.textContent.trim()) return;
      const key = rarityKey(fact.textContent);
      if (fact.dataset.rarity !== key) fact.dataset.rarity = key;
      if (fact.textContent !== LABELS[key]) fact.textContent = LABELS[key]; // padroniza o texto (ex.: "Lendário" -> "LEGENDÁRIA")
    };
    if (fact) { paintRarity(); new MutationObserver(paintRarity).observe(fact, {childList: true, characterData: true, subtree: true}); }
  });
})();
