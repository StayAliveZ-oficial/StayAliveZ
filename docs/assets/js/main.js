/* ==========================================================================
   STAY ALIVEZ — INTERATIVIDADE, PARTÍCULAS DE BRASA & LIGHTBOX
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Menu Mobile
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Sistema sutil de brasas subindo no Hero (combinando com a fogueira oficial)
  const canvas = document.getElementById('emberCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const embers = [];
    const EMBER_COUNT = 34;

    const palette = ['#e24329', '#b81414', '#ff643d', '#8c0d0d'];

    function createEmber(initial) {
      return {
        x: width * 0.5 + (Math.random() - 0.5) * Math.min(width * 0.65, 520),
        y: initial ? Math.random() * height : height * 0.55 + Math.random() * (height * 0.45),
        size: 1.2 + Math.random() * 2.4,
        speedY: 0.35 + Math.random() * 0.85,
        driftX: (Math.random() - 0.5) * 0.45,
        alpha: 0.25 + Math.random() * 0.65,
        color: palette[Math.floor(Math.random() * palette.length)]
      };
    }

    for (let i = 0; i < EMBER_COUNT; i++) {
      embers.push(createEmber(true));
    }

    function resizeCanvas() {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    }

    window.addEventListener('resize', resizeCanvas);

    function animateEmbers() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.y -= e.speedY;
        e.x += e.driftX + Math.sin(e.y * 0.025) * 0.22;
        e.alpha -= 0.0014;

        if (e.y < 0 || e.alpha <= 0.02) {
          embers[i] = createEmber(false);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = e.alpha;
        ctx.fillStyle = e.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#e24329';
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      requestAnimationFrame(animateEmbers);
    }

    animateEmbers();
  }

  // 3. Modal de Notas do Devlog
  const devlogModal = document.getElementById('devlogModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalDate = document.getElementById('modalDate');
  const modalBody = document.getElementById('modalBody');
  const modalClose = document.getElementById('modalClose');

  document.querySelectorAll('.devlog-link').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalTitle.textContent = btn.dataset.modalTitle || '';
      modalDate.textContent = btn.dataset.modalDate || '';
      modalBody.textContent = btn.dataset.modalBody || '';
      devlogModal.classList.add('active');
      devlogModal.setAttribute('aria-hidden', 'false');
    });
  });

  function closeDevlogModal() {
    if (!devlogModal) return;
    devlogModal.classList.remove('active');
    devlogModal.setAttribute('aria-hidden', 'true');
  }

  if (modalClose) modalClose.addEventListener('click', closeDevlogModal);
  if (devlogModal) {
    devlogModal.addEventListener('click', (e) => {
      if (e.target === devlogModal) closeDevlogModal();
    });
  }

  // 4. Lightbox automático para capturas reais adicionadas pelo desenvolvedor
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let activeShots = [];
  let currentShotIdx = 0;

  function refreshAvailableShots() {
    activeShots = Array.from(document.querySelectorAll('.screenshot-frame.has-image')).map((frame) => {
      const img = frame.querySelector('.shot-img');
      return {
        src: img ? img.getAttribute('src') : '',
        caption: frame.dataset.caption || frame.dataset.slotLabel || 'Captura de tela — Stay AliveZ'
      };
    });
  }

  function openLightbox(idx) {
    refreshAvailableShots();
    if (!activeShots.length) return;
    currentShotIdx = (idx + activeShots.length) % activeShots.length;
    lightboxImg.src = activeShots[currentShotIdx].src;
    lightboxCaption.textContent = activeShots[currentShotIdx].caption;
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('.screenshot-frame').forEach((frame) => {
    frame.addEventListener('click', () => {
      if (!frame.classList.contains('has-image')) return;
      refreshAvailableShots();
      const imgSrc = frame.querySelector('.shot-img').getAttribute('src');
      const foundIdx = activeShots.findIndex((s) => s.src === imgSrc);
      openLightbox(foundIdx >= 0 ? foundIdx : 0);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => openLightbox(currentShotIdx - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => openLightbox(currentShotIdx + 1));
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDevlogModal();
      closeLightbox();
    }
    if (lightbox && lightbox.classList.contains('active')) {
      if (e.key === 'ArrowLeft') openLightbox(currentShotIdx - 1);
      if (e.key === 'ArrowRight') openLightbox(currentShotIdx + 1);
    }
  });

  // 5. Última versão publicada no GitHub: o botão baixa direto o instalador e a versão
  //    aparece certa em todo o site (sem precisar mexer no HTML a cada versão)
  const REPO = 'StayAliveZ-oficial/StayAliveZ';
  const downloadBtn = document.getElementById('downloadBtn');
  fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
    .then((r) => (r.ok ? r.json() : null))
    .then((rel) => {
      if (!rel) return;
      const v = String(rel.tag_name || '').replace(/^v?/i, 'v');
      if (v.length > 1) document.querySelectorAll('.js-version').forEach((el) => { el.textContent = v; });
      const exe = (rel.assets || []).find((a) => /^StayAliveZ-Setup-.*\.exe$/i.test(a.name));
      if (exe && downloadBtn) {
        downloadBtn.href = exe.browser_download_url;
        const mb = Math.round(exe.size / 1048576);
        document.querySelectorAll('.js-size').forEach((el) => { el.textContent = ` • ${mb} MB`; });
      }
    })
    .catch(() => { /* sem internet ou limite da API: o botão continua levando à página da versão */ });

  // 6. Feedback por e-mail (o endereço fica só aqui; vazio = botão escondido)
  const CONTATO_EMAIL = 'stayalivez.oficial@gmail.com';
  const feedbackEmail = document.getElementById('feedbackEmail');
  if (feedbackEmail && CONTATO_EMAIL) {
    const versao = (document.querySelector('.js-version') || {}).textContent || '';
    const assunto = encodeURIComponent(`[Stay AliveZ ${versao}] Feedback`);
    const corpo = encodeURIComponent('Versão do jogo (canto do menu): \nO que eu estava fazendo: \nO que aconteceu: \nO que eu esperava: \n\n(Se puder, anexe um print da tela.)');
    feedbackEmail.href = `mailto:${CONTATO_EMAIL}?subject=${assunto}&body=${corpo}`;
    feedbackEmail.hidden = false;
  }
});
