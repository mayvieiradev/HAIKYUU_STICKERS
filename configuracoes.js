document.addEventListener('DOMContentLoaded', () => {






  const PREFS_KEY = 'haikyuu-stickers-preferences';
  const translations = {
    'pt-BR': {title:'CONFIGURAÇÕES',subtitle:'Personalize sua experiência em Haikyuu Stickers',display:'Preferências de Exibição',theme:'Tema do Site',themeHint:'Escolha a aparência da plataforma',language:'Idioma',languageHint:'Selecione o idioma da plataforma',notifications:'Notificação',notificationTitle:'Notificações',notificationHint:'Receba avisos e atualizações',account:'Conta e Privacidade',editProfile:'Alterar perfil',editProfileHint:'Altere seu perfil e suas informações',changePassword:'Alterar senha',changePasswordHint:'Altere sua senha de acesso',export:'Exportar',exportTitle:'Exportar coleção',exportHint:'Baixe uma lista dos seus photcards em PDF',delete:'Excluir Conta',deleteTitle:'Excluir conta',deleteHint:'Remova permanentemente os dados locais da sua conta',save:'Salvar Alterações'},
    'en': {title:'SETTINGS',subtitle:'Customize your Haikyuu Stickers experience',display:'Display Preferences',theme:'Site Theme',themeHint:'Choose the platform appearance',language:'Language',languageHint:'Select the platform language',notifications:'Notifications',notificationTitle:'Notifications',notificationHint:'Receive news and updates',account:'Account and Privacy',editProfile:'Edit profile',editProfileHint:'Edit your profile and information',changePassword:'Change password',changePasswordHint:'Change your access password',export:'Export',exportTitle:'Export collection',exportHint:'Download a list of your photocards as PDF',delete:'Delete Account',deleteTitle:'Delete account',deleteHint:'Permanently remove your local account data',save:'Save Changes'},
    'es': {title:'CONFIGURACIÓN',subtitle:'Personaliza tu experiencia en Haikyuu Stickers',display:'Preferencias de visualización',theme:'Tema del sitio',themeHint:'Elige la apariencia de la plataforma',language:'Idioma',languageHint:'Selecciona el idioma de la plataforma',notifications:'Notificaciones',notificationTitle:'Notificaciones',notificationHint:'Recibe avisos y actualizaciones',account:'Cuenta y privacidad',editProfile:'Editar perfil',editProfileHint:'Edita tu perfil y tu información',changePassword:'Cambiar contraseña',changePasswordHint:'Cambia tu contraseña de acceso',export:'Exportar',exportTitle:'Exportar colección',exportHint:'Descarga una lista de tus photocards en PDF',delete:'Eliminar cuenta',deleteTitle:'Eliminar cuenta',deleteHint:'Elimina permanentemente los datos locales de tu cuenta',save:'Guardar cambios'}
  };
  function applyLanguage(code) {
    const words = translations[code] || translations['pt-BR'];
    document.querySelectorAll('[data-i18n]').forEach(node => {
      const key = node.dataset.i18n;
      if (words[key]) node.textContent = words[key];
    });
    document.documentElement.lang = code;
    if (window.applySiteLanguage) window.applySiteLanguage(code);
  }

  const PROFILE_KEY = 'haikyuu-stickers-profile';
  const $ = (selector) => document.querySelector(selector);
  const form = $('#settings-form');
  const feedback = $('#settings-feedback');
  const themeButtons = [...document.querySelectorAll('[data-theme]')];
  const language = $('#settings-language');
  const notifications = $('#settings-notifications');
  const fontScaleDefault = 1;
  let draft = { theme: 'light', language: 'pt-BR', notifications: true, fontScale: 1, highContrast: false };
  let saved = { ...draft };
  try {
    saved = { ...saved, ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') };
  } catch (_) {}
  draft = { ...saved };
  draft.fontScale = Number(localStorage.getItem('kageyama-text-scale')) || draft.fontScale || 1;
  // Alto contraste: usa a mesma preferência do botão do cabeçalho (chave "kageyama-high-contrast"), valendo em todas as páginas.
  if (localStorage.getItem('kageyama-high-contrast') === 'true') { saved.highContrast = true; draft.highContrast = true; }

  function applyTheme(theme) {
    document.body.classList.toggle('dark-theme', theme === 'dark');
    document.documentElement.dataset.theme = theme;
  }
  function applyAccessibility() {
    document.documentElement.style.setProperty('--text-scale', String(draft.fontScale));
    document.body.style.zoom = String(draft.fontScale);
    document.body.classList.toggle('high-contrast', Boolean(draft.highContrast));
    $('#high-contrast').checked = Boolean(draft.highContrast);
  }
  
function setThemeDraft(theme) {
    draft.theme = theme;

    // Atualiza o botão selecionado
    themeButtons.forEach(button => {
        const active = button.dataset.theme === theme;

        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
    });

    // PRÉ-VISUALIZAÇÃO IMEDIATA
    document.body.classList.toggle(
        'dark-theme',
        theme === 'dark'
    );

    document.documentElement.dataset.theme = theme;
}

  function updateLastSaved() {
    const timestamp = saved.updatedAt;
    $('#last-updated').textContent = timestamp
      ? new Date(timestamp).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
      : 'Ainda não salva';
  }
  function loadControls() {
    setThemeDraft(draft.theme || 'light');
    language.value = draft.language || 'pt-BR';
    notifications.checked = draft.notifications !== false;
    applyAccessibility();
    updateLastSaved();
  }
  themeButtons.forEach(button => button.addEventListener('click', () => setThemeDraft(button.dataset.theme)));
  language.addEventListener('change', () => { draft.language = language.value; });
  notifications.addEventListener('change', () => { draft.notifications = notifications.checked; });
  $('#font-smaller').addEventListener('click', () => {
    draft.fontScale = Math.max(.85, Math.round(((draft.fontScale || 1) - .05) * 100) / 100);
    applyAccessibility();
  });
  $('#font-larger').addEventListener('click', () => {
    draft.fontScale = Math.min(1.3, Math.round(((draft.fontScale || 1) + .05) * 100) / 100);
    applyAccessibility();
  });
  $('#high-contrast').addEventListener('change', event => {
    draft.highContrast = event.target.checked;
    applyAccessibility();
  });

  // A seleção é um rascunho; só o botão Salvar grava e aplica as preferências.
  form.addEventListener('submit', async event => {
    event.preventDefault();
    draft.language = language.value;
    draft.notifications = notifications.checked;
    const updatedAt = new Date().toISOString();
    const next = { ...draft, updatedAt };
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      localStorage.setItem('kageyama-theme', next.theme);
      localStorage.setItem('kageyama-text-scale', String(next.fontScale));
      localStorage.setItem('kageyama-high-contrast', String(Boolean(next.highContrast)));
      document.documentElement.lang = next.language;
      applyTheme(next.theme);
      applyLanguage(next.language);
      saved = { ...next };
      draft = { ...next };
      updateLastSaved();
      feedback.textContent = next.language === 'en' ? 'Preferences saved successfully.' : next.language === 'es' ? 'Preferencias guardadas correctamente.' : 'Preferências salvas com sucesso.';
      if (next.notifications && 'Notification' in window && Notification.permission === 'default') {
        try {
          const permission = await Notification.requestPermission();
          $('#notification-status').textContent = permission === 'granted'
            ? 'Notificações do navegador autorizadas.'
            : 'Preferência salva; o navegador não autorizou notificações.';
        } catch (_) {
          $('#notification-status').textContent = 'Preferência salva. A permissão do navegador não está disponível.';
        }
      } else {
        $('#notification-status').textContent = next.notifications
          ? 'Notificações ativadas nas preferências.'
          : 'Notificações desativadas nas preferências.';
      }
    } catch (_) {
      feedback.textContent = 'Não foi possível salvar. Verifique o armazenamento do navegador.';
    }
  });

  // Modais com foco inicial, Escape e retorno do foco ao controle que abriu.
  let returnFocus = null;
  function openModal(modal, focusSelector) {
    returnFocus = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    modal.querySelector(focusSelector)?.focus();
  }
  function closeModal(modal) {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.password-backdrop.is-open,.confirm-backdrop.is-open')) {
      document.body.classList.remove('modal-open');
    }
    returnFocus?.focus?.();
  }
  const passwordModal = $('#password-modal');
  $('#open-password').addEventListener('click', () => openModal(passwordModal, '#close-password'));
  $('#close-password').addEventListener('click', () => closeModal(passwordModal));
  passwordModal.addEventListener('click', event => {
    if (event.target === passwordModal) closeModal(passwordModal);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (passwordModal.classList.contains('is-open')) closeModal(passwordModal);
      if ($('#delete-modal').classList.contains('is-open')) closeModal($('#delete-modal'));
    }
    const activeModal = document.querySelector('.password-backdrop.is-open,.confirm-backdrop.is-open');
    if (event.key === 'Tab' && activeModal) {
      const focusable = [...activeModal.querySelectorAll('button,input,[href],select,textarea')].filter(el => !el.disabled);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  $('#password-form').addEventListener('submit', event => {
    event.preventDefault();
    const current = $('#current-password').value;
    const next = $('#new-password').value;
    const confirm = $('#confirm-password').value;
    const message = $('#password-feedback');
    if (!current) { message.textContent = 'Informe sua senha atual.'; return; }
    if (next.length < 8) { message.textContent = 'A nova senha precisa ter pelo menos 8 caracteres.'; return; }
    if (next === current) { message.textContent = 'Escolha uma senha diferente da atual.'; return; }
    if (next !== confirm) { message.textContent = 'As novas senhas não coincidem.'; return; }
    // Sem backend/autenticação, não armazenamos senhas no navegador nem simulamos uma troca real.
    message.textContent = 'Dados validados. Para concluir a troca de senha, conecte este formulário ao serviço de autenticação.';
  });

  $('#open-edit-profile').addEventListener('click', () => { window.location.href = 'EditarPerfil.html'; });
  $('#export-collection').addEventListener('click', () => {
    let profile = {};
    try { profile = JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}'); } catch (_) {}
    const username = String(profile.name || 'Colecionador(a)').replace(/[<>&"]/g, '');
    const cards = [...document.querySelectorAll('.owned-card')].map(card => card.textContent.trim()).filter(Boolean);
    const items = cards.length ? cards : ['Kageyama Tobio'];
    const printWindow = window.open('', '_blank', 'width=800,height=650');
    if (!printWindow) { feedback.textContent = 'Permita pop-ups para gerar a versão imprimível da coleção.'; return; }
    printWindow.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Minha coleção - Haikyuu Stickers</title><style>body{font:16px Arial;padding:36px;color:#222}h1{color:#ed7600}li{padding:10px;border-bottom:1px solid #ddd}small{color:#777}</style></head><body><h1>Haikyuu Stickers — Minha coleção</h1><p> Colecionador(a): ${username}</p><ol>${items.map(item => `<li>${String(item).replace(/[<>&"]/g, '')}</li>`).join('')}</ol><small>Gerado em ${new Date().toLocaleString('pt-BR')}</small><script>window.onload=()=>window.print()<\/script></body></html>`);
    printWindow.document.close();
  });

  const deleteModal = $('#delete-modal');
  $('#delete-account').addEventListener('click', () => openModal(deleteModal, '#cancel-delete'));
  $('#cancel-delete').addEventListener('click', () => closeModal(deleteModal));
  $('#confirm-delete').addEventListener('click', () => {
    const keys = Object.keys(localStorage).filter(key =>
      /profile|preference|kageyama|haikyuu-stickers-(cart|products|product|custom|deleted|collection|favorite)/i.test(key)
    );
    keys.forEach(key => localStorage.removeItem(key));
    closeModal(deleteModal);
    feedback.textContent = 'Dados locais removidos. Voltando ao perfil inicial…';
    setTimeout(() => { window.location.href = 'PerfilUsuario.html'; }, 700);
  });

  // Respeita preferências salvas em visitas posteriores.
  applyTheme(saved.theme || localStorage.getItem('kageyama-theme') || 'light');
  loadControls();
  applyLanguage(saved.language || 'pt-BR');
  if (window.lucide) window.lucide.createIcons();

  $('#cancel-settings').addEventListener('click', () => {
    // Recupera as preferências salvas
    draft = { ...saved };

    // Restaura os controles
    loadControls();

    // Restaura o tema original
    applyTheme(saved.theme || 'light');

    // Restaura o idioma
    applyLanguage(saved.language || 'pt-BR');

    // Limpa mensagens anteriores
    feedback.textContent = 'Alterações descartadas.';
});

});
