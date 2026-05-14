/* ==========================================================================
   Middle Fullstack Roadmap — interactivity
   Pure vanilla JS, no dependencies.
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_PREFIX = 'mfr-';
  const KEY_THEME = STORAGE_PREFIX + 'theme';
  const KEY_CHECK = STORAGE_PREFIX + 'check-';

  /* -------------------- 1. Theme -------------------- */
  const html = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    try { localStorage.setItem(KEY_THEME, theme); } catch (_) {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#1a1d23' : '#fafafa');
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(KEY_THEME); } catch (_) {}
    if (saved === 'dark' || saved === 'light') {
      applyTheme(saved);
    } else {
      // По умолчанию — тёмная, но уважаем системные настройки если светлая
      const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
      applyTheme(prefersLight ? 'light' : 'dark');
    }
  }

  themeToggle && themeToggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  initTheme();

  /* -------------------- 2. Sidebar (mobile toggle) -------------------- */
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const menuToggle = document.getElementById('menuToggle');

  function openSidebar() {
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('open');
    sidebarOverlay.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeSidebar() {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('open');
    document.body.style.overflow = '';
    // Скрываем overlay после анимации
    setTimeout(() => {
      if (!sidebarOverlay.classList.contains('open')) sidebarOverlay.hidden = true;
    }, 200);
  }

  menuToggle && menuToggle.addEventListener('click', () => {
    if (sidebar.classList.contains('open')) closeSidebar();
    else openSidebar();
  });
  sidebarOverlay && sidebarOverlay.addEventListener('click', closeSidebar);

  // Закрывать sidebar при клике по ссылке (на мобильном)
  sidebar && sidebar.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (link && window.innerWidth < 1024) closeSidebar();
  });

  // Закрывать sidebar при ресайзе на desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1024 && sidebar.classList.contains('open')) {
      closeSidebar();
    }
  });

  /* -------------------- 3. Reading progress bar -------------------- */
  const progressBar = document.getElementById('progressBar');
  let progressTicking = false;

  function updateProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    progressBar.style.width = percent + '%';
    progressTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!progressTicking) {
      requestAnimationFrame(updateProgress);
      progressTicking = true;
    }
  }, { passive: true });

  updateProgress();

  /* -------------------- 4. Scroll-spy (active TOC item) -------------------- */
  const tocLinks = sidebar ? sidebar.querySelectorAll('a[href^="#"]') : [];
  const sections = new Map();
  tocLinks.forEach(link => {
    const id = link.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (target) sections.set(id, link);
  });

  if ('IntersectionObserver' in window && sections.size > 0) {
    let currentActive = null;
    const visibleIds = new Set();

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) visibleIds.add(entry.target.id);
        else visibleIds.delete(entry.target.id);
      });

      // Выбираем самый верхний видимый
      let topId = null;
      let topY = Infinity;
      visibleIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          const y = el.getBoundingClientRect().top;
          if (y < topY) { topY = y; topId = id; }
        }
      });

      if (!topId) return;
      if (currentActive === topId) return;
      currentActive = topId;

      tocLinks.forEach(l => l.classList.remove('active'));
      const activeLink = sections.get(topId);
      if (activeLink) {
        activeLink.classList.add('active');
        // Прокрутить sidebar к активному элементу, если он не виден
        if (window.innerWidth >= 1024) {
          const rect = activeLink.getBoundingClientRect();
          const sidebarRect = sidebar.getBoundingClientRect();
          if (rect.top < sidebarRect.top + 60 || rect.bottom > sidebarRect.bottom - 60) {
            activeLink.scrollIntoView({ block: 'center', behavior: 'smooth' });
          }
        }
      }
    }, {
      rootMargin: '-80px 0px -55% 0px',
      threshold: 0
    });

    sections.forEach((_, id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }

  /* -------------------- 5. Checklists (localStorage) -------------------- */
  const checkboxes = document.querySelectorAll('input[type="checkbox"][data-check-id]');
  const headerDone = document.getElementById('headerProgressDone');
  const headerTotal = document.getElementById('headerProgressTotal');

  function updateCounter() {
    const total = checkboxes.length;
    let done = 0;
    checkboxes.forEach(cb => { if (cb.checked) done++; });
    if (headerTotal) headerTotal.textContent = total;
    if (headerDone) headerDone.textContent = done;
  }

  checkboxes.forEach(cb => {
    const id = cb.getAttribute('data-check-id');
    const key = KEY_CHECK + id;
    try {
      if (localStorage.getItem(key) === '1') cb.checked = true;
    } catch (_) {}
    cb.addEventListener('change', () => {
      try {
        if (cb.checked) localStorage.setItem(key, '1');
        else localStorage.removeItem(key);
      } catch (_) {}
      updateCounter();
    });
  });

  updateCounter();

  /* -------------------- 6. Search -------------------- */
  const searchToggle = document.getElementById('searchToggle');
  const searchPanel = document.getElementById('searchPanel');
  const searchInput = document.getElementById('searchInput');
  const searchClose = document.getElementById('searchClose');
  const searchPrev = document.getElementById('searchPrev');
  const searchNext = document.getElementById('searchNext');
  const searchCount = document.getElementById('searchCount');

  let searchMatches = [];
  let currentMatch = -1;
  let searchActive = false;

  function openSearch() {
    searchPanel.hidden = false;
    searchActive = true;
    setTimeout(() => searchInput.focus(), 30);
  }

  function closeSearch() {
    searchPanel.hidden = true;
    searchActive = false;
    searchInput.value = '';
    clearSearchHighlights();
    searchMatches = [];
    currentMatch = -1;
    if (searchCount) searchCount.textContent = '';
  }

  function clearSearchHighlights() {
    const marks = document.querySelectorAll('mark.search-hl');
    marks.forEach(mark => {
      const parent = mark.parentNode;
      if (!parent) return;
      parent.replaceChild(document.createTextNode(mark.textContent), mark);
      parent.normalize();
    });
  }

  // Простое экранирование regex
  function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function highlightInTextNode(textNode, regex) {
    const text = textNode.nodeValue;
    if (!regex.test(text)) return [];
    regex.lastIndex = 0;
    const frag = document.createDocumentFragment();
    const created = [];
    let lastIndex = 0;
    let m;
    while ((m = regex.exec(text)) !== null) {
      if (m.index > lastIndex) {
        frag.appendChild(document.createTextNode(text.slice(lastIndex, m.index)));
      }
      const mark = document.createElement('mark');
      mark.className = 'search-hl';
      mark.textContent = m[0];
      frag.appendChild(mark);
      created.push(mark);
      lastIndex = m.index + m[0].length;
      if (m.index === regex.lastIndex) regex.lastIndex++;
    }
    if (lastIndex < text.length) {
      frag.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
    textNode.parentNode.replaceChild(frag, textNode);
    return created;
  }

  function runSearch(query) {
    clearSearchHighlights();
    searchMatches = [];
    currentMatch = -1;

    if (!query || query.length < 2) {
      if (searchCount) searchCount.textContent = '';
      return;
    }

    const regex = new RegExp(escapeRegex(query), 'gi');
    const root = document.querySelector('.article');
    if (!root) return;

    // Собираем все текстовые узлы, исключая <script>, <style>, <code>(в коде ищем тоже, но не пометим элементы навигации)
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentNode;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return NodeFilter.FILTER_REJECT;
        // не подсвечиваем внутри уже существующих <mark>
        if (parent.classList && parent.classList.contains('search-hl')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const textNodes = [];
    let n;
    while ((n = walker.nextNode())) textNodes.push(n);

    // Подсветка
    textNodes.forEach(tn => {
      const created = highlightInTextNode(tn, new RegExp(escapeRegex(query), 'gi'));
      searchMatches.push(...created);
    });

    if (searchMatches.length > 0) {
      currentMatch = 0;
      focusMatch();
    }
    if (searchCount) {
      searchCount.textContent = searchMatches.length > 0
        ? (currentMatch + 1) + ' / ' + searchMatches.length
        : '0 / 0';
    }
  }

  function focusMatch() {
    searchMatches.forEach(m => m.classList.remove('current'));
    if (currentMatch < 0 || currentMatch >= searchMatches.length) return;
    const m = searchMatches[currentMatch];
    m.classList.add('current');
    m.scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (searchCount) {
      searchCount.textContent = (currentMatch + 1) + ' / ' + searchMatches.length;
    }
  }

  function nextMatch() {
    if (searchMatches.length === 0) return;
    currentMatch = (currentMatch + 1) % searchMatches.length;
    focusMatch();
  }
  function prevMatch() {
    if (searchMatches.length === 0) return;
    currentMatch = (currentMatch - 1 + searchMatches.length) % searchMatches.length;
    focusMatch();
  }

  searchToggle && searchToggle.addEventListener('click', () => {
    if (searchActive) closeSearch();
    else openSearch();
  });
  searchClose && searchClose.addEventListener('click', closeSearch);
  searchNext && searchNext.addEventListener('click', nextMatch);
  searchPrev && searchPrev.addEventListener('click', prevMatch);

  // Дебаунс ввода
  let searchTimer = null;
  searchInput && searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    const q = e.target.value;
    searchTimer = setTimeout(() => runSearch(q), 200);
  });

  // Enter — next, Shift+Enter — prev
  searchInput && searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (e.shiftKey) prevMatch();
      else nextMatch();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeSearch();
    }
  });

  // Ctrl+K / Cmd+K — открыть поиск
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (!searchActive) openSearch();
      else searchInput.focus();
    }
    if (e.key === 'Escape' && searchActive) {
      closeSearch();
    }
  });

  /* -------------------- 7. Back to top -------------------- */
  const backToTop = document.getElementById('backToTop');
  let btttTicking = false;

  function updateBackToTop() {
    if (window.scrollY > 500) {
      backToTop.hidden = false;
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
      // Прячем после анимации
      setTimeout(() => {
        if (!backToTop.classList.contains('visible')) backToTop.hidden = true;
      }, 200);
    }
    btttTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!btttTicking) {
      requestAnimationFrame(updateBackToTop);
      btttTicking = true;
    }
  }, { passive: true });

  backToTop && backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  updateBackToTop();

  /* -------------------- 8. Smooth scroll with header offset -------------------- */
  // Уже работает через CSS scroll-margin-top + scroll-behavior: smooth.
  // Но дополнительно — закрываем sidebar при клике на якорь.

})();
