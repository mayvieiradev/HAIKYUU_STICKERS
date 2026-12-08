// Perfil sincronizado com o catálogo compartilhado, favoritos e carrinho.
document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'haikyuu-stickers-profile';
  const FAVORITES_KEY = 'haikyuu-sticker-favorites-v1';
  const CART_KEY = 'haikyuu-stickers-cart';
  const defaults = { name: 'Isabela', email: '', birth: '', bio: '', avatar: '' };
  let profile = { ...defaults };
  try { profile = { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }; } catch {}
  const $ = s => document.querySelector(s);
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const readArray = key => { try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; } };
  const cards = window.HK?.cards || [];
  const teams = window.HK?.teams || {};
  const favorites = () => readArray(FAVORITES_KEY).map(key => cards.find(card => card.key === key)).filter(Boolean);
  const cartItems = () => readArray(CART_KEY);

  // A coleção exibida no perfil usa exatamente o mesmo catálogo da página Coleção.
  const cardsNode = $('#profile-collection-cards');
  if (cardsNode) {
    cardsNode.innerHTML = cards.map(card => `<a class="owned-card" data-rarity="${escapeHTML(card.rarityKey)}" href="${HK.playerUrl(card)}" aria-label="Abrir figurinha de ${escapeHTML(card.name)}"><img src="${escapeHTML(card.img)}" alt="Figurinha de ${escapeHTML(card.name)}" loading="lazy"><span>${escapeHTML(card.name)}</span></a>`).join('') + '<a class="add-card" href="loja.html" aria-label="Ir à loja para adicionar figurinhas"><i data-lucide="plus"></i><span>Adicionar</span></a>';
  }
  const countFavorites = () => favorites().length;
  const countPurchases = () => cartItems().reduce((n, item) => n + (Number(item.quantity) || 0), 0);
  const refreshCounts = () => {
    ['#banner-card-count', '#stat-cards'].forEach(selector => { if ($(selector)) $(selector).textContent = cards.length; });
    ['#banner-favorite-count', '#stat-favorites'].forEach(selector => { if ($(selector)) $(selector).textContent = countFavorites(); });
    ['#stat-purchases'].forEach(selector => { if ($(selector)) $(selector).textContent = countPurchases(); });
    ['#banner-album-count', '#stat-albums'].forEach(selector => { if ($(selector)) $(selector).textContent = Object.keys(teams).length; });
  };
  refreshCounts();

  // Os quatro indicadores abrem seus respectivos conteúdos, sem sair do perfil.
  const detail = $('#stat-detail'), detailTitle = $('#stat-detail-title'), detailContent = $('#stat-detail-content');
  function openStat(type, trigger) {
    if (!detail || !detailContent) return;
    document.querySelectorAll('[data-stat]').forEach(button => button.setAttribute('aria-expanded', String(button === trigger)));
    let title = '', html = '';
    if (type === 'cards') {
      title = 'Cards na coleção';
      html = cards.length ? `<div class="stat-detail-grid">${cards.map(card => `<a class="stat-detail-card" href="${HK.playerUrl(card)}"><img src="${escapeHTML(card.img)}" alt=""><span>${escapeHTML(card.name)}</span><small>${escapeHTML(card.teamName)}</small></a>`).join('')}</div>` : '<p>Nenhum card disponível na coleção.</p>';
    } else if (type === 'albums') {
      title = 'Álbuns criados';
      html = `<div class="stat-album-list">${Object.entries(teams).map(([id, team]) => `<a href="album.html?team=${encodeURIComponent(id)}"><i data-lucide="book-open"></i><span><strong>${escapeHTML(team.name)}</strong><small>${team.cards.length} cards cadastrados · ${team.cards.length} / ${HK.TOTAL_POR_ALBUM} espaços preenchidos</small></span><i data-lucide="arrow-up-right"></i></a>`).join('')}</div>`;
    } else if (type === 'favorites') {
      title = 'Figurinhas favoritas';
      const list = favorites();
      html = list.length ? `<div class="stat-detail-grid">${list.map(card => `<a class="stat-detail-card" href="${HK.playerUrl(card)}"><img src="${escapeHTML(card.img)}" alt=""><span>${escapeHTML(card.name)}</span><small>${escapeHTML(card.teamName)}</small></a>`).join('')}</div>` : '<p>Você ainda não favoritou nenhuma figurinha. Abra um personagem e toque no coração para adicioná-lo.</p>';
    } else if (type === 'purchases') {
      title = 'Compras registradas';
      const list = cartItems();
      html = list.length ? `<div class="stat-purchase-list">${list.map(item => `<div><span><strong>${escapeHTML(item.name || item.title || 'Produto')}</strong><small>Quantidade: ${Number(item.quantity) || 1}</small></span><strong>${Number(item.price) ? (Number(item.price) * (Number(item.quantity) || 1)).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}) : ''}</strong></div>`).join('')}</div><p class="stat-detail-note">Os itens acima são os registros locais do carrinho deste protótipo; não representam confirmação de pagamento.</p>` : '<p>Nenhum item registrado no carrinho até agora.</p>';
    }
    detailTitle.textContent = title;
    detailContent.innerHTML = html;
    detail.hidden = false;
    if (window.lucide) window.lucide.createIcons();
    detail.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  document.querySelectorAll('[data-stat]').forEach(button => button.addEventListener('click', () => openStat(button.dataset.stat, button)));
  $('#stat-detail-close')?.addEventListener('click', () => { detail.hidden = true; document.querySelectorAll('[data-stat]').forEach(button => button.setAttribute('aria-expanded', 'false')); });

  // Mantém estatísticas atualizadas caso outra página/aba altere favoritos ou carrinho.
  window.addEventListener('storage', event => { if ([FAVORITES_KEY, CART_KEY].includes(event.key)) refreshCounts(); });
  window.addEventListener('pageshow', refreshCounts);

  const name = profile.name?.trim() || 'Isabela';
  $('#profile-banner-name').textContent = name;
  $('#profile-name-value').textContent = name;
  $('#profile-email-value').textContent = profile.email || 'Não informado';
  $('#profile-birth-value').textContent = profile.birth ? profile.birth.split('-').reverse().join('/') : 'Não informada';
  $('#profile-bio-value').textContent = profile.bio?.trim() || 'Ainda não escreveu uma bio.';
  document.querySelectorAll('.js-profile-avatar').forEach(img => { img.src = profile.avatar || 'iconperfilLEVI.jpe'; img.alt = `Foto de perfil de ${name}`; });
  const input = $('#profile-photo-input');
  $('#profile-photo-trigger')?.addEventListener('click', () => input?.click());
  input?.addEventListener('change', () => {
    const file = input.files?.[0]; if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement('canvas'), scale = Math.min(1, 600 / Math.max(image.width, image.height));
        canvas.width = image.width * scale; canvas.height = image.height * scale;
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        profile.avatar = canvas.toDataURL('image/jpeg', .86);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
        document.querySelectorAll('.js-profile-avatar').forEach(img => { img.src = profile.avatar; });
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
  if (window.lucide) window.lucide.createIcons();
});
