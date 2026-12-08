/* =====================================================================
   FAVORITOS — mostra, avulsas, todas as figurinhas favoritadas.
   Lê a mesma lista salva pelo álbum (localStorage "haikyuu-sticker-favorites-v1").
   Clicar na figurinha abre jogador.html (página de informações do personagem).
   ===================================================================== */
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const grid = $("#fav-grid"), empty = $("#fav-empty"), toastEl = $("#album-toast");
  const RARITY_ORDER = ["legendaria","ultra-rara","super-rara","rara","incomum","comum"];

  function toast(msg){ if(!toastEl) return; toastEl.textContent = msg; toastEl.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove("show"), 2100); }

  // Só aparecem favoritos que existem no catálogo (chave "time:jogador").
  const favoriteCards = () => { const keys = HK.getFavorites(); return keys.map(k => HK.findCard(k)).filter(Boolean); };

  function fillRarityFilter(list){
    const sel = $("#fav-rarity"), prev = sel.value || "all";
    const counts = {}; list.forEach(c => counts[c.rarityKey] = (counts[c.rarityKey] || 0) + 1);
    sel.innerHTML = '<option value="all">Todas as raridades</option>' + RARITY_ORDER.map(r => `<option value="${r}">${HK.RARITY_LABELS[r]} (${counts[r] || 0})</option>`).join("");
    sel.value = [...sel.options].some(o => o.value === prev) ? prev : "all";
  }

  function cardMarkup(c, i){
    const url = HK.playerUrl(c);
    return `<article class="player-sticker owned-sticker fav-card is-visible" data-rarity="${c.rarityKey}" data-key="${esc(c.key)}" style="--card-delay:${i * 45}ms">
      <div class="sticker-image-wrap">
        <a class="fav-open" href="${url}" aria-label="Abrir informações de ${esc(c.name)}"><img class="sticker-art" src="${c.img}" alt="Figurinha de ${esc(c.name)}" loading="lazy"></a>
        <button class="sticker-action favorite-action is-favorite" type="button" data-unfavorite="${esc(c.key)}" title="Remover dos favoritos" aria-label="Remover ${esc(c.name)} dos favoritos" aria-pressed="true"><i data-lucide="heart"></i></button>
        <a class="sticker-action info-action" href="${url}" title="Exibir informações" aria-label="Mais sobre ${esc(c.name)}"><i data-lucide="info"></i></a>
      </div>
      <div class="sticker-caption">
        <span class="sticker-team-label">${esc(c.teamName)} · FIGURINHA ${String(c.number).padStart(2,"0")}</span>
        <h3><a href="${url}">${esc(c.name)}</a></h3>
        <div class="player-meta"><span class="player-position">${esc(c.position)} · Nº ${c.number}</span><span class="rarity-badge hk-rarity" data-rarity="${c.rarityKey}">${HK.RARITY_LABELS[c.rarityKey]}</span></div>
      </div>
    </article>`;
  }

  function render(){
    const all = favoriteCards();
    fillRarityFilter(all);
    const q = $("#fav-search").value.trim().toLocaleLowerCase("pt-BR"), rar = $("#fav-rarity").value, sort = $("#fav-sort").value;
    let list = all.filter(c => (c.name + " " + c.teamName).toLocaleLowerCase("pt-BR").includes(q) && (rar === "all" || c.rarityKey === rar));
    if (sort === "az") list.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    if (sort === "za") list.sort((a, b) => b.name.localeCompare(a.name, "pt-BR"));
    if (sort === "rarity") list.sort((a, b) => RARITY_ORDER.indexOf(a.rarityKey) - RARITY_ORDER.indexOf(b.rarityKey));
    grid.innerHTML = list.map(cardMarkup).join("");
    empty.hidden = list.length > 0;
    $("#fav-empty-text").textContent = all.length ? "Nenhum favorito encontrado com esse filtro. Tente outra busca." : "Abra um álbum e toque no coração das figurinhas que você mais gosta. Elas aparecem aqui!";
    // resumo
    const owned = HK.cards.length, n = all.length, pct = owned ? Math.round(n / owned * 100) : 0;
    $("#fav-count").textContent = `${n} / ${owned}`; $("#fav-percent").textContent = pct + "%"; $("#fav-progress").style.width = pct + "%";
    if (window.lucide) window.lucide.createIcons();
  }

  grid.addEventListener("click", e => {
    const btn = e.target.closest("[data-unfavorite]"); if (!btn) return;
    const key = btn.dataset.unfavorite, card = btn.closest(".fav-card");
    HK.setFavorites(HK.getFavorites().filter(k => k !== key));
    toast("Figurinha removida dos favoritos.");
    card.classList.add("is-leaving");
    setTimeout(render, 330);
  });
  ["#fav-search"].forEach(s => $(s).addEventListener("input", render));
  ["#fav-rarity", "#fav-sort"].forEach(s => $(s).addEventListener("change", render));
  window.addEventListener("storage", e => { if (e.key === HK.FAV_KEY) render(); }); // outra aba mudou os favoritos
  window.addEventListener("pageshow", render); // voltar pelo botão "voltar" do navegador

  render();
})();
