/* ============================================================
   WARUNG RASA BALI — script.js
   ============================================================ */

(function () {
  'use strict';

  /* ─── DOM REFS ─── */
  const navbar    = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navMenu   = document.getElementById('navMenu');
  const stickyCta = document.getElementById('stickyCta');
  const menuTabs  = document.querySelectorAll('.menu-tab');
  const menuCats  = document.querySelectorAll('.menu-category');
  const menuItems = document.querySelectorAll('.menu-item');
  const menuDivs  = document.querySelectorAll('.menu-divider');
  const testiTrack= document.getElementById('testiTrack');
  const testiDots = document.querySelectorAll('.testi-dot');
  const navLinks  = document.querySelectorAll('.navbar__link');
  const revealEls = document.querySelectorAll('.reveal');
  const sections  = document.querySelectorAll('section[id]');

  /* ─── 1. NAVBAR SCROLL BEHAVIOUR ─── */
  function onScroll() {
    const y = window.scrollY;

    // Navbar style
    if (y > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Sticky CTA
    if (y > 400) {
      stickyCta.classList.add('visible');
    } else {
      stickyCta.classList.remove('visible');
    }

    // Active nav link (section highlight)
    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      if (y >= top) current = sec.getAttribute('id');
    });
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });

    // Scroll reveal
    revealEls.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 80) {
        el.classList.add('visible');
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  // Trigger once on load
  onScroll();

  /* ─── 2. SMOOTH SCROLL for all anchor links ─── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = navbar.offsetHeight + 8;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
      // Close mobile menu
      navMenu.classList.remove('open');
      navToggle.classList.remove('active');
    });
  });

  /* ─── 3. MOBILE NAV TOGGLE ─── */
  navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('open');
    navToggle.classList.toggle('active');
  });

  // Close menu when clicking outside
  document.addEventListener('click', e => {
    if (!navbar.contains(e.target)) {
      navMenu.classList.remove('open');
      navToggle.classList.remove('active');
    }
  });

  /* ─── 4. MENU FILTER ─── */
  menuTabs.forEach(tab => {
    tab.addEventListener('click', function () {
      const cat = this.dataset.cat;

      // Active tab state
      menuTabs.forEach(t => t.classList.remove('active'));
      this.classList.add('active');

      if (cat === 'semua') {
        // Show everything
        menuCats.forEach(c => c.classList.remove('hidden'));
        menuItems.forEach(i => i.classList.remove('filtered-out'));
        menuDivs.forEach(d => d.style.display = '');
      } else {
        // Hide categories that don't match
        menuCats.forEach(c => {
          if (c.dataset.cat === cat) {
            c.classList.remove('hidden');
          } else {
            c.classList.add('hidden');
          }
        });
        // Show/hide individual items
        menuItems.forEach(item => {
          if (item.dataset.cat === cat) {
            item.classList.remove('filtered-out');
          } else {
            item.classList.add('filtered-out');
          }
        });
        // Hide all dividers when filtering
        menuDivs.forEach(d => d.style.display = 'none');
      }

      // Re-trigger reveal for visible items
      setTimeout(() => {
        document.querySelectorAll('.menu-item:not(.filtered-out).reveal').forEach(el => {
          el.classList.add('visible');
        });
      }, 50);
    });
  });

  /* ─── 5. TESTIMONIAL CAROUSEL ─── */
  let testiCurrent = 0;
  const testiCards = document.querySelectorAll('.testi-card');
  const totalTesti = testiCards.length;
  let autoSlideTimer;
  let isMobile = window.innerWidth <= 600;

  function getVisibleCount() {
    return window.innerWidth <= 600 ? 1 : 2;
  }

  function slideTo(idx) {
    const visible = getVisibleCount();
    const max = totalTesti - visible;
    testiCurrent = Math.max(0, Math.min(idx, max));

    const cardWidth = testiTrack.parentElement.offsetWidth;
    const gap = 24; // 1.5rem
    const slideWidth = (cardWidth + gap) / visible;
    testiTrack.style.transform = `translateX(-${testiCurrent * slideWidth}px)`;

    testiDots.forEach((dot, i) => {
      dot.classList.toggle('active', i === testiCurrent);
    });
  }

  testiDots.forEach(dot => {
    dot.addEventListener('click', function () {
      clearInterval(autoSlideTimer);
      slideTo(parseInt(this.dataset.idx));
      startAutoSlide();
    });
  });

  function startAutoSlide() {
    autoSlideTimer = setInterval(() => {
      const visible = getVisibleCount();
      const max = totalTesti - visible;
      const next = testiCurrent >= max ? 0 : testiCurrent + 1;
      slideTo(next);
    }, 4000);
  }

  startAutoSlide();

  // Touch/swipe support for carousel
  let touchStartX = 0;
  testiTrack.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  testiTrack.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    clearInterval(autoSlideTimer);
    if (Math.abs(dx) > 40) {
      slideTo(dx < 0 ? testiCurrent + 1 : testiCurrent - 1);
    }
    startAutoSlide();
  }, { passive: true });

  window.addEventListener('resize', () => {
    isMobile = window.innerWidth <= 600;
    slideTo(testiCurrent); // Recalc positions
  });

  /* ─── 6. GALLERY — lazy fade ─── */
  const galeriItems = document.querySelectorAll('.galeri__item');
  const galObs = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, i * 100);
        galObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  galeriItems.forEach(item => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(20px)';
    item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    galObs.observe(item);
  });

  /* ─── 7. STAGGERED REVEAL for menu items ─── */
  const menuRevealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const siblings = Array.from(entry.target.closest('.menu-items')?.children ?? []);
        const idx = siblings.indexOf(entry.target);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, idx * 120);
        menuRevealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.menu-item.reveal').forEach(el => menuRevealObs.observe(el));

  /* ─── 8. ORNAMENT subtle parallax on hero ─── */
  const heroOrnaments = document.querySelectorAll('.hero__ornament');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    heroOrnaments.forEach((o, i) => {
      const dir = i % 2 === 0 ? 1 : -1;
      o.style.transform = `translateY(${y * 0.12 * dir}px)`;
    });
  }, { passive: true });

  /* ─── 9. ACTIVE nav link highlight on load ─── */
  // Ensure home is highlighted initially
  if (window.scrollY < 100) {
    navLinks.forEach(l => l.classList.remove('active'));
    const homeLink = document.querySelector('.navbar__link[href="#home"]');
    if (homeLink) homeLink.classList.add('active');
  }

  /* ─── 10. PRELOAD hero image for smooth zoom ─── */
  const heroImg = document.querySelector('.hero__img');
  if (heroImg && heroImg.complete) {
    heroImg.style.animationPlayState = 'running';
  } else if (heroImg) {
    heroImg.addEventListener('load', () => {
      heroImg.style.animationPlayState = 'running';
    });
  }

  console.log('%c✦ Warung Rasa Bali ✦', 'color:#d4af37;font-size:1.4rem;font-weight:bold;');
  console.log('%cCita Rasa Asli Pulau Dewata', 'color:#7f1d1d;font-size:0.9rem;');
})();
