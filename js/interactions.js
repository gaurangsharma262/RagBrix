/* ================================================
   RAGBRIX — Microinteractions
   Mouse tracking, card tilt, cursor effects,
   glass reflections
   ================================================ */

(function() {
  'use strict';

  // Skip all interactions if reduced motion is preferred
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* ================================================
     Card Mouse-Tracking Tilt (Subtle 3D)
     ================================================ */
  function initCardTilt() {
    const cards = document.querySelectorAll('.card');

    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -3; // max 3deg
        const rotateY = ((x - centerX) / centerX) * 3;

        card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ================================================
     Glass Reflection Effect
     A subtle light reflection that follows the cursor
     ================================================ */
  function initGlassReflection() {
    const cards = document.querySelectorAll('.card');

    cards.forEach(card => {
      // Create reflection overlay
      const reflection = document.createElement('div');
      reflection.style.cssText = `
        position: absolute;
        top: 0; left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        border-radius: inherit;
        overflow: hidden;
        z-index: 1;
      `;
      
      const gradient = document.createElement('div');
      gradient.style.cssText = `
        position: absolute;
        width: 200px;
        height: 200px;
        border-radius: 50%;
        background: radial-gradient(
          circle,
          rgba(255, 255, 255, 0.12) 0%,
          transparent 70%
        );
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.3s ease;
        transform: translate(-50%, -50%);
      `;

      reflection.appendChild(gradient);
      card.appendChild(reflection);

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        gradient.style.left = x + 'px';
        gradient.style.top = y + 'px';
        gradient.style.opacity = '1';
      });

      card.addEventListener('mouseleave', () => {
        gradient.style.opacity = '0';
      });
    });
  }

  /* ================================================
     Magnetic Button Effect (subtle)
     Buttons slightly follow cursor on hover
     ================================================ */
  function initMagneticButtons() {
    const buttons = document.querySelectorAll('.btn-primary');

    buttons.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px) scale(1.02)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ================================================
     Logo Hover Glow
     ================================================ */
  function initLogoGlow() {
    const logo = document.querySelector('.navbar-logo');
    if (!logo) return;

    logo.addEventListener('mouseenter', () => {
      logo.style.filter = `drop-shadow(0 0 12px var(--accent-glow))`;
    });

    logo.addEventListener('mouseleave', () => {
      logo.style.filter = '';
    });
  }

  /* ================================================
     Smooth Shadow on Scroll for Cards
     Cards get deeper shadow when scrolled past
     ================================================ */
  function initScrollShadow() {
    // This is handled by CSS hover states already
    // Adding a subtle depth effect based on scroll position
    const cards = document.querySelectorAll('.card');
    
    if (cards.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
        }
      });
    }, {
      threshold: [0, 0.5, 1]
    });

    cards.forEach(card => observer.observe(card));
  }

  /* ================================================
     Type Writer Effect for Hero (optional)
     ================================================ */
  // Commented out — can be enabled if desired
  /*
  function initTypewriter() {
    const el = document.querySelector('.hero h1 .typewriter');
    if (!el) return;
    // ... typewriter implementation
  }
  */

  /* ================================================
     Boot
     ================================================ */
  function init() {
    initCardTilt();
    initGlassReflection();
    initMagneticButtons();
    initLogoGlow();
    initScrollShadow();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
