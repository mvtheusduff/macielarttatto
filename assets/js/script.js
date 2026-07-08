(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const header = document.getElementById('siteHeader');
  const scrollProgress = document.getElementById('scrollProgress');
  const floatWhatsapp = document.getElementById('floatWhatsapp');
  const hero = document.querySelector('.hero');
  const navLinks = document.querySelectorAll('nav.main-nav a[href^="#"]');
  const sections = Array.from(navLinks)
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  // Tag repeating grid items so they cascade in individually instead of as one block
  const staggerGroups = ['.diff-grid > .diff-item', '.about-list > li'];
  staggerGroups.forEach(selector => {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${(i % 8) * 70}ms`;
    });
  });

  let ticking = false;

  function onScroll() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    header.classList.toggle('scrolled', scrollY > 20);

    if (scrollProgress) {
      const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
      scrollProgress.style.width = progress + '%';
    }

    if (hero && !prefersReducedMotion) {
      const heroHeight = hero.offsetHeight;
      const parallax = Math.min(scrollY, heroHeight) * 0.15;
      hero.style.setProperty('--parallax', parallax + 'px');
    }

    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  // Mobile menu toggle
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('open');
  });
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      mobileMenu.classList.remove('open');
    });
  });

  // Reveal on scroll
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  // Active nav link highlighting
  if (sections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const link = document.querySelector(`nav.main-nav a[href="#${entry.target.id}"]`);
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach(l => l.classList.remove('active'));
          link.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(section => navObserver.observe(section));
  }

  // Animated counters for hero stats
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const animateCounter = (el) => {
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      if (prefersReducedMotion) {
        el.textContent = target + suffix;
        return;
      }
      const duration = 1200;
      const start = performance.now();
      const step = (now) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(el => counterObserver.observe(el));
  }

  // Hide WhatsApp button only once the footer comes into view
  const footer = document.querySelector('footer');
  if (footer && floatWhatsapp) {
    const footerObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        floatWhatsapp.classList.toggle('hidden', entry.isIntersecting);
      });
    }, { threshold: 0.1 });
    footerObserver.observe(footer);
  }

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Drag-to-scroll photo sliders (portfolio, coberturas, reformas...)
  document.querySelectorAll('.slider-track').forEach((sliderTrack) => {
    let isDown = false;
    let startX = 0;
    let startScroll = 0;
    let moved = false;

    const dragStart = (x) => {
      isDown = true;
      moved = false;
      startX = x;
      startScroll = sliderTrack.scrollLeft;
      sliderTrack.classList.add('dragging');
    };
    const dragMove = (x) => {
      if (!isDown) return;
      const delta = x - startX;
      if (Math.abs(delta) > 4) moved = true;
      sliderTrack.scrollLeft = startScroll - delta;
    };
    const dragEnd = () => {
      isDown = false;
      sliderTrack.classList.remove('dragging');
    };

    sliderTrack.addEventListener('mousedown', (e) => { dragStart(e.pageX); e.preventDefault(); });
    window.addEventListener('mousemove', (e) => dragMove(e.pageX));
    window.addEventListener('mouseup', dragEnd);

    sliderTrack.addEventListener('touchstart', (e) => dragStart(e.touches[0].pageX), { passive: true });
    sliderTrack.addEventListener('touchmove', (e) => dragMove(e.touches[0].pageX), { passive: true });
    sliderTrack.addEventListener('touchend', dragEnd);

    // Prevent image click/drag ghosting from interrupting the drag gesture
    sliderTrack.addEventListener('click', (e) => { if (moved) e.preventDefault(); }, true);
    sliderTrack.querySelectorAll('img').forEach(img => img.addEventListener('dragstart', (e) => e.preventDefault()));
  });
})();
