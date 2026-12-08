(() => {
  const teams = {
    karasuno:{name:"Karasuno",max:16,owned:4},
    nekoma:{name:"Nekoma",max:16,owned:2},
    aoba:{name:"Aoba Johsai",max:16,owned:1},
    shiratorizawa:{name:"Shiratorizawa",max:16,owned:1},
    fukurodani:{name:"Fukurodani",max:16,owned:1},
    flamengo:{name:"Flamengo",max:16,owned:5}
  };
  // Totais conquistados vêm do catálogo único (catalogo.js) — o mesmo usado na página inicial.
  if(window.HK)Object.keys(teams).forEach(id=>{teams[id].owned=HK.ownedCount(id);});
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  // A pasta do projeto define as figurinhas conquistadas. Cada álbum possui 16 espaços.
  const owned=Object.fromEntries(Object.entries(teams).map(([id,t])=>[id,Array.from({length:t.owned},(_,i)=>i)]));
  function update(){
    const totalMax=Object.values(teams).reduce((s,t)=>s+t.max,0);
    const totalOwned=Object.values(owned).reduce((s,a)=>s+a.length,0);
    const pct=totalMax?Math.round(totalOwned/totalMax*100):0;
    $("#total-owned").textContent=totalOwned;
    $("#total-possible").textContent=totalMax;
    $("#total-percent").textContent=pct+"%";
    $("#overall-fill").style.width=pct+"%";
    $("#overall-progress").setAttribute("aria-valuemax",totalMax);
    $("#overall-progress").setAttribute("aria-valuenow",totalOwned);
    $$(".team-card").forEach(card=>{
      const id=card.dataset.team, max=teams[id].max, count=owned[id].length, p=max?Math.round(count/max*100):0;
      $("[data-count]",card).textContent=`${count} / ${max}`;
      $("[data-percent]",card).textContent=p+"%";
      $("[data-progress]",card).style.width=p+"%";
      $(".team-progress",card).setAttribute("aria-valuemax",max);
      $(".team-progress",card).setAttribute("aria-valuenow",count);
    });
  }
  const carousel=$("#team-carousel");
  $("#scroll-left")?.addEventListener("click",()=>carousel.scrollBy({left:-330,behavior:"smooth"}));
  $("#scroll-right")?.addEventListener("click",()=>carousel.scrollBy({left:330,behavior:"smooth"}));
  carousel?.addEventListener("keydown",e=>{
    if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();carousel.scrollBy({left:e.key==="ArrowRight"?300:-300,behavior:"smooth"});}
  });
  const theme=$("#theme-toggle");
  if(localStorage.getItem("kageyama-theme")==="dark")document.body.classList.add("dark-theme");
  function updateThemeButton(){
    const dark=document.body.classList.contains("dark-theme");
    theme.setAttribute("aria-label",dark?"Ativar tema claro":"Ativar tema escuro");
    theme.innerHTML=`<i data-lucide="${dark?"sun":"moon"}"></i>`;
    if(window.lucide)window.lucide.createIcons();
  }
  updateThemeButton();
  theme.addEventListener("click",()=>{document.body.classList.toggle("dark-theme");localStorage.setItem("kageyama-theme",document.body.classList.contains("dark-theme")?"dark":"light");updateThemeButton();});

  const contrast=$("#contrast-toggle");
  if(localStorage.getItem("kageyama-high-contrast")==="true")document.body.classList.add("high-contrast");
  contrast.setAttribute("aria-pressed",String(document.body.classList.contains("high-contrast")));
  contrast.addEventListener("click",()=>{document.body.classList.toggle("high-contrast");const on=document.body.classList.contains("high-contrast");localStorage.setItem("kageyama-high-contrast",String(on));contrast.setAttribute("aria-pressed",String(on));});
  const menuToggle=$("#menu-toggle"),hamburger=$(".hamburger");
  hamburger?.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();menuToggle.checked=!menuToggle.checked;}});
  update();
  if(window.lucide)window.lucide.createIcons();
})();