// Edição do perfil: dados e imagem são compartilhados com PerfilUsuario.html.
document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'haikyuu-stickers-profile';
  const defaults = { name: 'Isabela', email: '', birth: '', bio: '', avatar: '', language: 'pt-BR', notifications: true };
  let profile = { ...defaults };
  try { profile = { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }; } catch (_) {}

  const form = document.querySelector('#edit-profile-form');
  const name = document.querySelector('#edit-name');
  const email = document.querySelector('#edit-email');
  const birth = document.querySelector('#edit-birth');
  const bio = document.querySelector('#edit-bio');
  const language = document.querySelector('#edit-language');
  const notifications = document.querySelector('#edit-notifications');
  const avatarPreview = document.querySelector('#edit-avatar-preview');
  const photoInput = document.querySelector('#edit-photo-input');
  let selectedAvatar = profile.avatar || '';

  function syncAvatar() {
    const src = selectedAvatar || 'iconperfilLEVI.jpe';
    avatarPreview.src = src;
    document.querySelectorAll('.js-profile-avatar').forEach(img => { img.src = src; });
  }
  function updateCounters() {
    document.querySelector('#name-counter').textContent = `${name.value.length}/20`;
    document.querySelector('#bio-counter').textContent = `${bio.value.length}/150`;
  }
  function applyTheme(theme, persist = false) {
    document.body.classList.toggle('dark-theme', theme === 'dark');
    document.querySelector('#choose-light').classList.toggle('active', theme !== 'dark');
    document.querySelector('#choose-dark').classList.toggle('active', theme === 'dark');
    const toggle = document.querySelector('#theme-toggle');
    if (toggle) toggle.setAttribute('aria-label', theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro');
    if (persist) { try { localStorage.setItem('kageyama-theme', theme); } catch (_) {} }
    if (window.lucide) window.lucide.createIcons();
  }

  name.value = profile.name || 'Isabela';
  email.value = profile.email || '';
  birth.value = profile.birth || '';
  bio.value = profile.bio || '';
  language.value = profile.language || 'pt-BR';
  notifications.checked = profile.notifications !== false;
  syncAvatar();
  updateCounters();
  applyTheme(localStorage.getItem('kageyama-theme') || 'light', false);

  name.addEventListener('input', updateCounters);
  bio.addEventListener('input', updateCounters);
  document.querySelector('#edit-photo-trigger').addEventListener('click', () => photoInput.click());
  document.querySelector('#change-photo-button').addEventListener('click', () => photoInput.click());
  photoInput.addEventListener('change', async () => {
    const file = photoInput.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    try {
      selectedAvatar = await resizeImage(file);
      syncAvatar();
    } catch (_) {
      alert('Não foi possível carregar essa imagem. Tente outro arquivo.');
    } finally { photoInput.value = ''; }
  });

  function resizeImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const image = new Image();
        image.onerror = reject;
        image.onload = () => {
          const canvas = document.createElement('canvas');
          const scale = Math.min(1, 600 / Math.max(image.width, image.height));
          canvas.width = Math.round(image.width * scale);
          canvas.height = Math.round(image.height * scale);
          canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', .86));
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  document.querySelector('#choose-light').addEventListener('click', () => applyTheme('light'));
  document.querySelector('#choose-dark').addEventListener('click', () => applyTheme('dark'));
  document.querySelector('#theme-toggle').addEventListener('click', () => {
    const dark = document.body.classList.contains('dark-theme');
    document.querySelector('#choose-light').classList.toggle('active', !dark);
    document.querySelector('#choose-dark').classList.toggle('active', dark);
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    profile = {
      name: name.value.trim(),
      email: email.value.trim(),
      birth: birth.value,
      bio: bio.value.trim(),
      avatar: selectedAvatar,
      language: language.value,
      notifications: notifications.checked,
      theme: document.body.classList.contains('dark-theme') ? 'dark' : 'light'
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      localStorage.setItem('kageyama-theme', profile.theme);
      window.location.href = 'PerfilUsuario.html?salvo=1';
    } catch (_) {
      alert('Não foi possível salvar os dados. Tente uma imagem menor.');
    }
  });
});
