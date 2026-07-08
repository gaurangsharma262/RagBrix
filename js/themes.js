/* ================================================
   RAGBRIX — Theme Switcher, Dark Mode, Auto-Showcase
   ================================================ */

(function() {
  'use strict';

  /* ---- Constants ---- */
  const THEMES = ['glassmorphism', 'neumorphism', 'claymorphism', 'neo-brutalism', 'minimalism', 'aurora'];
  const MODES = ['light', 'dark'];
  const STORAGE_THEME = 'ragbrix-theme';
  const STORAGE_MODE = 'ragbrix-mode';
  const STORAGE_SHOWCASE = 'ragbrix-showcase';
  const SHOWCASE_INTERVAL = 5000; // 5 seconds

  let showcaseTimer = null;
  let isShowcaseActive = false;

  /* ================================================
     Initialization — runs BEFORE paint
     ================================================ */
  function initTheme() {
    const html = document.documentElement;

    // Read saved preferences (or defaults)
    const savedTheme = localStorage.getItem(STORAGE_THEME) || 'glassmorphism';
    const savedMode = localStorage.getItem(STORAGE_MODE) || 
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

    // Apply immediately (prevents flash)
    html.setAttribute('data-theme', savedTheme);
    html.setAttribute('data-mode', savedMode);
  }

  // Run init immediately (this script should be in <head>)
  initTheme();

  /* ================================================
     Theme Switching
     ================================================ */
  function setTheme(themeName) {
    if (!THEMES.includes(themeName)) return;
    
    const html = document.documentElement;
    html.setAttribute('data-theme', themeName);
    localStorage.setItem(STORAGE_THEME, themeName);

    // Update active state on theme buttons
    updateThemeButtons(themeName);

    // If showcase is running, pause it when user manually selects
    if (isShowcaseActive) {
      stopShowcase();
      updateShowcaseButton(false);
    }
  }

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') || 'glassmorphism';
  }

  /* ================================================
     Dark / Light Mode
     ================================================ */
  function setMode(mode) {
    if (!MODES.includes(mode)) return;

    const html = document.documentElement;
    html.setAttribute('data-mode', mode);
    localStorage.setItem(STORAGE_MODE, mode);

    // Update toggle icon
    updateModeToggle(mode);
  }

  function getMode() {
    return document.documentElement.getAttribute('data-mode') || 'light';
  }

  function toggleMode() {
    const current = getMode();
    setMode(current === 'light' ? 'dark' : 'light');
  }

  /* ================================================
     Auto-Showcase Mode
     ================================================ */
  function startShowcase() {
    if (isShowcaseActive) return;
    isShowcaseActive = true;

    let currentIndex = THEMES.indexOf(getTheme());
    
    showcaseTimer = setInterval(() => {
      currentIndex = (currentIndex + 1) % THEMES.length;
      setThemeAnimated(THEMES[currentIndex]);
    }, SHOWCASE_INTERVAL);
  }

  function stopShowcase() {
    if (showcaseTimer) {
      clearInterval(showcaseTimer);
      showcaseTimer = null;
    }
    isShowcaseActive = false;
  }

  function toggleShowcase() {
    if (isShowcaseActive) {
      stopShowcase();
    } else {
      startShowcase();
    }
    updateShowcaseButton(isShowcaseActive);
  }

  function setThemeAnimated(themeName) {
    // Add transition class for smooth theme change
    document.body.classList.add('theme-transitioning');
    setTheme(themeName);

    setTimeout(() => {
      document.body.classList.remove('theme-transitioning');
    }, 600);
  }

  /* ================================================
     UI Update Helpers
     ================================================ */
  function updateThemeButtons(activeTheme) {
    const buttons = document.querySelectorAll('.theme-btn');
    const indicator = document.querySelector('.theme-indicator');

    buttons.forEach((btn, index) => {
      const isActive = btn.dataset.theme === activeTheme;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-current', isActive ? 'true' : 'false');

      // Move sliding indicator
      if (isActive && indicator) {
        const rect = btn.getBoundingClientRect();
        const parentRect = btn.parentElement.getBoundingClientRect();
        indicator.style.width = rect.width + 'px';
        indicator.style.transform = `translateX(${rect.left - parentRect.left}px)`;
      }
    });
  }

  function updateModeToggle(mode) {
    const toggle = document.querySelector('.mode-toggle');
    if (!toggle) return;

    const sunIcon = toggle.querySelector('.sun-icon');
    const moonIcon = toggle.querySelector('.moon-icon');

    if (sunIcon && moonIcon) {
      sunIcon.style.opacity = mode === 'light' ? '1' : '0';
      sunIcon.style.transform = mode === 'light' ? 'rotate(0deg) scale(1)' : 'rotate(90deg) scale(0)';
      moonIcon.style.opacity = mode === 'dark' ? '1' : '0';
      moonIcon.style.transform = mode === 'dark' ? 'rotate(0deg) scale(1)' : 'rotate(-90deg) scale(0)';
    }

    toggle.setAttribute('aria-label', `Switch to ${mode === 'light' ? 'dark' : 'light'} mode`);
  }

  function updateShowcaseButton(isActive) {
    const btn = document.querySelector('.showcase-toggle');
    if (!btn) return;

    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive.toString());
    
    const label = btn.querySelector('.showcase-label');
    if (label) {
      label.textContent = isActive ? 'Pause' : 'Auto';
    }
  }

  /* ================================================
     Event Binding — runs on DOMContentLoaded
     ================================================ */
  function bindEvents() {
    // Theme buttons
    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        setTheme(btn.dataset.theme);
      });
    });

    // Dark mode toggle
    const modeToggle = document.querySelector('.mode-toggle');
    if (modeToggle) {
      modeToggle.addEventListener('click', toggleMode);
    }

    // Showcase toggle
    const showcaseBtn = document.querySelector('.showcase-toggle');
    if (showcaseBtn) {
      showcaseBtn.addEventListener('click', toggleShowcase);
    }

    // Keyboard navigation for theme switcher
    const themeSwitcher = document.querySelector('.theme-buttons');
    if (themeSwitcher) {
      themeSwitcher.addEventListener('keydown', (e) => {
        const buttons = Array.from(themeSwitcher.querySelectorAll('.theme-btn'));
        const current = buttons.findIndex(b => b.classList.contains('active'));

        let next = current;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          next = (current + 1) % buttons.length;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          next = (current - 1 + buttons.length) % buttons.length;
        } else if (e.key === 'Home') {
          e.preventDefault();
          next = 0;
        } else if (e.key === 'End') {
          e.preventDefault();
          next = buttons.length - 1;
        }

        if (next !== current) {
          buttons[next].focus();
          buttons[next].click();
        }
      });
    }

    // System color scheme change
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      // Only auto-switch if no manual preference saved
      if (!localStorage.getItem(STORAGE_MODE)) {
        setMode(e.matches ? 'dark' : 'light');
      }
    });

    // Initialize UI state
    updateThemeButtons(getTheme());
    updateModeToggle(getMode());

    // Resize handler for indicator repositioning
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        updateThemeButtons(getTheme());
      }, 150);
    });
  }

  /* ================================================
     Boot
     ================================================ */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindEvents);
  } else {
    bindEvents();
  }

  // Expose API globally
  window.RagBrixTheme = {
    setTheme,
    getTheme,
    setMode,
    getMode,
    toggleMode,
    startShowcase,
    stopShowcase,
    toggleShowcase,
    THEMES
  };

})();
