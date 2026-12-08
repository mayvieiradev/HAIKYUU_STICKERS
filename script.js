// GALERIA: carrossel de 7 fotos com transição suave.
const galleryTrack = document.querySelector("#gallery-track");

if (galleryTrack) {
  const items = Array.from(galleryTrack.querySelectorAll(".gallery-item"));
  const previous = document.querySelector("#gallery-prev");
  const next = document.querySelector("#gallery-next");
  const dots = Array.from(document.querySelectorAll("#gallery-dots button"));
  let activeIndex = Math.min(1, items.length - 1);

  function showImage(index) {
    if (!items.length) return;
    activeIndex = (index + items.length) % items.length;

    items.forEach((item, i) => {
      item.classList.remove("is-prev", "is-active", "is-next", "is-hidden");
      const distance = (i - activeIndex + items.length) % items.length;
      if (i === activeIndex) item.classList.add("is-active");
      else if (distance === 1) item.classList.add("is-next");
      else if (distance === items.length - 1) item.classList.add("is-prev");
      else item.classList.add("is-hidden");
      item.setAttribute("aria-pressed", String(i === activeIndex));
      item.tabIndex = (i === activeIndex || distance === 1 || distance === items.length - 1) ? 0 : -1;
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle("selected", i === activeIndex);
      dot.setAttribute("aria-current", i === activeIndex ? "true" : "false");
    });
  }

  previous?.addEventListener("click", () => showImage(activeIndex - 1));
  next?.addEventListener("click", () => showImage(activeIndex + 1));
  items.forEach((item, i) => item.addEventListener("click", () => showImage(i)));
  dots.forEach((dot, i) => dot.addEventListener("click", () => showImage(i)));
  showImage(activeIndex);
}

// Anima as seções quando entram na área visível durante a rolagem.
const sections = document.querySelectorAll(
  ".reveal-on-scroll, .hero, .profile-section, .skills-panel, .gallery-section"
);
sections.forEach(section => section.classList.add("reveal-on-scroll"));

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      } else {
        entry.target.classList.remove("is-visible");
      }
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -35px 0px" });

  sections.forEach(section => observer.observe(section));
} else {
  sections.forEach(section => section.classList.add("is-visible"));
}

// PHOTOCARD: toque/clique para virar em telas touch.
const characterCard = document.querySelector("#character-card");

if (characterCard) {
  characterCard.addEventListener("click", () => {
    const flipped = characterCard.classList.toggle("is-flipped");
    characterCard.setAttribute("aria-pressed", String(flipped));
  });

  characterCard.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const flipped = characterCard.classList.toggle("is-flipped");
      characterCard.setAttribute("aria-pressed", String(flipped));
    }
  });
}

// Inicializa os ícones Lucide, caso a biblioteca tenha carregado.
if (window.lucide) {
  window.lucide.createIcons();
}


// TEMA ESCURO: aplica uma classe real ao documento e preserva a escolha.
const themeToggle = document.querySelector("#theme-toggle");
const savedTheme = localStorage.getItem("kageyama-theme");
if (savedTheme === "dark") document.body.classList.add("dark-theme");

function updateThemeButton() {
  if (!themeToggle) return;
  const dark = document.body.classList.contains("dark-theme");
  themeToggle.setAttribute("aria-label", dark ? "Ativar tema claro" : "Ativar tema escuro");
  themeToggle.innerHTML = `<i data-lucide="${dark ? "sun" : "moon"}"></i>`;
  if (window.lucide) window.lucide.createIcons();
}
updateThemeButton();
themeToggle?.addEventListener("click", () => {
  document.body.classList.toggle("dark-theme");
  if (!document.querySelector('#edit-profile-form')) localStorage.setItem("kageyama-theme", document.body.classList.contains("dark-theme") ? "dark" : "light");
  updateThemeButton();
});

const contrastToggle = document.querySelector("#contrast-toggle");
if (localStorage.getItem("kageyama-high-contrast") === "true") {
  document.body.classList.add("high-contrast");
}
contrastToggle?.addEventListener("click", () => {
  document.body.classList.toggle("high-contrast");
  localStorage.setItem("kageyama-high-contrast", String(document.body.classList.contains("high-contrast")));
  contrastToggle.setAttribute("aria-pressed", String(document.body.classList.contains("high-contrast")));
});


// MODAIS DA PÁGINA INICIAL: cadastro por imagem ou por código.
(() => {
  const modals = Array.from(document.querySelectorAll(".home-modal"));
  if (!modals.length) return;

  let previousFocus = null;
  let previewUrl = null;

  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    previousFocus = document.activeElement;
    modals.forEach(item => {
      item.classList.remove("is-open");
      item.setAttribute("aria-hidden", "true");
    });
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    modal.querySelector(".modal-close")?.focus();
    if (window.lucide) window.lucide.createIcons();
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (!modals.some(item => item.classList.contains("is-open"))) {
      document.body.classList.remove("modal-open");
    }
    previousFocus?.focus?.();
  }

  document.querySelectorAll("[data-open-modal]").forEach(button => {
    button.addEventListener("click", () => openModal(button.dataset.openModal));
  });

  modals.forEach(modal => {
    modal.querySelectorAll("[data-close-modal]").forEach(button => {
      button.addEventListener("click", () => closeModal(modal));
    });
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      const opened = modals.find(modal => modal.classList.contains("is-open"));
      if (opened) closeModal(opened);
    }
  });

  const imageInput = document.querySelector("#sticker-image");
  const preview = document.querySelector("#image-preview");
  const previewImg = document.querySelector("#image-preview-img");
  const fileName = document.querySelector("#image-file-name");
  const imageSubmit = document.querySelector("#image-submit");
  const imageFeedback = document.querySelector("#image-feedback");

  imageInput?.addEventListener("change", () => {
    const file = imageInput.files?.[0];
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    if (!file) {
      preview.hidden = true;
      imageSubmit.disabled = true;
      imageFeedback.textContent = "";
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      imageInput.value = "";
      preview.hidden = true;
      imageSubmit.disabled = true;
      imageFeedback.textContent = "Formato não suportado. Escolha JPG, PNG ou WEBP.";
      return;
    }
    previewUrl = URL.createObjectURL(file);
    previewImg.src = previewUrl;
    fileName.textContent = file.name;
    preview.hidden = false;
    imageSubmit.disabled = false;
    imageFeedback.textContent = "";
  });

  imageSubmit?.addEventListener("click", () => {
    if (!imageInput?.files?.length) return;
    imageFeedback.textContent = "Imagem selecionada! A integração para salvar na coleção ainda precisa ser conectada.";
  });

  document.querySelector("#sticker-code-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const codeInput = document.querySelector("#sticker-code");
    const feedback = document.querySelector("#code-feedback");
    const code = codeInput?.value.trim();
    if (!code) {
      feedback.textContent = "Digite o código da figurinha.";
      return;
    }
    feedback.textContent = "Código informado. A validação depende da integração com o cadastro de figurinhas.";
  });
})();


// LOJA E CARRINHO: catálogo compartilhado entre as páginas pelo localStorage.
(() => {
  const CART_KEY = "haikyuu-stickers-cart";
  const OVERRIDES_KEY = "haikyuu-stickers-product-overrides";
  const CUSTOM_KEY = "haikyuu-stickers-custom-products";
  const DELETED_KEY = "haikyuu-stickers-deleted-products";
  const CATALOG_KEY = "haikyuu-stickers-products";

  const defaultProducts = [
    {id:"pack-karasuno",name:"Pacote de Figurinhas Karasuno",price:5.99,image:"pacote.png",category:"figurinhas",description:"Novas figurinhas para completar seu álbum.",rating:"4,9"},
    {id:"album-karasuno",name:"Álbum de Figurinhas — Karasuno",price:79.99,image:"album.png",category:"albuns",description:"Guarde e organize suas figurinhas favoritas.",rating:"4,9"},
    {id:"keychains-haikyuu",name:"Chaveiros Variados Haikyuu",price:19.99,image:"chaveiro.jpeg",category:"acessorios",description:"Leve seu personagem favorito com você.",rating:"4,9"},
    {id:"mug-haikyuu",name:"Caneca Haikyuu",price:39.99,image:"caneca.jpeg",category:"canecas",description:"Para acompanhar você nos seus treinos.",rating:"4,9"}
  ];

  const money = value => Number(value || 0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
  const safeParse = (key, fallback) => {
    try { const value=JSON.parse(localStorage.getItem(key)); return value ?? fallback; }
    catch { return fallback; }
  };
  const readCart = () => {
    const value=safeParse(CART_KEY,[]);
    return Array.isArray(value) ? value : [];
  };
  const saveCart = cart => {
    localStorage.setItem(CART_KEY,JSON.stringify(cart));
    updateCartCount();
  };
  const readOverrides = () => {
    const value=safeParse(OVERRIDES_KEY,{});
    return value && typeof value==="object" && !Array.isArray(value) ? value : {};
  };
  const readCustom = () => {
    const value=safeParse(CUSTOM_KEY,[]);
    return Array.isArray(value) ? value : [];
  };
  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const validImage = value => typeof value==="string" && value.trim().length>0 ? value.trim() : "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

  function readProductsFromPage(){
    const cards=Array.from(document.querySelectorAll("#store-products .store-product-card"));
    if(!cards.length) return defaultProducts;
    return cards.map(card=>{
      const id=card.dataset.productId;
      const image=card.querySelector(".store-product-image img")?.getAttribute("src") || "";
      const price=Number(card.dataset.price || 0);
      return {
        id,
        name:card.dataset.name || card.querySelector("h3")?.textContent.trim() || "Produto",
        price:Number.isFinite(price)?price:0,
        image,
        category:card.dataset.category || "figurinhas",
        description:card.querySelector(".store-product-info>p")?.textContent.trim() || "",
        rating:card.querySelector(".product-rating")?.textContent.replace("★★★★★","").trim() || "4,9"
      };
    });
  }

  function getCatalog(){
    const pageProducts=readProductsFromPage();
    const storedCatalog=safeParse(CATALOG_KEY,[]);
    const base=pageProducts.length ? pageProducts : (Array.isArray(storedCatalog)&&storedCatalog.length ? storedCatalog : defaultProducts);
    const overrides=readOverrides();
    const custom=readCustom();
    const deleted=safeParse(DELETED_KEY,[]);
    const removed=new Set(Array.isArray(deleted)?deleted:[]);
    const catalog={};
    [...base,...defaultProducts].forEach(product=>{
      if(!catalog[product.id] && !removed.has(product.id)) catalog[product.id]=product;
    });
    Object.keys(overrides).forEach(id=>{ if(catalog[id]) catalog[id]={...catalog[id],...overrides[id],id}; });
    custom.forEach(product=>{ if(product?.id && !removed.has(product.id)) catalog[product.id]=product; });
    return catalog;
  }

  function updateCartCount(){
    const count=readCart().reduce((sum,item)=>sum+Math.max(0,Number(item.quantity)||0),0);
    document.querySelectorAll("[data-cart-count]").forEach(el=>el.textContent=count);
  }

  function toast(message){
    const el=document.querySelector("#store-toast");
    if(!el) return;
    el.textContent=message;
    el.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer=setTimeout(()=>el.classList.remove("show"),2600);
  }

  function addToCart(id){
    const product=getCatalog()[id];
    if(!product){toast("Não foi possível localizar esse produto.");return;}
    const cart=readCart();
    const found=cart.find(item=>item.id===id);
    if(found){
      found.quantity=(Number(found.quantity)||0)+1;
    } else {
      cart.push({id,quantity:1});
    }
    try {
      saveCart(cart);
      toast(`${product.name} foi adicionado ao carrinho!`);
      if(window.HKX) window.HKX.cartBurst(); // animação do carrinho com faíscas (extras.js)
    } catch(error) {
      toast("Não foi possível salvar o carrinho. Verifique o espaço disponível no navegador.");
    }
  }

  // A loja monta os cards a partir do catálogo; todo produto usa <img src="">.
  const grid=document.querySelector("#store-products");
  if(grid){
    const search=document.querySelector("#store-search");
    const sort=document.querySelector("#store-sort");
    const empty=document.querySelector("#store-empty");
    const categoryButtons=Array.from(document.querySelectorAll("[data-category]"));
    let activeCategory="todos";
    let catalog=getCatalog();

    function renderProducts(){
      catalog=getCatalog();
      const query=(search?.value||"").trim().toLocaleLowerCase("pt-BR");
      let products=Object.values(catalog).filter(product=>{
        const matchesCategory=activeCategory==="todos" || product.category===activeCategory;
        const matchesQuery=`${product.name} ${product.description} ${product.category}`.toLocaleLowerCase("pt-BR").includes(query);
        return matchesCategory && matchesQuery;
      });
      const mode=sort?.value||"featured";
      if(mode==="low") products.sort((a,b)=>a.price-b.price);
      else if(mode==="high") products.sort((a,b)=>b.price-a.price);
      else if(mode==="name") products.sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"));
      else products.sort((a,b)=>Number(Boolean(b.featured))-Number(Boolean(a.featured)) || a.name.localeCompare(b.name,"pt-BR"));

      grid.innerHTML=products.map(product=>`
        <article class="store-product-card" data-product-id="${escapeHTML(product.id)}" data-category="${escapeHTML(product.category)}" data-name="${escapeHTML(product.name)}" data-price="${Number(product.price)||0}">
          <div class="store-product-image">
            ${product.tag?`<span class="product-tag">${escapeHTML(product.tag)}</span>`:""}
            <img src="${escapeHTML(validImage(product.image))}" alt="${escapeHTML(product.name)}" loading="lazy">
          </div>
          <div class="store-product-info">
            <div class="product-rating"><span>★★★★★</span> ${escapeHTML(product.rating||"Novo")}</div>
            <h3>${escapeHTML(product.name)}</h3>
            <p>${escapeHTML(product.description||"Produto especial para fãs de Haikyuu!!")}</p>
            <div class="product-buy-row">
              <strong>${money(product.price)}</strong>
              <button type="button" class="add-cart-button" data-add-cart><i data-lucide="shopping-cart"></i> COMPRAR</button>
            </div>
          </div>
        </article>`).join("");

      if(empty){
        empty.hidden=products.length>0;
        empty.textContent="Nenhum produto encontrado. Tente outra busca ou categoria.";
      }
      grid.querySelectorAll("[data-add-cart]").forEach(button=>{
        button.addEventListener("click",()=>{
          const card=button.closest("[data-product-id]");
          if(card) addToCart(card.dataset.productId);
        });
      });
      try { localStorage.setItem(CATALOG_KEY,JSON.stringify(Object.values(catalog))); } catch(error) {}
      if(window.lucide) window.lucide.createIcons();
    }

    search?.addEventListener("input",renderProducts);
    sort?.addEventListener("change",renderProducts);
    document.querySelector("#store-search-form")?.addEventListener("submit",event=>{event.preventDefault();renderProducts();});
    categoryButtons.forEach(button=>button.addEventListener("click",()=>{
      activeCategory=button.dataset.category;
      categoryButtons.forEach(item=>item.classList.toggle("active",item===button));
      renderProducts();
    }));
    document.querySelector("#store-filter-toggle")?.addEventListener("click",()=>{
      const panel=document.querySelector("#store-filter-panel");
      if(panel) panel.hidden=!panel.hidden;
    });
    document.querySelector("#clear-store-filters")?.addEventListener("click",()=>{
      if(search) search.value="";
      activeCategory="todos";
      categoryButtons.forEach(item=>item.classList.toggle("active",item.dataset.category==="todos"));
      if(sort) sort.value="featured";
      renderProducts();
    });

    // Cadastro e edição de produtos em modal.
    const modal=document.querySelector("#product-modal");
    const form=document.querySelector("#product-form");
    const modalTitle=document.querySelector("#product-modal-title");
    const idInput=document.querySelector("#product-id");
    const nameInput=document.querySelector("#product-name");
    const priceInput=document.querySelector("#product-price");
    const categoryInput=document.querySelector("#product-category");
    const descriptionInput=document.querySelector("#product-description");
    const imageSrcInput=document.querySelector("#product-image-src");
    const imageFileInput=document.querySelector("#product-image-file");
    const preview=document.querySelector("#product-preview-img");
    const previewEmpty=document.querySelector("#product-preview-empty");
    const feedback=document.querySelector("#product-form-feedback");
    const deleteButton=document.querySelector("#delete-product");
    const saveButton=document.querySelector("#save-product");
    let modalMode="add";
    let uploadedImageData="";

    function showPreview(src){
      const image=validImage(src);
      if(src){
        preview.src=image;
        preview.hidden=false;
        previewEmpty.hidden=true;
      }else{
        preview.removeAttribute("src");
        preview.hidden=true;
        previewEmpty.hidden=false;
      }
    }

    function openProductModal(mode,product=null){
      if(!modal) return;
      modalMode=mode;
      uploadedImageData="";
      if(editPickerWrap) editPickerWrap.hidden=mode!=="edit";
      form?.reset();
      idInput.value=product?.id||"";
      nameInput.value=product?.name||"";
      priceInput.value=product?.price??"";
      categoryInput.value=product?.category||"figurinhas";
      descriptionInput.value=product?.description||"";
      imageSrcInput.value=product?.image||"";
      imageFileInput.value="";
      showPreview(product?.image||"");
      feedback.textContent="";
      modalTitle.textContent=mode==="edit"?"EDITAR PRODUTO":"ADICIONAR PRODUTO";
      saveButton.innerHTML=mode==="edit"?'<i data-lucide="save"></i> SALVAR ALTERAÇÕES':'<i data-lucide="check"></i> SALVAR PRODUTO';
      deleteButton.hidden=mode!=="edit";
      if(window.lucide) window.lucide.createIcons();
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden","false");
      document.body.classList.add("store-modal-open");
      nameInput.focus();
    }
    function closeProductModal(){
      modal?.classList.remove("is-open");
      modal?.setAttribute("aria-hidden","true");
      document.body.classList.remove("store-modal-open");
      if(editPickerWrap) editPickerWrap.hidden=true;
    }

    document.querySelector("#open-add-product")?.addEventListener("click",()=>openProductModal("add"));
    const editPickerWrap=document.querySelector("#edit-product-picker-wrap");
    const editPicker=document.querySelector("#edit-product-picker");
    function loadProductForEditing(id){
      const product=getCatalog()[id];
      if(!product) return;
      idInput.value=product.id;
      nameInput.value=product.name;
      priceInput.value=product.price;
      categoryInput.value=product.category;
      descriptionInput.value=product.description;
      imageSrcInput.value=product.image||"";
      uploadedImageData="";
      imageFileInput.value="";
      showPreview(product.image||"");
      feedback.textContent="";
    }
    document.querySelector("#open-edit-product")?.addEventListener("click",()=>{
      const products=Object.values(getCatalog()).sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"));
      if(!products.length){toast("Não há produtos para editar.");return;}
      openProductModal("edit",products[0]);
      editPickerWrap.hidden=false;
      editPicker.innerHTML=products.map(product=>`<option value="${escapeHTML(product.id)}">${escapeHTML(product.name)}</option>`).join("");
      editPicker.value=products[0].id;
      loadProductForEditing(products[0].id);
    });
    editPicker?.addEventListener("change",()=>loadProductForEditing(editPicker.value));
    modal?.querySelectorAll("[data-close-product-modal]").forEach(button=>button.addEventListener("click",closeProductModal));
    document.addEventListener("keydown",event=>{if(event.key==="Escape"&&modal?.classList.contains("is-open"))closeProductModal();});

    imageSrcInput?.addEventListener("input",()=>{uploadedImageData="";showPreview(imageSrcInput.value.trim());});
    imageFileInput?.addEventListener("change",()=>{
      const file=imageFileInput.files?.[0];
      if(!file){uploadedImageData="";return;}
      if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)){
        imageFileInput.value="";feedback.textContent="Escolha uma imagem PNG, JPG, WEBP ou GIF.";return;
      }
      if(file.size>3*1024*1024){
        imageFileInput.value="";feedback.textContent="A imagem deve ter até 3 MB para não sobrecarregar o armazenamento do navegador.";return;
      }
      const reader=new FileReader();
      reader.onload=()=>{
        uploadedImageData=String(reader.result||"");
        imageSrcInput.value="";
        showPreview(uploadedImageData);
        feedback.textContent="Imagem carregada. Ela ficará salva neste navegador.";
      };
      reader.onerror=()=>{feedback.textContent="Não foi possível ler essa imagem.";};
      reader.readAsDataURL(file);
    });

    form?.addEventListener("submit",event=>{
      event.preventDefault();
      const name=nameInput.value.trim();
      const price=Number(priceInput.value);
      const description=descriptionInput.value.trim();
      const category=categoryInput.value;
      const image=(uploadedImageData||imageSrcInput.value.trim()).trim();
      if(!name||!description||!Number.isFinite(price)||price<=0){
        feedback.textContent="Preencha nome, descrição e um preço válido.";return;
      }
      if(!image){
        feedback.textContent="Adicione uma imagem ou informe o caminho dela (src).";return;
      }
      const overrides=readOverrides();
      const custom=readCustom();
      const isEdit=modalMode==="edit";
      const id=isEdit?idInput.value:`product-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
      const product={id,name,price,image,category,description,rating:isEdit?(getCatalog()[id]?.rating||"Novo"):"Novo",featured:false};
      try{
        if(isEdit){
          const isCustom=custom.some(item=>item.id===id);
          if(isCustom){
            const index=custom.findIndex(item=>item.id===id);
            custom[index]=product;
            localStorage.setItem(CUSTOM_KEY,JSON.stringify(custom));
          }else{
            overrides[id]=product;
            localStorage.setItem(OVERRIDES_KEY,JSON.stringify(overrides));
          }
        }else{
          custom.push(product);
          localStorage.setItem(CUSTOM_KEY,JSON.stringify(custom));
        }
        closeProductModal();
        renderProducts();
        toast(isEdit?"Produto atualizado com sucesso!":"Produto adicionado à loja!");
      }catch(error){
        feedback.textContent="Não foi possível salvar. A imagem pode ser grande demais para o armazenamento local.";
      }
    });

    deleteButton?.addEventListener("click",()=>{
      const id=idInput.value;
      if(!id||!window.confirm("Tem certeza de que deseja excluir este produto da loja?")) return;
      const custom=readCustom().filter(item=>item.id!==id);
      const overrides=readOverrides();
      const deleted=safeParse(DELETED_KEY,[]);
      if(!custom.some(item=>item.id===id)) {
        if(!deleted.includes(id)) deleted.push(id);
      }
      delete overrides[id];
      try{
        localStorage.setItem(CUSTOM_KEY,JSON.stringify(custom));
        localStorage.setItem(OVERRIDES_KEY,JSON.stringify(overrides));
        localStorage.setItem(DELETED_KEY,JSON.stringify(deleted));
        saveCart(readCart().filter(item=>item.id!==id));
        closeProductModal();
        renderProducts();
        toast("Produto excluído da loja.");
      }catch(error){feedback.textContent="Não foi possível excluir o produto.";}
    });

    renderProducts();
  }

  // Carrinho: busca os dados atuais do catálogo, inclusive a imagem atualizada.
  const cartContainer=document.querySelector("#cart-items");
  if(cartContainer){
    const empty=document.querySelector("#cart-empty");
    const subtotalEl=document.querySelector("#cart-subtotal");
    const totalEl=document.querySelector("#cart-total");
    const checkout=document.querySelector("#cart-checkout");

    function renderCart(){
      const cart=readCart();
      const catalog=getCatalog();
      cartContainer.innerHTML="";
      let subtotal=0;
      let visibleCount=0;
      cart.forEach(item=>{
        const product=catalog[item.id]||item.snapshot;
        if(!product) return;
        const quantity=Math.max(1,Number(item.quantity)||1);
        const price=Number(product.price)||0;
        subtotal+=price*quantity;
        visibleCount++;
        const row=document.createElement("article");
        row.className="cart-item";
        const image=document.createElement("img");
        image.src=validImage(product.image);
        image.alt=product.name||"Imagem do produto";
        image.loading="lazy";
        const details=document.createElement("div");
        const title=document.createElement("h3");title.textContent=product.name||"Produto";
        const description=document.createElement("p");description.textContent=product.description||"Produto da loja Haikyuu Stickers";
        const unitPrice=document.createElement("strong");unitPrice.className="cart-item-price";unitPrice.textContent=money(price);
        const actions=document.createElement("div");actions.className="cart-item-actions";
        const minus=document.createElement("button");minus.type="button";minus.dataset.quantity="-1";minus.textContent="−";minus.setAttribute("aria-label","Diminuir quantidade");
        const count=document.createElement("strong");count.textContent=quantity;
        const plus=document.createElement("button");plus.type="button";plus.dataset.quantity="1";plus.textContent="+";
        plus.setAttribute("aria-label","Aumentar quantidade");
        const remove=document.createElement("button");remove.type="button";remove.className="remove-cart-item";remove.textContent="Remover";
        actions.append(minus,count,plus,remove);
        details.append(title,description,unitPrice,actions);
        const lineTotal=document.createElement("strong");lineTotal.className="cart-line-total";lineTotal.textContent=money(price*quantity);
        row.append(image,details,lineTotal);
        row.querySelectorAll("[data-quantity]").forEach(button=>button.addEventListener("click",()=>{
          const next=readCart();
          const target=next.find(entry=>entry.id===item.id);
          if(target){
            target.quantity=(Number(target.quantity)||1)+Number(button.dataset.quantity);
            if(target.quantity<=0) next.splice(next.indexOf(target),1);
          }
          saveCart(next);renderCart();
        }));
        remove.addEventListener("click",()=>{saveCart(readCart().filter(entry=>entry.id!==item.id));renderCart();});
        cartContainer.appendChild(row);
      });
      if(empty) empty.hidden=visibleCount>0;
      cartContainer.hidden=visibleCount===0;
      if(subtotalEl) subtotalEl.textContent=money(subtotal);
      if(totalEl) totalEl.textContent=money(subtotal);
      if(checkout) checkout.disabled=visibleCount===0;
      updateCartCount();
      if(window.lucide) window.lucide.createIcons();
    }
    document.querySelector("#cart-clear")?.addEventListener("click",()=>{saveCart([]);renderCart();});
    checkout?.addEventListener("click",()=>toast("Finalização de pedidos ainda não está conectada a um sistema de pagamento."));
    renderCart();
  }
  updateCartCount();
})();
