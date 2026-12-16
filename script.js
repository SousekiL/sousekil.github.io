(() => {
  const body = document.body;
  const themeToggle = document.querySelector('.theme-toggle');
  const themeLabel = document.querySelector('.theme-toggle__label');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  let savedTheme = null;
  try { savedTheme = window.localStorage.getItem('felix-theme'); } catch { /* storage blocked */ }

  const setTheme = (dark) => {
    body.classList.toggle('theme-dark', dark);
    themeToggle?.setAttribute('aria-pressed', String(dark));
    if (themeLabel) themeLabel.textContent = dark ? 'Light' : 'Dark';
    themeColorMeta?.setAttribute('content', getComputedStyle(body).getPropertyValue('--paper').trim());
  };

  // An explicit choice wins; otherwise follow the system setting, live.
  setTheme(savedTheme ? savedTheme === 'dark' : systemDark.matches);
  systemDark.addEventListener('change', (event) => { if (!savedTheme) setTheme(event.matches); });
  themeToggle?.addEventListener('click', () => {
    const dark = !body.classList.contains('theme-dark');
    savedTheme = dark ? 'dark' : 'light';
    try { window.localStorage.setItem('felix-theme', savedTheme); } catch { /* storage blocked */ }
    setTheme(dark);
  });

  const tagFilterOptions = document.querySelector('[data-tag-filter-options]');
  const categoryFilterOptions = document.querySelector('[data-category-filter-options]');
  const tagFilterStatus = document.querySelector('[data-tag-filter-status]');
  const researchCards = Array.from(document.querySelectorAll('.research-card[data-tags][data-categories]'));
  let activeTag = 'all';
  const activeCategories = new Set();

  const cardValues = (card, attribute) => card.dataset[attribute].split('|').map((value) => value.trim()).filter(Boolean);
  const updateResearchFilter = () => {
    let visibleCount = 0;
    researchCards.forEach((card) => {
      const matchesTag = activeTag === 'all' || cardValues(card, 'tags').includes(activeTag);
      const categories = cardValues(card, 'categories');
      const matchesCategory = activeCategories.size === 0 || categories.some((category) => activeCategories.has(category));
      const visible = matchesTag && matchesCategory;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    document.querySelectorAll('[data-research-group]').forEach((group) => {
      group.hidden = !group.querySelector('.research-card:not([hidden])');
    });
    tagFilterOptions?.querySelectorAll('[data-filter-tag]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.filterTag === activeTag));
    });
    categoryFilterOptions?.querySelectorAll('[data-filter-category]').forEach((button) => {
      const active = button.dataset.filterCategory === 'all' ? activeCategories.size === 0 : activeCategories.has(button.dataset.filterCategory);
      button.setAttribute('aria-pressed', String(active));
    });
    const filters = [...activeCategories];
    if (activeTag !== 'all') filters.push(activeTag);
    if (tagFilterStatus) tagFilterStatus.textContent = filters.length ? `${visibleCount} research project${visibleCount === 1 ? '' : 's'} · ${filters.join(' + ')}` : 'Showing all research projects';
  };

  if (researchCards.length) {
    const tags = [...new Set(researchCards.flatMap((card) => cardValues(card, 'tags')))].sort((a, b) => a.localeCompare(b));
    ['All projects', ...tags].forEach((tag) => {
      const button = document.createElement('button');
      button.className = 'tag-filter__option';
      button.type = 'button';
      button.dataset.filterTag = tag === 'All projects' ? 'all' : tag;
      button.setAttribute('aria-pressed', tag === 'All projects' ? 'true' : 'false');
      button.textContent = tag;
      tagFilterOptions?.append(button);
    });
    tagFilterOptions?.addEventListener('click', (event) => {
      const button = event.target.closest('[data-filter-tag]');
      if (button) {
        activeTag = button.dataset.filterTag;
        updateResearchFilter();
      }
    });

    const categories = [...new Set(researchCards.flatMap((card) => cardValues(card, 'categories')))].sort((a, b) => a.localeCompare(b));
    ['All areas', ...categories].forEach((category) => {
      const button = document.createElement('button');
      button.className = 'research-categories__option';
      button.type = 'button';
      button.dataset.filterCategory = category === 'All areas' ? 'all' : category;
      button.setAttribute('aria-pressed', category === 'All areas' ? 'true' : 'false');
      button.textContent = category;
      categoryFilterOptions?.append(button);
    });
    categoryFilterOptions?.addEventListener('click', (event) => {
      const button = event.target.closest('[data-filter-category]');
      if (!button) return;
      const category = button.dataset.filterCategory;
      if (category === 'all') activeCategories.clear();
      else if (activeCategories.has(category)) activeCategories.delete(category);
      else activeCategories.add(category);
      updateResearchFilter();
    });
    updateResearchFilter();
  }

  const videoModal = document.querySelector('#video-modal');
  const photoWallModal = document.querySelector('#photo-wall-modal');
  const photoWallGrid = document.querySelector('#photo-wall-grid');
  const photoWallTitle = document.querySelector('#photo-wall-title');
  const photoWallSubtitle = document.querySelector('#photo-wall-subtitle');
  const translationModal = document.querySelector('#translation-modal');
  let photographyData = null;

  const showModal = (modal) => {
    if (!modal || modal.open) return;
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
  };

  const closeModal = (modal) => {
    if (!modal) return;
    if (typeof modal.close === 'function') modal.close();
    else modal.removeAttribute('open');
  };

  const pauseVideos = () => {
    document.querySelectorAll('.video-modal video').forEach((video) => {
      video.pause();
      video.currentTime = 0;
    });
  };

  const closeVideoModal = () => {
    pauseVideos();
    closeModal(videoModal);
  };

  const openVideoModal = (group) => {
    let single = false;
    document.querySelectorAll('[data-video-group-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.videoGroupPanel !== group;
      if (!panel.hidden) single = panel.classList.contains('video-group--single');
    });
    videoModal?.classList.toggle('video-modal--single', single);
    showModal(videoModal);
    if (videoModal) videoModal.scrollTop = 0;
  };

  // In-page links into the collapsed visual archive open it first so the jump lands.
  document.querySelectorAll('a[href^="#ways"]').forEach((link) => {
    link.addEventListener('click', () => { const ways = document.querySelector('#ways'); if (ways) ways.open = true; });
  });

  document.querySelectorAll('[data-open-video]').forEach((button) => {
    button.addEventListener('click', () => openVideoModal(button.dataset.openVideo));
  });
  document.querySelector('[data-close-video]')?.addEventListener('click', closeVideoModal);
  videoModal?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeVideoModal();
  });
  videoModal?.addEventListener('click', (event) => {
    if (event.target === videoModal) closeVideoModal();
  });

  const cityName = (city) => ({
    chicago: 'Chicago',
    florida: 'Florida',
    'new-york': 'New York',
    shanghai: 'Shanghai',
    tokyo: 'Tokyo',
    osaka: 'Osaka',
    sapporo: 'Sapporo',
    lijiang: 'Lijiang',
    hangzhou: 'Hangzhou',
    nanjing: 'Nanjing',
    kunshan: 'Kunshan',
  }[city] || city);

  const renderPhotoWall = (city) => {
    const photos = photographyData?.[city] || [];
    if (!photoWallGrid || !photoWallTitle || !photoWallSubtitle) return;
    photoWallTitle.textContent = cityName(city);
    photoWallSubtitle.textContent = `${photos.length} photographs · full archive`;
    photoWallGrid.replaceChildren();
    photos.forEach((photo) => {
      const link = document.createElement('a');
      link.className = 'photo-wall-item';
      link.href = photo.src;
      link.target = '_blank';
      link.rel = 'noreferrer';
      const image = document.createElement('img');
      image.src = photo.src;
      image.alt = photo.alt;
      image.width = photo.width;
      image.height = photo.height;
      image.loading = 'lazy';
      image.decoding = 'async';
      const label = document.createElement('span');
      label.textContent = photo.name.replaceAll('_', ' ');
      link.append(image, label);
      photoWallGrid.append(link);
    });
  };

  const openPhotoWall = async (city) => {
    if (!photographyData) {
      try {
        const response = await fetch('data/photography.json');
        if (!response.ok) throw new Error(`Photography manifest returned ${response.status}`);
        photographyData = await response.json();
      } catch (error) {
        if (photoWallSubtitle) photoWallSubtitle.textContent = 'The photography archive could not be loaded.';
        console.error(error);
        showModal(photoWallModal);
        return;
      }
    }
    renderPhotoWall(city);
    showModal(photoWallModal);
  };

  document.querySelectorAll('[data-photo-city]').forEach((button) => {
    button.addEventListener('click', () => openPhotoWall(button.dataset.photoCity));
  });
  document.querySelector('[data-close-photo]')?.addEventListener('click', () => closeModal(photoWallModal));
  photoWallModal?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeModal(photoWallModal);
  });
  photoWallModal?.addEventListener('click', (event) => {
    if (event.target === photoWallModal) closeModal(photoWallModal);
  });

  const translationTitle = document.querySelector('#translation-title');
  const translationTitles = {
    administrative: 'Administrative borders vs. cultural boundaries',
    beijing: 'Why does everywhere feel far away in Beijing?',
    'cultural-center': 'China’s cultural center moves south',
    gaokao: 'Gaokao competition structure across provinces',
    'women-names': 'Women’s names in ancient China',
  };
  const openTranslation = (key) => {
    document.querySelectorAll('[data-translation-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.translationPanel !== key;
    });
    if (translationTitle) translationTitle.textContent = translationTitles[key] || 'English article preview';
    showModal(translationModal);
    translationModal.scrollTop = 0;
  };

  document.querySelectorAll('[data-open-translation]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      openTranslation(button.dataset.openTranslation);
    });
  });
  document.querySelector('[data-close-translation]')?.addEventListener('click', () => closeModal(translationModal));
  translationModal?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeModal(translationModal);
  });
  translationModal?.addEventListener('click', (event) => {
    if (event.target === translationModal) closeModal(translationModal);
  });

  // Films: one vertical player per film. Nothing from YouTube or Bilibili loads until Play is pressed;
  // Chinese readers default to Bilibili, everyone else to YouTube, and a chosen source is remembered.
  const filmModal = document.querySelector('#film-modal');
  const filmLabel = document.querySelector('#film-modal-label');
  const filmTitle = document.querySelector('#film-modal-title');
  const SOURCE_KEY = 'felix-film-source';
  let filmSource = null;
  try { filmSource = window.localStorage.getItem(SOURCE_KEY); } catch { /* storage blocked */ }
  const readsChinese = () => document.documentElement.lang === 'zh-Hans' || /^zh/i.test(navigator.language || '');
  const currentSource = () => (filmSource === 'youtube' || filmSource === 'bilibili' ? filmSource : (readsChinese() ? 'bilibili' : 'youtube'));
  const embedUrl = (player, source) => (source === 'bilibili'
    ? `https://player.bilibili.com/player.html?bvid=${player.dataset.bilibili}&autoplay=1&high_quality=1&danmaku=0`
    : `https://www.youtube-nocookie.com/embed/${player.dataset.youtube}?autoplay=1&rel=0&playsinline=1`);

  const resetPlayers = () => {
    filmModal?.querySelectorAll('.film-player iframe').forEach((frame) => frame.remove());
    filmModal?.querySelectorAll('.film-player__poster').forEach((poster) => { poster.hidden = false; });
  };
  const playFilm = (player) => {
    if (!player) return;
    const source = currentSource();
    player.querySelector('iframe')?.remove();
    const frame = document.createElement('iframe');
    frame.src = embedUrl(player, source);
    frame.title = `${filmTitle?.textContent || 'Film'} · ${source === 'bilibili' ? 'Bilibili' : 'YouTube'}`;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    player.querySelector('.film-player__poster').hidden = true;
    player.append(frame);
  };
  const syncSourceButtons = () => {
    filmModal?.querySelectorAll('[data-film-source]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.filmSource === currentSource()));
    });
  };
  const closeFilm = () => {
    resetPlayers();
    closeModal(filmModal);
  };
  const openFilm = (key) => {
    if (!filmModal) return;
    resetPlayers();
    let active = null;
    filmModal.querySelectorAll('[data-film-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.filmPanel !== key;
      if (!panel.hidden) active = panel;
    });
    if (!active) return;
    const zh = document.documentElement.lang === 'zh-Hans';
    if (filmLabel) filmLabel.textContent = active.dataset.filmLabel || 'Film';
    if (filmTitle) {
      filmTitle.textContent = zh ? active.querySelector('h3')?.textContent : active.dataset.filmTitle;
      filmTitle.lang = zh ? 'zh-Hans' : 'en';
    }
    syncSourceButtons();
    if (translationModal?.open) closeModal(translationModal);
    showModal(filmModal);
    filmModal.scrollTop = 0;
  };

  document.querySelectorAll('[data-open-film]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      openFilm(button.dataset.openFilm);
    });
  });
  filmModal?.querySelectorAll('.film-player__poster').forEach((poster) => {
    poster.addEventListener('click', () => playFilm(poster.closest('.film-player')));
  });
  filmModal?.querySelectorAll('[data-film-source]').forEach((button) => {
    button.addEventListener('click', () => {
      filmSource = button.dataset.filmSource;
      try { window.localStorage.setItem(SOURCE_KEY, filmSource); } catch { /* storage blocked */ }
      syncSourceButtons();
      const player = button.closest('.film-panel__player')?.querySelector('.film-player');
      if (player?.querySelector('iframe')) playFilm(player);
    });
  });
  // The article preview opens on top; the film closes behind it so only one dialog is left open.
  filmModal?.querySelectorAll('[data-open-translation]').forEach((button) => button.addEventListener('click', closeFilm));
  document.querySelector('[data-close-film]')?.addEventListener('click', closeFilm);
  filmModal?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeFilm();
  });
  filmModal?.addEventListener('click', (event) => {
    if (event.target === filmModal) closeFilm();
  });

  // WeChat Channels has no public profile page, so its icon opens a QR code instead of a link.
  const qrButton = document.querySelector('[aria-controls="channels-qr"]');
  const qrPanel = document.querySelector('#channels-qr');
  const setQr = (open) => {
    if (!qrButton || !qrPanel) return;
    qrPanel.hidden = !open;
    qrButton.setAttribute('aria-expanded', String(open));
  };
  qrButton?.addEventListener('click', (event) => {
    event.stopPropagation();
    setQr(qrPanel.hidden);
  });
  document.addEventListener('click', (event) => {
    if (qrPanel && !qrPanel.hidden && !qrPanel.contains(event.target)) setQr(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setQr(false);
  });

  const visualArchive = document.querySelector('#ways');
  const openVisualArchiveFromHash = () => {
    if (window.location.hash === '#ways' && visualArchive) visualArchive.open = true;
  };
  document.querySelectorAll('a[href="#ways"]').forEach((link) => {
    link.addEventListener('click', () => {
      if (visualArchive) visualArchive.open = true;
    });
  });
  window.addEventListener('hashchange', openVisualArchiveFromHash);
  openVisualArchiveFromHash();

})();
