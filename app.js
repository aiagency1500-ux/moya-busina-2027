(() => {
  'use strict';

  const DATA = window.BUSINA_DATA;
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function photoSrc(id) {
    if (window.EMBEDDED_PHOTOS && window.EMBEDDED_PHOTOS[String(id)]) {
      return window.EMBEDDED_PHOTOS[String(id)].dataUri;
    }
    return `./assets/photos/p${String(id).padStart(3, '0')}.webp`;
  }

  // =========================================================================
  // Persistent Favorites (localStorage)
  // =========================================================================
  const LIKES_KEY = 'busina_2026_likes_v1';
  let likedIds = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(LIKES_KEY) || '[]');
    if (Array.isArray(saved)) likedIds = new Set(saved);
  } catch (_) {}

  function saveLikes() {
    try {
      localStorage.setItem(LIKES_KEY, JSON.stringify([...likedIds]));
    } catch (_) {}
    updateLikesUI();
  }

  function toggleLike(id, originEl) {
    if (likedIds.has(id)) {
      likedIds.delete(id);
    } else {
      likedIds.add(id);
      if (originEl) {
        const rect = originEl.getBoundingClientRect();
        spawnFloatingHearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 4);
      }
    }
    saveLikes();
  }

  function updateLikesUI() {
    document.querySelectorAll('[data-like-btn]').forEach((btn) => {
      const id = Number(btn.dataset.likeBtn);
      const isLiked = likedIds.has(id);
      btn.classList.toggle('is-liked', isLiked);
      btn.setAttribute('aria-pressed', String(isLiked));
      btn.textContent = isLiked ? '♥' : '♡';
    });
    const likedCountBadge = document.getElementById('likedCountBadge');
    if (likedCountBadge) likedCountBadge.textContent = String(likedIds.size);
    const finaleLikes = document.getElementById('finaleLikesCount');
    if (finaleLikes) {
      finaleLikes.textContent = likedIds.size > 0
        ? `Ти вже відмітила сердечком ${likedIds.size} улюблених спогадів ♥`
        : 'Натискай ♡ на будь-якому фото, щоб зібрати свою колекцію улюблених митей';
    }
  }

  // =========================================================================
  // Floating Festive Hearts & Sparks Micro-Interaction
  // =========================================================================
  function spawnFloatingHearts(x, y, count = 3) {
    if (reducedMotion()) return;
    const symbols = ['❄', '✨', '♥', '🎀', '🎄'];
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'floating-heart';
      el.textContent = symbols[i % symbols.length];
      el.style.left = `${x + (Math.random() - 0.5) * 48}px`;
      el.style.top = `${y + (Math.random() - 0.5) * 20}px`;
      el.style.color = i % 2 === 0 ? 'var(--gold)' : 'var(--crimson)';
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1200);
    }
  }

  // =========================================================================
  // Gentle New Year Snowfall Canvas (WCAG Pause Control + reduced-motion safe)
  // =========================================================================
  const snowCanvas = document.getElementById('snowCanvas');
  const snowCtx = snowCanvas?.getContext('2d');
  const snowToggleBtn = document.getElementById('snowToggleBtn');
  let snowActive = !reducedMotion();
  let snowRaf = null;
  let flakes = [];

  function initSnowflakes() {
    if (!snowCanvas) return;
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
    const isMobile = window.innerWidth < 640;
    const count = isMobile ? 26 : Math.min(68, Math.max(32, Math.floor(window.innerWidth / 22)));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * snowCanvas.width,
      y: Math.random() * snowCanvas.height,
      r: 1.2 + Math.random() * 2.6,
      vy: 0.45 + Math.random() * 0.9,
      vx: (Math.random() - 0.5) * 0.4,
      drift: Math.random() * Math.PI * 2,
      alpha: 0.28 + Math.random() * 0.5
    }));
  }

  function renderSnow() {
    if (!snowCanvas || !snowCtx || !snowActive) {
      if (snowCtx && snowCanvas) snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
      snowRaf = null;
      return;
    }
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const flakeColor = isLight ? '184, 130, 46' : '255, 248, 236';

    for (const f of flakes) {
      f.drift += 0.014;
      f.x += f.vx + Math.sin(f.drift) * 0.35;
      f.y += f.vy;
      if (f.y > snowCanvas.height + 6) {
        f.y = -6;
        f.x = Math.random() * snowCanvas.width;
      }
      if (f.x > snowCanvas.width + 6) f.x = -6;
      if (f.x < -6) f.x = snowCanvas.width + 6;

      snowCtx.fillStyle = `rgba(${flakeColor}, ${f.alpha})`;
      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fill();
    }
    snowRaf = requestAnimationFrame(renderSnow);
  }

  function syncSnowUI() {
    if (snowToggleBtn) {
      snowToggleBtn.innerHTML = snowActive
        ? '❄<span class="btn-text-full"> Сніг: вкл</span>'
        : '❄<span class="btn-text-full"> Сніг: пауза</span>';
      snowToggleBtn.style.opacity = snowActive ? '1' : '0.62';
    }
    if (snowActive && !snowRaf) {
      initSnowflakes();
      snowRaf = requestAnimationFrame(renderSnow);
    } else if (!snowActive && snowRaf) {
      cancelAnimationFrame(snowRaf);
      snowRaf = null;
      if (snowCtx && snowCanvas) snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    }
  }

  if (snowCanvas) {
    window.addEventListener('resize', () => {
      if (snowActive) initSnowflakes();
    }, { passive: true });
    snowToggleBtn?.addEventListener('click', () => {
      snowActive = !snowActive;
      syncSnowUI();
    });
    syncSnowUI();
  }

  // =========================================================================
  // Live New Year 2027 Countdown (Kyiv Time UTC+2)
  // =========================================================================
  const nyCountdownClock = document.getElementById('nyCountdownClock');
  function updateNyCountdown() {
    if (!nyCountdownClock) return;
    // Target: 2027-01-01 00:00:00+02:00 (Ukraine New Year Midnight)
    const targetMs = Date.parse('2027-01-01T00:00:00+02:00');
    const diff = targetMs - Date.now();
    if (diff <= 0) {
      nyCountdownClock.textContent = '🥂 З Новим 2027 роком, моя Бусіно!';
      return;
    }
    const totalSec = Math.floor(diff / 1000);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n) => String(n).padStart(2, '0');
    nyCountdownClock.textContent = `${pad(hrs)} год : ${pad(mins)} хв : ${pad(secs)} сек до 2027 ✨`;
  }
  updateNyCountdown();
  setInterval(updateNyCountdown, 1000);

  // =========================================================================
  // Theme Switcher («Новорічна Ніч» / «Сніжний Ранок»)
  // =========================================================================
  const themeBtn = document.getElementById('themeToggle');
  const THEME_KEY = 'busina_2027_ny_theme';

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeBtn) {
      themeBtn.innerHTML = theme === 'light'
        ? '🌲<span class="btn-text-full"> Новорічна ніч</span>'
        : '☀<span class="btn-text-full"> Сніжний ранок</span>';
      themeBtn.setAttribute('aria-label', theme === 'light' ? 'Перемкнути на темну новорічну тему' : 'Перемкнути на світлу сніжну тему');
    }
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
  }

  const savedTheme = (() => {
    try { return localStorage.getItem(THEME_KEY); } catch (_) { return null; }
  })();
  applyTheme(savedTheme || 'dark');

  themeBtn?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  // =========================================================================
  // Scroll Progress & Reveal Fallbacks (Modern Web Guidance)
  // =========================================================================
  if (!CSS.supports('animation-timeline', 'scroll()')) {
    const progressEl = document.getElementById('scrollProgress');
    if (progressEl) {
      const onScroll = () => {
        const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(1, Math.max(0, window.scrollY / scrollable));
        progressEl.style.transform = `scaleX(${pct})`;
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
  }

  function initScrollRevealFallback() {
    if (CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) return;
    if (reducedMotion()) return;
    const targets = document.querySelectorAll('.reveal-on-scroll');
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('js-reveal-visible');
          io.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08 });
    targets.forEach((el) => {
      el.classList.add('js-reveal-pending');
      io.observe(el);
    });
  }

  // =========================================================================
  // 0. Festive New Year Envelope Intro
  // =========================================================================
  const envelopeOverlay = document.getElementById('envelopeOverlay');
  const waxSealBtn = document.getElementById('waxSealBtn');
  const openQuietBtn = document.getElementById('openQuietBtn');

  function openEnvelope(withMusic) {
    if (!envelopeOverlay || envelopeOverlay.classList.contains('is-opened')) return;
    const rect = waxSealBtn?.getBoundingClientRect();
    if (rect) spawnFloatingHearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 9);
    envelopeOverlay.classList.add('is-opening');
    if (withMusic) {
      musicEngine.play();
    }
    setTimeout(() => {
      envelopeOverlay.classList.add('is-opened');
      document.getElementById('mainHeading')?.focus({ preventScroll: true });
    }, reducedMotion() ? 60 : 520);
  }

  waxSealBtn?.addEventListener('click', () => openEnvelope(true));
  openQuietBtn?.addEventListener('click', () => openEnvelope(false));

  // =========================================================================
  // Hero Polaroids (Red Gift Bows #118 Center!) & Dynamic Nickname Rotator
  // =========================================================================
  const heroPhotos = [
    { elId: 'heroImgMain', id: 118, title: 'Мій головний новорічний подарунок', date: '15 грудня 2026', caption: 'Жодна коробка під ялинкою ніколи не зрівняється з тобою, моя Бусіно. Дякую за 2026 рік!' },
    { elId: 'heroImgLeft', id: 12, title: 'У теплому пледі та Стічах', date: '25 лютого 2026', caption: 'Кадр, від якого віє абсолютним зимовим затишком: м\'яке світло, плед і твоя найніжніша посмішка.' },
    { elId: 'heroImgRight', id: 57, title: 'Ніжність біля літньої води', date: '16 липня 2026', caption: 'Один із найулюбленіших кадрів усього 2026 року: твої заплющені очі, спокій і мій поцілунок у скроню.' }
  ];

  heroPhotos.forEach((hp) => {
    const img = document.getElementById(hp.elId);
    if (img) {
      img.src = photoSrc(hp.id);
      img.closest('.polaroid')?.addEventListener('click', () => {
        openLightboxFromList([hp], 0);
      });
    }
  });

  const nicknameBtn = document.getElementById('nicknameCycleBtn');
  let nickIdx = 0;

  function setHeroNickname(idx) {
    nickIdx = idx % DATA.nicknames.length;
    if (nicknameBtn) {
      nicknameBtn.textContent = DATA.nicknames[nickIdx].vocative;
    }
  }

  nicknameBtn?.addEventListener('click', (e) => {
    setHeroNickname(nickIdx + 1);
    spawnFloatingHearts(e.clientX, e.clientY, 5);
  });

  // =========================================================================
  // Chapter 1: 6 Pet-Name Cards
  // =========================================================================
  const nicknamesGrid = document.getElementById('nicknamesGrid');
  if (nicknamesGrid) {
    nicknamesGrid.innerHTML = DATA.nicknames.map((n) => `
      <button type="button" class="nickname-card reveal-on-scroll" data-nick-photo="${n.photo}">
        <div class="nickname-media">
          <img src="${photoSrc(n.photo)}" alt="${n.word}" loading="lazy" decoding="async" />
          <span class="nickname-tag">${n.emoji} ${n.tag}</span>
        </div>
        <div class="nickname-body">
          <div class="nickname-heading">
            <h3>${n.word}</h3>
          </div>
          <p>${n.desc}</p>
        </div>
      </button>
    `).join('');

    nicknamesGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.nickname-card');
      if (!card) return;
      const pid = Number(card.dataset.nickPhoto);
      const nick = DATA.nicknames.find((n) => n.photo === pid);
      spawnFloatingHearts(e.clientX, e.clientY, 4);
      if (nick) {
        openLightboxFromList([{ id: nick.photo, title: `${nick.emoji} ${nick.word}`, date: nick.tag, caption: nick.desc }], 0);
      }
    });
  }

  // =========================================================================
  // Special Interactive Duo: Cinnabon Slider + Angelina Jolie Proof
  // =========================================================================
  const cinnabonBefore = document.getElementById('cinnabonBeforeImg');
  const cinnabonAfter = document.getElementById('cinnabonAfterImg');
  const cinnabonAfterWrap = document.getElementById('cinnabonAfterWrap');
  const cinnabonDivider = document.getElementById('cinnabonDivider');
  const cinnabonRange = document.getElementById('cinnabonRange');

  if (cinnabonBefore && cinnabonAfter) {
    cinnabonBefore.src = photoSrc(143);
    cinnabonAfter.src = photoSrc(33);
    const compareBox = cinnabonBefore.closest('.compare-box');
    const updateCompare = (val) => {
      const pct = Math.min(100, Math.max(0, Number(val)));
      cinnabonAfterWrap.style.clipPath = `inset(0 0 0 ${pct}%)`;
      cinnabonDivider.style.left = `${pct}%`;
      if (cinnabonRange && Number(cinnabonRange.value) !== Math.round(pct)) {
        cinnabonRange.value = String(Math.round(pct));
      }
    };
    cinnabonRange?.addEventListener('input', (e) => updateCompare(e.target.value));

    if (compareBox) {
      let dragging = false;
      const moveFromClientX = (clientX) => {
        const rect = compareBox.getBoundingClientRect();
        if (rect.width <= 0) return;
        const pct = ((clientX - rect.left) / rect.width) * 100;
        updateCompare(pct);
      };
      compareBox.addEventListener('pointerdown', (e) => {
        dragging = true;
        compareBox.setPointerCapture?.(e.pointerId);
        moveFromClientX(e.clientX);
      });
      compareBox.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        moveFromClientX(e.clientX);
      });
      const stopDrag = () => { dragging = false; };
      compareBox.addEventListener('pointerup', stopDrag);
      compareBox.addEventListener('pointercancel', stopDrag);
    }
    updateCompare(50);
  }

  const jolieHerImg = document.getElementById('jolieHerImg');
  const jolieStarImg = document.getElementById('jolieStarImg');
  const jolieStarPane = document.getElementById('jolieStarPane');
  const jolieToggleBtn = document.getElementById('jolieToggleBtn');

  if (jolieHerImg && jolieStarImg) {
    jolieHerImg.src = photoSrc(41);
    jolieStarImg.src = photoSrc(152);
    let revealed = false;
    const toggleJolie = () => {
      revealed = !revealed;
      jolieStarPane.classList.toggle('is-blurred', !revealed);
      jolieToggleBtn.textContent = revealed ? '🙈 Приховати інтригу' : '🔍 Розкрити вердикт Google';
      if (revealed) {
        const r = jolieStarPane.getBoundingClientRect();
        spawnFloatingHearts(r.left + r.width / 2, r.top + r.height / 2, 5);
      }
    };
    jolieToggleBtn?.addEventListener('click', toggleJolie);
    jolieStarPane?.addEventListener('click', toggleJolie);
    document.getElementById('jolieHerPane')?.addEventListener('click', () => {
      openLightboxFromList([
        { id: 41, title: 'Травнева природна краса', date: '3 травня 2026 • 12:36:28', caption: 'Ніжний погляд, легка посмішка — фото за мить до вердикту Google.' },
        { id: 152, title: 'Офіційний вердикт Google', date: '3 травня 2026 • 12:36:16', caption: 'Юна Анджеліна Джолі! Навіть алгоритми знають, яка в мене неймовірна дівчина.' }
      ], 0);
    });
  }

  // =========================================================================
  // Chapter 2: Filterable 2026 Gallery + View Transitions
  // =========================================================================
  const galleryGrid = document.getElementById('galleryGrid');
  const filterBar = document.getElementById('filterBar');
  let activeFilter = 'all';
  let currentFilteredList = [...DATA.moments];

  const FILTER_DEFS = [
    { key: 'all', label: 'Усі миті 2026' },
    { key: 'together', label: 'Ми разом 💕' },
    { key: 'her', label: 'Її сяйво ✨' },
    { key: 'funny', label: 'Смішні миті 😂' },
    { key: 'cozy', label: 'Дім і затишок 🏡' },
    { key: 'liked', label: 'Обрані ♥' }
  ];

  function getFilteredMoments(key) {
    if (key === 'all') return DATA.moments;
    if (key === 'liked') return DATA.moments.filter((m) => likedIds.has(m.id));
    return DATA.moments.filter((m) => m.cats.includes(key));
  }

  function renderFilterButtons() {
    if (!filterBar) return;
    filterBar.innerHTML = FILTER_DEFS.map((f) => {
      const cnt = f.key === 'liked'
        ? `<span class="filter-count tnum" id="likedCountBadge">${likedIds.size}</span>`
        : `<span class="filter-count tnum">${getFilteredMoments(f.key).length}</span>`;
      return `
        <button type="button" class="filter-btn" data-filter="${f.key}" aria-pressed="${f.key === activeFilter}">
          ${f.label} ${cnt}
        </button>
      `;
    }).join('');
  }

  function renderGallery() {
    if (!galleryGrid) return;
    currentFilteredList = getFilteredMoments(activeFilter);
    if (currentFilteredList.length === 0) {
      galleryGrid.innerHTML = `
        <div style="column-span:all; text-align:center; padding: 3rem 1rem; color: var(--ink-soft);">
          <p style="font-family:var(--font-serif); font-size:1.4rem; margin:0 0 0.5rem;">Тут поки порожньо ♡</p>
          <p style="margin:0;">Натисни сердечко на улюблених фото, щоб зібрати власну добірку найтепліших митей!</p>
        </div>
      `;
      return;
    }
    galleryGrid.innerHTML = currentFilteredList.map((m, i) => `
      <article class="moment-card reveal-on-scroll">
        <button type="button" class="moment-trigger" data-open-moment="${i}" aria-label="Відкрити фото: ${m.title}">
          <img src="${photoSrc(m.id)}" alt="${m.title}" loading="lazy" decoding="async" />
          <span class="moment-date-badge">${m.date}</span>
        </button>
        <div class="moment-meta">
          <div class="moment-meta-top">
            <h3 class="moment-title">${m.title}</h3>
            <button type="button" class="heart-btn ${likedIds.has(m.id) ? 'is-liked' : ''}" data-like-btn="${m.id}" aria-pressed="${likedIds.has(m.id)}" aria-label="Вподобати спогад ${m.title}">
              ${likedIds.has(m.id) ? '♥' : '♡'}
            </button>
          </div>
          <p class="moment-caption">${m.caption}</p>
        </div>
      </article>
    `).join('');
    initScrollRevealFallback();
  }

  renderFilterButtons();
  renderGallery();

  filterBar?.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    const nextFilter = btn.dataset.filter;
    if (nextFilter === activeFilter) return;
    activeFilter = nextFilter;

    const applyUpdate = () => {
      filterBar.querySelectorAll('.filter-btn').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.filter === activeFilter));
      });
      renderGallery();
    };

    if (document.startViewTransition && !reducedMotion()) {
      document.startViewTransition(applyUpdate);
    } else {
      applyUpdate();
    }
  });

  galleryGrid?.addEventListener('click', (e) => {
    const likeBtn = e.target.closest('[data-like-btn]');
    if (likeBtn) {
      e.stopPropagation();
      toggleLike(Number(likeBtn.dataset.likeBtn), likeBtn);
      if (activeFilter === 'liked') renderGallery();
      return;
    }
    const trigger = e.target.closest('[data-open-moment]');
    if (trigger) {
      const idx = Number(trigger.dataset.openMoment);
      openLightboxFromList(currentFilteredList, idx);
    }
  });

  // =========================================================================
  // Chapter 3: «Машина Часу Кохання» (11 Eras + Multi-Photo Variants + Auto-Tour)
  // =========================================================================
  let tmEraIdx = 3; // Start on Renaissance Princess Castle (#122) — breathtaking first look!
  let tmPhotoSubIdx = 0;
  let tmAutoTimer = null;

  const tmImg = document.getElementById('tmImg');
  const tmYearStamp = document.getElementById('tmYearStamp');
  const tmEraBadge = document.getElementById('tmEraBadge');
  const tmTitle = document.getElementById('tmTitle');
  const tmSubtitle = document.getElementById('tmSubtitle');
  const tmQuote = document.getElementById('tmQuote');
  const tmVariants = document.getElementById('tmVariants');
  const tmRange = document.getElementById('tmRange');
  const tmPills = document.getElementById('tmPills');
  const tmAutoBtn = document.getElementById('tmAutoBtn');

  function renderTimeMachinePills() {
    if (!tmPills) return;
    tmPills.innerHTML = DATA.timeMachine.map((item, idx) => `
      <button type="button" class="tm-pill tnum" data-tm-idx="${idx}" aria-pressed="${idx === tmEraIdx}">
        ${item.era}
      </button>
    `).join('');
  }

  function updateTimeMachine(eraIdx, subIdx = 0, useTransition = true) {
    tmEraIdx = (eraIdx + DATA.timeMachine.length) % DATA.timeMachine.length;
    const era = DATA.timeMachine[tmEraIdx];
    tmPhotoSubIdx = Math.min(subIdx, era.photos.length - 1);
    const pid = era.photos[tmPhotoSubIdx];

    const doDOM = () => {
      if (tmImg) {
        tmImg.src = photoSrc(pid);
        tmImg.alt = `${era.title} (${era.era})`;
      }
      if (tmYearStamp) tmYearStamp.textContent = era.era;
      if (tmEraBadge) tmEraBadge.textContent = `Епоха ${tmEraIdx + 1} з ${DATA.timeMachine.length} • ${era.era}`;
      if (tmTitle) tmTitle.textContent = era.title;
      if (tmSubtitle) tmSubtitle.textContent = era.subtitle;
      if (tmQuote) tmQuote.textContent = `«${era.quote}»`;
      if (tmRange) tmRange.value = String(tmEraIdx);

      tmPills?.querySelectorAll('.tm-pill').forEach((p) => {
        const active = Number(p.dataset.tmIdx) === tmEraIdx;
        p.setAttribute('aria-pressed', String(active));
        if (active && window.innerWidth <= 640) {
          p.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      });

      if (tmVariants) {
        if (era.photos.length > 1) {
          tmVariants.innerHTML = `<span style="font-size:0.78rem; color:var(--ink-cinema-soft);">Кадри цієї епохи:</span>` +
            era.photos.map((vid, vIdx) => `
              <button type="button" class="tm-variant-thumb ${vIdx === tmPhotoSubIdx ? 'is-active' : ''}" data-tm-sub="${vIdx}" aria-label="Кадр ${vIdx + 1}">
                <img src="${photoSrc(vid)}" alt="${era.title} варіант ${vIdx + 1}" loading="lazy" />
              </button>
            `).join('');
        } else {
          tmVariants.innerHTML = '';
        }
      }
    };

    if (useTransition && document.startViewTransition && !reducedMotion()) {
      document.startViewTransition(doDOM);
    } else {
      doDOM();
    }
  }

  renderTimeMachinePills();
  updateTimeMachine(tmEraIdx, 0, false);

  tmRange?.addEventListener('input', (e) => updateTimeMachine(Number(e.target.value), 0, false));
  tmPills?.addEventListener('click', (e) => {
    const p = e.target.closest('.tm-pill');
    if (p) updateTimeMachine(Number(p.dataset.tmIdx), 0, true);
  });
  tmVariants?.addEventListener('click', (e) => {
    const b = e.target.closest('.tm-variant-thumb');
    if (b) updateTimeMachine(tmEraIdx, Number(b.dataset.tmSub), true);
  });
  document.getElementById('tmPrevBtn')?.addEventListener('click', () => updateTimeMachine(tmEraIdx - 1, 0, true));
  document.getElementById('tmNextBtn')?.addEventListener('click', () => updateTimeMachine(tmEraIdx + 1, 0, true));

  const tmFrameEl = document.getElementById('tmFrame');
  let tmSwipedAt = 0;
  if (tmFrameEl) {
    let txStart = 0;
    let tyStart = 0;
    tmFrameEl.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      txStart = e.touches[0].clientX;
      tyStart = e.touches[0].clientY;
    }, { passive: true });
    tmFrameEl.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - txStart;
      const dy = e.changedTouches[0].clientY - tyStart;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        tmSwipedAt = Date.now();
        updateTimeMachine(tmEraIdx + (dx < 0 ? 1 : -1), 0, true);
      }
    }, { passive: true });

    tmFrameEl.addEventListener('click', () => {
      if (Date.now() - tmSwipedAt < 350) return;
      const allTmItems = [];
      let startIndex = 0;
      DATA.timeMachine.forEach((era, eIdx) => {
        era.photos.forEach((pid, sIdx) => {
          if (eIdx === tmEraIdx && sIdx === tmPhotoSubIdx) startIndex = allTmItems.length;
          allTmItems.push({ id: pid, title: `${era.title} (${era.era})`, date: era.subtitle, caption: era.quote });
        });
      });
      openLightboxFromList(allTmItems, startIndex);
    });
  }

  function stopAutoTour() {
    if (tmAutoTimer) {
      clearInterval(tmAutoTimer);
      tmAutoTimer = null;
    }
    if (tmAutoBtn) {
      tmAutoBtn.classList.remove('is-active');
      tmAutoBtn.textContent = '▶ Автоподорож епохами';
    }
  }

  tmAutoBtn?.addEventListener('click', () => {
    if (tmAutoTimer) {
      stopAutoTour();
    } else {
      tmAutoBtn.classList.add('is-active');
      tmAutoBtn.textContent = '⏸ Зупинити автоподорож';
      tmAutoTimer = setInterval(() => updateTimeMachine(tmEraIdx + 1, 0, true), 4200);
    }
  });

  // =========================================================================
  // Chapter 4: «Наші правила Love is...»
  // =========================================================================
  const loveIsArt1 = document.getElementById('loveIsArt1');
  const loveIsArt2 = document.getElementById('loveIsArt2');
  if (loveIsArt1) {
    loveIsArt1.src = photoSrc(11);
    loveIsArt1.closest('.loveis-art-card')?.addEventListener('click', () => {
      openLightboxFromList([
        { id: 11, title: 'Наше «Love is...»', date: 'Правила нашого 2026', caption: 'Кожне слово на цій листівці — чиста правда про нас: відкривати ВСІ двері, нагодувати її, спільний вайб і дбати одне про одного.' },
        { id: 135, title: 'Серце «Love is...»', date: 'Правила нашого 2026', caption: 'Обійми, подорожі, компліменти й погляд, що зводить з розуму.' }
      ], 0);
    });
  }
  if (loveIsArt2) {
    loveIsArt2.src = photoSrc(135);
    loveIsArt2.closest('.loveis-art-card')?.addEventListener('click', () => {
      openLightboxFromList([
        { id: 135, title: 'Серце «Love is...»', date: 'Правила нашого 2026', caption: 'Обійми, подорожі, компліменти й погляд, що зводить з розуму.' },
        { id: 11, title: 'Наше «Love is...»', date: 'Правила нашого 2026', caption: 'Кожне слово на цій листівці — чиста правда про нас.' }
      ], 0);
    });
  }

  const loveisGrid = document.getElementById('loveisGrid');
  if (loveisGrid) {
    loveisGrid.innerHTML = DATA.loveIsRules.map((r, i) => `
      <button type="button" class="loveis-tile reveal-on-scroll" data-loveis="${i}" aria-expanded="false">
        <span class="loveis-prefix"><span>Love is…</span><span>${r.icon}</span></span>
        <p class="loveis-front">${r.front}</p>
        <p class="loveis-back" hidden>${r.back}</p>
      </button>
    `).join('');

    loveisGrid.addEventListener('click', (e) => {
      const tile = e.target.closest('.loveis-tile');
      if (!tile) return;
      const back = tile.querySelector('.loveis-back');
      const isOpen = !back.hidden;
      back.hidden = isOpen;
      tile.classList.toggle('is-flipped', !isOpen);
      tile.setAttribute('aria-expanded', String(!isOpen));
      if (!isOpen) spawnFloatingHearts(e.clientX, e.clientY, 3);
    });
  }

  // =========================================================================
  // Chapter 5: Lush Web Audio API Romantic Song Engine + Visualizer + Lyrics
  // =========================================================================
  const vinylCoverImg = document.getElementById('vinylCoverImg');
  if (vinylCoverImg) vinylCoverImg.src = photoSrc(12);

  const lyricsSheet = document.getElementById('lyricsSheet');
  if (lyricsSheet) {
    lyricsSheet.innerHTML = DATA.song.stanzas.map((st, idx) => `
      <div class="stanza ${st.isChorus ? 'is-chorus' : ''}" data-stanza-idx="${idx}">
        <div class="stanza-label">${st.label}</div>
        <p>${st.lines.join('<br>')}</p>
      </div>
    `).join('');
  }

  const musicEngine = (() => {
    const audio = document.getElementById('sunoAudio');
    const seekRange = document.getElementById('songSeekRange');
    const curTimeEl = document.getElementById('songCurrentTime');
    const totalTimeEl = document.getElementById('songTotalTime');
    const visCanvas = document.getElementById('visualizerCanvas');
    const visCtx = visCanvas?.getContext('2d');

    let isPlaying = false;
    let isSeeking = false;
    let visRaf = null;
    let durationSec = DATA.song.durationSec || 193;

    if (audio) {
      if (window.EMBEDDED_SONG_URI) {
        audio.src = window.EMBEDDED_SONG_URI;
      } else if (!audio.getAttribute('src')) {
        audio.src = './busina-song.mp3?v=2027suno';
      }
      audio.loop = true;
    }

    function fmtTime(sec) {
      const safe = Math.max(0, Number.isFinite(sec) ? sec : 0);
      const m = Math.floor(safe / 60);
      const s = Math.floor(safe % 60);
      return `${m}:${String(s).padStart(2, '0')}`;
    }

    function drawVisualizer(ts = 0) {
      if (!visCanvas || !visCtx) return;
      const w = visCanvas.width;
      const h = visCanvas.height;
      visCtx.clearRect(0, 0, w, h);

      const style = getComputedStyle(document.documentElement);
      const crimson = style.getPropertyValue('--crimson').trim() || '#d63a4c';
      const gold = style.getPropertyValue('--gold').trim() || '#e6ba65';

      const bars = 32;
      const barW = w / bars;

      if (isPlaying && !reducedMotion()) {
        const t = ts * 0.0045;
        for (let i = 0; i < bars; i++) {
          const wave =
            Math.sin(t * 1.4 + i * 0.42) * 0.38 +
            Math.cos(t * 2.3 - i * 0.27) * 0.28 +
            Math.sin(t * 0.9 + i * 0.85) * 0.24;
          const norm = Math.max(0.14, Math.min(1, 0.52 + wave * 0.55));
          const centerBoost = 1 - Math.abs(i - bars / 2) / (bars * 0.72);
          const bh = Math.max(6, norm * centerBoost * (h - 10));
          visCtx.fillStyle = i % 2 === 0 ? crimson : gold;
          visCtx.beginPath();
          visCtx.roundRect(i * barW + 2, (h - bh) / 2, Math.max(2, barW - 4), bh, 3);
          visCtx.fill();
        }
        visRaf = requestAnimationFrame(drawVisualizer);
      } else {
        for (let i = 0; i < bars; i++) {
          const bh = isPlaying ? 14 + Math.sin(i * 0.6) * 8 : 6 + Math.sin(i * 0.45) * 4;
          visCtx.fillStyle = isPlaying ? gold : 'rgba(150, 145, 130, 0.38)';
          visCtx.beginPath();
          visCtx.roundRect(i * barW + 2, (h - bh) / 2, Math.max(2, barW - 4), bh, 3);
          visCtx.fill();
        }
      }
    }

    function syncPlayerUI() {
      const topBtn = document.getElementById('topMusicBtn');
      const mainBtn = document.getElementById('songPlayBtn');
      const vinyl = document.getElementById('vinylDisc');
      const current = audio ? audio.currentTime : 0;

      topBtn?.classList.toggle('is-playing', isPlaying);
      if (topBtn) {
        const label = topBtn.querySelector('.music-label');
        if (label) label.textContent = isPlaying ? 'Пауза' : 'Пісня';
      }
      if (mainBtn) mainBtn.textContent = isPlaying ? '⏸ Пауза' : '▶ Грати пісню для Бусіни';
      vinyl?.classList.toggle('is-spinning', isPlaying);

      if (curTimeEl) curTimeEl.textContent = fmtTime(current);
      if (totalTimeEl) totalTimeEl.textContent = fmtTime(durationSec);
      if (seekRange && !isSeeking) {
        seekRange.max = String(Math.ceil(durationSec));
        seekRange.value = String(current);
      }

      // Highlight active stanza based on song playback position
      const stanzas = DATA.song.stanzas;
      let activeIdx = 0;
      for (let i = 0; i < stanzas.length; i++) {
        if (current >= stanzas[i].timeSec) activeIdx = i;
      }
      document.querySelectorAll('.stanza').forEach((el) => {
        el.classList.toggle('is-active', isPlaying && Number(el.dataset.stanzaIdx) === activeIdx);
      });
    }

    function setupMediaSession() {
      if (!('mediaSession' in navigator)) return;
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: DATA.song.title,
          artist: 'Для моєї Бусіни ♥',
          album: 'Новий рік 2027'
        });
        navigator.mediaSession.setActionHandler('play', () => play());
        navigator.mediaSession.setActionHandler('pause', () => pause());
      } catch (_) {}
    }

    function play() {
      if (!audio) return;
      setupMediaSession();
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          isPlaying = false;
          syncPlayerUI();
        });
      }
    }

    function pause() {
      if (!audio) return;
      audio.pause();
    }

    function restart() {
      if (!audio) return;
      audio.currentTime = 0;
      play();
    }

    function toggle() {
      if (!audio) return;
      audio.paused ? play() : pause();
    }

    if (audio) {
      audio.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          durationSec = audio.duration;
        }
        syncPlayerUI();
      });
      audio.addEventListener('play', () => {
        isPlaying = true;
        syncPlayerUI();
        if (visRaf) cancelAnimationFrame(visRaf);
        visRaf = requestAnimationFrame(drawVisualizer);
      });
      audio.addEventListener('pause', () => {
        isPlaying = false;
        if (visRaf) cancelAnimationFrame(visRaf);
        visRaf = null;
        syncPlayerUI();
        drawVisualizer();
      });
      audio.addEventListener('timeupdate', syncPlayerUI);
    }

    if (seekRange && audio) {
      seekRange.addEventListener('pointerdown', () => { isSeeking = true; });
      seekRange.addEventListener('pointerup', () => { isSeeking = false; });
      seekRange.addEventListener('input', (e) => {
        const target = Number(e.target.value);
        if (curTimeEl) curTimeEl.textContent = fmtTime(target);
        audio.currentTime = target;
      });
      seekRange.addEventListener('change', (e) => {
        audio.currentTime = Number(e.target.value);
        isSeeking = false;
      });
    }

    drawVisualizer();
    syncPlayerUI();
    return { play, pause, toggle, restart };
  })();

  document.getElementById('topMusicBtn')?.addEventListener('click', () => musicEngine.toggle());
  document.getElementById('songPlayBtn')?.addEventListener('click', () => musicEngine.toggle());
  document.getElementById('songRestartBtn')?.addEventListener('click', () => musicEngine.restart());
  document.getElementById('heroPlaySongBtn')?.addEventListener('click', () => {
    musicEngine.play();
    document.getElementById('songSection')?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
  });

  // =========================================================================
  // Native <dialog> Lightbox (Modern Web Guidance)
  // =========================================================================
  const lightbox = document.getElementById('photoLightbox');
  const lbImg = document.getElementById('lbImg');
  const lbDate = document.getElementById('lbDate');
  const lbTitle = document.getElementById('lbTitle');
  const lbCaption = document.getElementById('lbCaption');
  const lbCounter = document.getElementById('lbCounter');
  const lbLikeBtn = document.getElementById('lbLikeBtn');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');

  let lbList = [];
  let lbIndex = 0;

  function renderLightboxItem() {
    const item = lbList[lbIndex];
    if (!item) return;
    lbImg.src = photoSrc(item.id);
    lbImg.alt = item.title;
    lbDate.textContent = item.date || '';
    lbTitle.textContent = item.title || '';
    lbCaption.textContent = item.caption || '';
    lbCounter.textContent = `${lbIndex + 1} / ${lbList.length}`;
    lbLikeBtn.dataset.likeBtn = String(item.id);
    const isLiked = likedIds.has(item.id);
    lbLikeBtn.classList.toggle('is-liked', isLiked);
    lbLikeBtn.setAttribute('aria-pressed', String(isLiked));
    lbLikeBtn.textContent = isLiked ? '♥' : '♡';

    const showNav = lbList.length > 1;
    lbPrev.hidden = !showNav;
    lbNext.hidden = !showNav;
  }

  function openLightboxFromList(list, index) {
    lbList = list;
    lbIndex = index;
    renderLightboxItem();
    if (lightbox && !lightbox.open) {
      lightbox.showModal();
    }
  }

  lbPrev?.addEventListener('click', () => {
    lbIndex = (lbIndex - 1 + lbList.length) % lbList.length;
    renderLightboxItem();
  });

  lbNext?.addEventListener('click', () => {
    lbIndex = (lbIndex + 1) % lbList.length;
    renderLightboxItem();
  });

  lbLikeBtn?.addEventListener('click', () => {
    const item = lbList[lbIndex];
    if (item) toggleLike(item.id, lbLikeBtn);
  });

  document.getElementById('lbClose')?.addEventListener('click', () => lightbox?.close());

  // Light dismiss on backdrop click
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.close();
  });

  // Keyboard navigation inside modal
  lightbox?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' && lbList.length > 1) {
      e.preventDefault();
      lbIndex = (lbIndex - 1 + lbList.length) % lbList.length;
      renderLightboxItem();
    } else if (e.key === 'ArrowRight' && lbList.length > 1) {
      e.preventDefault();
      lbIndex = (lbIndex + 1) % lbList.length;
      renderLightboxItem();
    }
  });

  // Mobile touch swipe navigation inside Lightbox
  if (lightbox) {
    let lxStart = 0;
    let lyStart = 0;
    lightbox.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      lxStart = e.touches[0].clientX;
      lyStart = e.touches[0].clientY;
    }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length || lbList.length <= 1) return;
      const dx = e.changedTouches[0].clientX - lxStart;
      const dy = e.changedTouches[0].clientY - lyStart;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        lbIndex = (lbIndex + (dx < 0 ? 1 : -1) + lbList.length) % lbList.length;
        renderLightboxItem();
      }
    }, { passive: true });
  }

  // =========================================================================
  // Finale — Compliment Generator & Offscreen-Paused Heart Fireworks Canvas
  // =========================================================================
  const complimentText = document.getElementById('complimentText');
  let compIdx = 0;

  document.getElementById('nextComplimentBtn')?.addEventListener('click', (e) => {
    compIdx = (compIdx + 1) % DATA.compliments.length;
    if (complimentText) complimentText.textContent = `«${DATA.compliments[compIdx]}»`;
    spawnFloatingHearts(e.clientX, e.clientY, 5);
  });

  const fwCanvas = document.getElementById('fireworksCanvas');
  const fwCtx = fwCanvas?.getContext('2d');
  const fwToggleBtn = document.getElementById('fwToggleBtn');
  let fwParticles = [];
  let fwVisible = false;
  let fwPaused = reducedMotion();
  let fwRaf = null;
  let lastBurst = 0;

  function resizeFw() {
    if (!fwCanvas) return;
    const rect = fwCanvas.parentElement.getBoundingClientRect();
    fwCanvas.width = Math.max(300, Math.floor(rect.width));
    fwCanvas.height = Math.max(300, Math.floor(rect.height));
  }

  function launchBurst(cx, cy) {
    if (!fwCanvas) return;
    const x = cx ?? (fwCanvas.width * (0.18 + Math.random() * 0.64));
    const y = cy ?? (fwCanvas.height * (0.15 + Math.random() * 0.45));
    const palette = ['#e05a6b', '#f3c987', '#fff0db', '#ff8c9b', '#6da5d3'];
    const color = palette[Math.floor(Math.random() * palette.length)];
    for (let i = 0; i < 34; i++) {
      const angle = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.12;
      const speed = 1.4 + Math.random() * 3.1;
      fwParticles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.4,
        alpha: 1,
        radius: 1.8 + Math.random() * 2.2,
        color
      });
    }
  }

  function tickFireworks(ts) {
    if (!fwVisible || fwPaused || !fwCtx || !fwCanvas) {
      fwRaf = null;
      return;
    }
    fwCtx.fillStyle = 'rgba(25, 18, 19, 0.22)';
    fwCtx.fillRect(0, 0, fwCanvas.width, fwCanvas.height);

    if (ts - lastBurst > 1650) {
      launchBurst();
      lastBurst = ts;
    }

    fwParticles = fwParticles.filter((p) => p.alpha > 0.03);
    for (const p of fwParticles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.035;
      p.vx *= 0.985;
      p.alpha -= 0.015;
      fwCtx.globalAlpha = Math.max(0, p.alpha);
      fwCtx.fillStyle = p.color;
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      fwCtx.fill();
    }
    fwCtx.globalAlpha = 1;
    fwRaf = requestAnimationFrame(tickFireworks);
  }

  function syncFwLoop() {
    if (fwToggleBtn) {
      fwToggleBtn.textContent = fwPaused ? '▶ Увімкнути салют' : '⏸ Пауза салюту';
    }
    if (fwVisible && !fwPaused && !fwRaf) {
      resizeFw();
      fwRaf = requestAnimationFrame(tickFireworks);
    } else if ((!fwVisible || fwPaused) && fwRaf) {
      cancelAnimationFrame(fwRaf);
      fwRaf = null;
    }
  }

  if (fwCanvas) {
    resizeFw();
    window.addEventListener('resize', resizeFw, { passive: true });
    const fwIo = new IntersectionObserver((entries) => {
      fwVisible = entries[0]?.isIntersecting ?? false;
      syncFwLoop();
    }, { threshold: 0.05 });
    fwIo.observe(fwCanvas.parentElement);

    document.getElementById('launchFireworksBtn')?.addEventListener('click', (e) => {
      fwPaused = false;
      resizeFw();
      launchBurst();
      setTimeout(() => launchBurst(), 180);
      setTimeout(() => launchBurst(), 360);
      spawnFloatingHearts(e.clientX, e.clientY, 8);
      syncFwLoop();
    });

    fwToggleBtn?.addEventListener('click', () => {
      fwPaused = !fwPaused;
      syncFwLoop();
    });
  }

  // Final initial sync
  updateLikesUI();
  initScrollRevealFallback();
})();
