(() => {
  const teams={
    karasuno:{name:"Karasuno",slogan:"Os corvos decolam",logo:"Karasuno/karasuno-logo.png",banner:"Karasuno/karasunotime-semfundo.png",accent:"#f58216",cards:[
      ["Shoyo Hinata","Karasuno/hinata-shoyo-card.jpe","Legendária",10,"Central"],["Tobio Kageyama","Karasuno/kageyama-tobio-card.jpe","Legendária",9,"Levantador"],["Koushi Sugawara","Karasuno/sugwara-card.jpe","Rara",2,"Levantador"],["Kei Tsukishima","Karasuno/tsukishima-key-card.jpe","Ultra-rara",11,"Central"]]},
    nekoma:{name:"Nekoma",slogan:"Os gatos da quadra",logo:"Nekoma/nekoma-logo.png",banner:"Nekoma/nekomatime-semfundo.png",accent:"#c73543",cards:[
      ["Kenma Kozume","Nekoma/kenma-card.jpe","Legendária",5,"Levantador"],["Tetsuro Kuroo","Nekoma/tetsuro-kuroo-card.jpe","Legendária",1,"Central"]]},
    aoba:{name:"Aoba Johsai",slogan:"A força da precisão",logo:"Aoba Johsai/aobajohsai-logo.png",banner:"Aoba Johsai/aobajohsai-time.png",accent:"#3b9a91",cards:[
      ["Tooru Oikawa","Aoba Johsai/oikawa-card.jpe","Legendária",1,"Levantador"]]},
    shiratorizawa:{name:"Shiratorizawa",slogan:"Poder absoluto",logo:"Shiratorizawa/shiratorizawa-logo.png",banner:"Shiratorizawa/shiratorizawatime-semfundo.png",accent:"#82508c",cards:[
      ["Wakatoshi Ushijima","Shiratorizawa/ushijima-card.jpe","Super-rara",1,"Ponteiro"]]},
    fukurodani:{name:"Fukurodani",slogan:"As corujas atacam",logo:"Fukurodani/fukurodani-logo.png",banner:"Fukurodani/fukurodanitime-semfundo.png",accent:"#c58b22",cards:[
      ["Kotaro Bokuto","Fukurodani/bokuto-card.jpe","Ultra-rara",4,"Ponteiro"]]},
    flamengo:{name:"Flamengo",slogan:"Os urubus não perdoam",logo:"Flamengo/flamengo-logo.png",banner:"Flamengo/flamengotime-semfundo.png",accent:"#c91d35",cards:[
      ["Geto Suguru","Flamengo/geto-card.jpe","Ultra-rara",3,"Central"],["Levi Ackerman","Flamengo/levi-card.jpe","Legendária",10,"Líbero"],["Megumi Fushiguro","Flamengo/megumi-card.jpe","Ultra-rara",6,"Levantador"],["Toji Fushiguro","Flamengo/toji-card.jpe","Ultra-rara",7,"Oposto"],["Tomioka Giyu","Flamengo/tomioka-card.jpe","Rara",8,"Ponteiro"]]}
  };
  const TOTAL=16,params=new URLSearchParams(location.search),id=params.get("team")||"karasuno",team=teams[id]||teams.karasuno,$=s=>document.querySelector(s),grid=$("#player-grid");
  const favKey="haikyuu-sticker-favorites-v1";let favorites=[];try{favorites=JSON.parse(localStorage.getItem(favKey)||"[]");if(!Array.isArray(favorites))favorites=[];}catch{favorites=[];}
  const slug=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const rarityClass=s=>slug(s).replace(/-/g,"-");
  const owned=team.cards.map(([name,src,rarity,number,position],i)=>({name,src,rarity,number,position,key:`${id}:${slug(name)}`,order:i}));
  const rarityOptions=[
    {value:"comum",label:"Comum"},
    {value:"incomum",label:"Incomum"},
    {value:"rara",label:"Rara"},
    {value:"super-rara",label:"Super rara"},
    {value:"ultra-rara",label:"Ultra rara"},
    {value:"legendaria",label:"Legendária"}
  ];
  const rarityKey=value=>slug(value).replace(/^comuns$/,"comum").replace(/^incomuns$/,"incomum");
  function populateRarityOptions(){
    const select=$("#rarity-filter"),selected=select.value;
    const counts=Object.fromEntries(rarityOptions.map(option=>[option.value,0]));
    owned.forEach(card=>{const key=rarityKey(card.rarity);if(Object.prototype.hasOwnProperty.call(counts,key))counts[key]++;});
    select.innerHTML='<option value="all">Todas as raridades</option>'+rarityOptions.map(option=>`<option value="${option.value}">${option.label} (${counts[option.value]})</option>`).join("");
    select.value=selected==="all"||rarityOptions.some(option=>option.value===selected)?selected:"all";
  }
  populateRarityOptions();
  const count=owned.length,pct=Math.round(count/TOTAL*100);document.documentElement.style.setProperty("--team-accent",team.accent);
  $("#breadcrumb-team").textContent=team.name;$("#team-name").textContent=team.name.toUpperCase();$("#team-slogan").textContent=team.slogan;$("#section-team").textContent=team.name.toUpperCase();document.title=`${team.name} | HAIKYUU STICKERS`;
  $("#team-logo").src=team.logo;$("#team-logo").alt=`Escudo do ${team.name}`;$("#team-banner").src=team.banner;$("#team-banner").alt=`Jogadores do ${team.name}`;
  $("#card-total").textContent=`${count} / ${TOTAL}`;$("#album-percent").textContent=pct+"%";$("#album-progress").style.width=pct+"%";$("#album-progress").parentElement.setAttribute("aria-label",`${pct}% do álbum completo`);
  function toast(msg){const el=$("#album-toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2100);}
  function heartBurst(){const layer=document.createElement("div");layer.className="heart-burst-layer";layer.setAttribute("aria-hidden","true");document.body.appendChild(layer);for(let i=0;i<9;i++){const h=document.createElement("span");h.className="burst-heart";h.textContent="♥";h.style.setProperty("--x",`${(Math.random()-.5)*180}px`);h.style.setProperty("--y",`${-35-Math.random()*130}px`);h.style.setProperty("--r",`${(Math.random()-.5)*55}deg`);h.style.animationDelay=`${Math.random()*100}ms`;layer.appendChild(h);}setTimeout(()=>layer.remove(),1050);}
  function cardMarkup(card){const liked=favorites.includes(card.key);return `<article class="player-sticker owned-sticker" data-rarity="${rarityKey(card.rarity)}" style="--card-delay:${card.order*45}ms"><div class="sticker-image-wrap"><img class="sticker-art" src="${card.src}" alt="Figurinha de ${escape(card.name)}" loading="lazy"><button class="sticker-action favorite-action ${liked?"is-favorite":""}" type="button" data-favorite="${escape(card.key)}" data-tooltip="${liked?"Desfavoritar figurinha":"Favoritar figurinha"}" aria-label="${liked?"Remover dos favoritos":"Adicionar aos favoritos"}" aria-pressed="${liked}"><i data-lucide="heart"></i></button><a class="sticker-action info-action" href="jogador.html?team=${encodeURIComponent(id)}&player=${encodeURIComponent(id==="flamengo"&&slug(card.name)==="tomioka-giyu"?"tomioka-giyu":slug(card.name))}" data-tooltip="Exibir informações" aria-label="Mais sobre ${escape(card.name)}"><i data-lucide="info"></i></a></div><div class="sticker-caption"><span class="sticker-team-label">${escape(team.name)} · FIGURINHA ${String(card.number).padStart(2,"0")}</span><h3>${escape(card.name)}</h3><div class="player-meta"><span class="player-position">${escape(card.position)} · Nº ${card.number}</span><span class="rarity-badge rarity-${rarityClass(card.rarity)}" data-rarity="${rarityKey(card.rarity)}">${escape(card.rarity)}</span></div></div></article>`;}
  function lockedMarkup(number){return `<article class="player-sticker locked-sticker" style="--card-delay:${number*25}ms" tabindex="0" aria-label="Figurinha ${number} bloqueada"><a class="locked-card-link" href="loja.html" aria-label="Comprar figurinha na loja"><div class="sticker-image-wrap"><img class="sticker-art locked-art" src="novo-fundo-card-bloquado.png" alt="Figurinha bloqueada número ${number}" loading="lazy"><span class="locked-shade"><i data-lucide="lock"></i><strong>BLOQUEADA</strong><small>Disponível na loja</small></span></div><div class="sticker-caption"><span class="sticker-team-label">FIGURINHA ${String(number).padStart(2,"0")}</span><h3>Espaço bloqueado</h3></div></a><span class="locked-tooltip" role="tooltip">Figurinha bloqueada! Se quiser, é só comprar na loja.</span></article>`;}
  function render(){const q=$("#card-search").value.trim().toLocaleLowerCase("pt-BR"),rarity=$("#rarity-filter").value,sort=$("#sort-order").value;let list=owned.filter(c=>c.name.toLocaleLowerCase("pt-BR").includes(q)&&(rarity==="all"||rarityKey(c.rarity)===rarity));if(sort==="az")list.sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"));if(sort==="za")list.sort((a,b)=>b.name.localeCompare(a.name,"pt-BR"));const slots=list.map(cardMarkup).join("")+Array.from({length:TOTAL-count},(_,i)=>lockedMarkup(count+i+1)).join("");grid.innerHTML=slots;$("#empty-search").hidden=grid.children.length!==0;if(window.lucide)window.lucide.createIcons();observeCards();}
  // Tooltip flutuante fora do card: fica no body e usa posição fixa para não ser cortado pelo overflow.
  let activeTooltipTarget=null,tooltipHideTimer=null;
  const floatingTooltip=document.createElement("div");
  floatingTooltip.className="floating-card-tooltip";
  floatingTooltip.setAttribute("role","tooltip");
  floatingTooltip.hidden=true;
  document.body.appendChild(floatingTooltip);
  function showActionTooltip(target){
    if(!target||!target.dataset.tooltip)return;
    clearTimeout(tooltipHideTimer);
    activeTooltipTarget=target;
    floatingTooltip.textContent=target.dataset.tooltip;
    floatingTooltip.hidden=false;
    floatingTooltip.classList.remove("tooltip-below");
    const rect=target.getBoundingClientRect();
    const tipRect=floatingTooltip.getBoundingClientRect();
    const gap=10,margin=8;
    let top=rect.top-tipRect.height-gap;
    if(top<margin){top=rect.bottom+gap;floatingTooltip.classList.add("tooltip-below");}
    const left=Math.max(margin,Math.min(innerWidth-tipRect.width-margin,rect.left+rect.width/2-tipRect.width/2));
    floatingTooltip.style.left=`${left}px`;
    floatingTooltip.style.top=`${Math.max(margin,Math.min(innerHeight-tipRect.height-margin,top))}px`;
  }
  function hideActionTooltip(target){
    if(target&&activeTooltipTarget!==target)return;
    clearTimeout(tooltipHideTimer);
    tooltipHideTimer=setTimeout(()=>{floatingTooltip.hidden=true;activeTooltipTarget=null;},70);
  }
  grid.addEventListener("pointerover",e=>{const target=e.target.closest(".sticker-action[data-tooltip]");if(target&&!target.contains(e.relatedTarget))showActionTooltip(target);});
  grid.addEventListener("pointerout",e=>{const target=e.target.closest(".sticker-action[data-tooltip]");if(target&&!target.contains(e.relatedTarget))hideActionTooltip(target);});
  grid.addEventListener("focusin",e=>{const target=e.target.closest(".sticker-action[data-tooltip]");if(target)showActionTooltip(target);});
  grid.addEventListener("focusout",e=>{const target=e.target.closest(".sticker-action[data-tooltip]");if(target)hideActionTooltip(target);});
  window.addEventListener("scroll",()=>{if(activeTooltipTarget)showActionTooltip(activeTooltipTarget);},{passive:true});
  window.addEventListener("resize",()=>{if(activeTooltipTarget)showActionTooltip(activeTooltipTarget);});
  grid.addEventListener("click",e=>{const button=e.target.closest("[data-favorite]");if(!button)return;const key=button.dataset.favorite,wasLiked=favorites.includes(key);favorites=wasLiked?favorites.filter(x=>x!==key):[...favorites,key];localStorage.setItem(favKey,JSON.stringify(favorites));if(!wasLiked)heartBurst();toast(wasLiked?"Figurinha removida dos favoritos.":"Figurinha adicionada aos favoritos!");render();});
  $("#card-search").addEventListener("input",render);$("#rarity-filter").addEventListener("change",render);$("#sort-order").addEventListener("change",render);
  // Os controles usam apenas aria-label: evita tooltips duplicados ao passar o mouse.
  $("#team-logo").addEventListener("error",()=>{$("#team-logo").style.visibility="hidden";});$("#team-banner").addEventListener("error",()=>{$("#team-banner").style.display="none";});
  let revealObserver;function observeCards(){if(!("IntersectionObserver"in window)){grid.querySelectorAll(".player-sticker").forEach(c=>c.classList.add("is-visible"));return;}if(revealObserver)revealObserver.disconnect();revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");revealObserver.unobserve(entry.target);}}),{threshold:.12});grid.querySelectorAll(".player-sticker").forEach(c=>revealObserver.observe(c));}
  render();const theme=$("#theme-toggle");if(localStorage.getItem("kageyama-theme")==="dark")document.body.classList.add("dark-theme");function updateTheme(){const dark=document.body.classList.contains("dark-theme");theme.innerHTML=`<i data-lucide="${dark?"sun":"moon"}"></i>`;theme.setAttribute("aria-label",dark?"Ativar tema claro":"Ativar tema escuro");if(window.lucide)window.lucide.createIcons();}updateTheme();theme.addEventListener("click",()=>{document.body.classList.toggle("dark-theme");localStorage.setItem("kageyama-theme",document.body.classList.contains("dark-theme")?"dark":"light");updateTheme();});
  const contrast=$("#contrast-toggle");if(localStorage.getItem("kageyama-high-contrast")==="true")document.body.classList.add("high-contrast");contrast.setAttribute("aria-pressed",String(document.body.classList.contains("high-contrast")));contrast.addEventListener("click",()=>{document.body.classList.toggle("high-contrast");const on=document.body.classList.contains("high-contrast");localStorage.setItem("kageyama-high-contrast",String(on));contrast.setAttribute("aria-pressed",String(on));});const menuToggle=$("#menu-toggle"),hamburger=document.querySelector(".hamburger");hamburger.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();menuToggle.checked=!menuToggle.checked;}});if(window.lucide)window.lucide.createIcons();
})();