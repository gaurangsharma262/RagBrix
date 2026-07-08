/* ================================================
   RAGBRIX — Scroll Animations
   IntersectionObserver-based reveals with stagger
   ================================================ */

(function() {
  'use strict';

  /* ================================================
     Scroll Reveal Observer
     ================================================ */
  function initScrollReveal() {
    const revealElements = document.querySelectorAll(
      '.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-blur'
    );

    if (revealElements.length === 0) return;

    // Check for reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealElements.forEach(el => el.classList.add('active'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target); // Only animate once
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
  }

  /* ================================================
     Stagger Animation for Grids
     Automatically adds stagger delays to grid children
     ================================================ */
  function initStaggerAnimations() {
    const grids = document.querySelectorAll(
      '.services-grid, .features-grid, .portfolio-grid, .tech-grid, ' +
      '.testimonials-grid, .pricing-grid, .case-studies-grid, .blog-grid, ' +
      '.industries-grid'
    );

    grids.forEach(grid => {
      const children = grid.children;
      Array.from(children).forEach((child, index) => {
        if (child.classList.contains('reveal') ||
            child.classList.contains('reveal-scale') ||
            child.classList.contains('reveal-blur')) {
          child.style.transitionDelay = (index * 0.1) + 's';
        }
      });
    });
  }

  /* ================================================
     Parallax Effect (subtle)
     Applied to hero video and background glows
     ================================================ */
  function initParallax() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const heroVideo = document.querySelector('.hero-video-wrapper');
    
    let ticking = false;

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrollY = window.scrollY;

          // Parallax on hero video
          if (heroVideo && scrollY < window.innerHeight) {
            heroVideo.style.transform = `translateY(${scrollY * 0.15}px)`;
          }

          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ================================================
     Counter Animation for Case Study Metrics
     ================================================ */
  function initCounterAnimation() {
    const counters = document.querySelectorAll('.case-study-metric');
    
    if (counters.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
  }

  function animateCounter(element) {
    const text = element.textContent;
    const match = text.match(/(\d+)/);
    
    if (!match) return;

    const target = parseInt(match[0]);
    const suffix = text.replace(match[0], '').trim();
    const prefix = text.substring(0, text.indexOf(match[0]));
    const duration = 1500;
    const start = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - start;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);

      element.textContent = prefix + current + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = text; // Restore original text
      }
    }

    requestAnimationFrame(update);
  }

  /* ================================================
     Boot
     ================================================ */
  function init() {
    initScrollReveal();
    initStaggerAnimations();
    initParallax();
    initCounterAnimation();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
