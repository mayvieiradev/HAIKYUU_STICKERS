/* =====================================================================
   CATÁLOGO ÚNICO DE FIGURINHAS (fonte de dados compartilhada)
   Usado por: Favoritos, Início, Coleção e Perfil.
   Se você adicionar uma figurinha nova, acrescente aqui (e no album.js).
   Cada figurinha: [nome, imagem do card, raridade, número, posição]
   ===================================================================== */
(() => {
  const TEAMS = {
    karasuno:{name:"Karasuno",logo:"Karasuno/karasuno-logo.png",cards:[
      ["Shoyo Hinata","Karasuno/hinata-shoyo-card.jpe","Legendária",10,"Central"],
      ["Tobio Kageyama","Karasuno/kageyama-tobio-card.jpe","Legendária",9,"Levantador"],
      ["Koushi Sugawara","Karasuno/sugwara-card.jpe","Rara",2,"Levantador"],
      ["Kei Tsukishima","Karasuno/tsukishima-key-card.jpe","Ultra-rara",11,"Central"]]},
    nekoma:{name:"Nekoma",logo:"Nekoma/nekoma-logo.png",cards:[
      ["Kenma Kozume","Nekoma/kenma-card.jpe","Legendária",5,"Levantador"],
      ["Tetsuro Kuroo","Nekoma/tetsuro-kuroo-card.jpe","Legendária",1,"Central"]]},
    aoba:{name:"Aoba Johsai",logo:"Aoba Johsai/aobajohsai-logo.png",cards:[
      ["Tooru Oikawa","Aoba Johsai/oikawa-card.jpe","Legendária",1,"Levantador"]]},
    shiratorizawa:{name:"Shiratorizawa",logo:"Shiratorizawa/shiratorizawa-logo.png",cards:[
      ["Wakatoshi Ushijima","Shiratorizawa/ushijima-card.jpe","Super-rara",1,"Ponteiro"]]},
    fukurodani:{name:"Fukurodani",logo:"Fukurodani/fukurodani-logo.png",cards:[
      ["Kotaro Bokuto","Fukurodani/bokuto-card.jpe","Ultra-rara",4,"Ponteiro"]]},
    flamengo:{name:"Flamengo",logo:"Flamengo/flamengo-logo.png",cards:[
      ["Geto Suguru","Flamengo/geto-card.jpe","Ultra-rara",3,"Central"],
      ["Levi Ackerman","Flamengo/levi-card.jpe","Legendária",10,"Líbero"],
      ["Megumi Fushiguro","Flamengo/megumi-card.jpe","Ultra-rara",6,"Levantador"],
      ["Toji Fushiguro","Flamengo/toji-card.jpe","Ultra-rara",7,"Oposto"],
      ["Tomioka Giyu","Flamengo/tomioka-card.jpe","Rara",8,"Ponteiro"]]}
  };
  const TOTAL_POR_ALBUM = 16; // cada álbum tem 16 espaços

  const slug = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  // Normaliza qualquer escrita de raridade para uma chave padrão.
  const rarityKey = r => {
    const k = slug(r);
    if (/^comum/.test(k)) return "comum";
    if (/^incomum/.test(k)) return "incomum";
    if (/^super/.test(k)) return "super-rara";
    if (/^ultra/.test(k)) return "ultra-rara";
    if (/^(legend|lend)/.test(k)) return "legendaria";
    if (/^rara/.test(k)) return "rara";
    return "comum";
  };
  const RARITY_LABELS = {"comum":"Comum","incomum":"Incomum","rara":"Rara","super-rara":"Super rara","ultra-rara":"Ultra rara","legendaria":"Legendária"};

  const cards = [];
  Object.entries(TEAMS).forEach(([team, t]) => t.cards.forEach(([name,img,rarity,number,position],order) => {
    cards.push({team, teamName:t.name, teamLogo:t.logo, name, img, rarity, rarityKey:rarityKey(rarity), number, position, slug:slug(name), key:`${team}:${slug(name)}`, order});
  }));

  const FAV_KEY = "haikyuu-sticker-favorites-v1"; // mesma chave usada no álbum
  const getFavorites = () => { try { const v = JSON.parse(localStorage.getItem(FAV_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
  const setFavorites = list => localStorage.setItem(FAV_KEY, JSON.stringify(list));

  window.HK = {
    teams:TEAMS, cards, TOTAL_POR_ALBUM, FAV_KEY, slug, rarityKey, RARITY_LABELS, getFavorites, setFavorites,
    ownedCount: team => (TEAMS[team] ? TEAMS[team].cards.length : 0),
    findCard: key => cards.find(c => c.key === key),
    playerUrl: c => `jogador.html?team=${encodeURIComponent(c.team)}&player=${encodeURIComponent(c.slug)}`
  };
})();
