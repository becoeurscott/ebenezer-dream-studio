/* ============================================
   EBENEZER DREAM STUDIO — Main JavaScript
   Navigation, Clock, Animations, Interactions
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initClock();
  initNavigation();
  initScrollAnimations();
  initSmoothScroll();
  initActiveNavLinks();
});

/* --- Live clock + year (hero / footer meta) --- */
function initClock() {
  const clocks = document.querySelectorAll('[data-clock]');
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
  if (!clocks.length) return;
  const fmt = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const tick = () => { const t = fmt.format(new Date()); clocks.forEach(el => { el.textContent = t; }); };
  tick();
  setInterval(tick, 1000);
}

/* --- Navigation --- */
function initNavigation() {
  const nav = document.querySelector('.nav');
  const hamburger = document.querySelector('.nav-hamburger');
  const mobileNav = document.querySelector('.nav-mobile');

  // Scroll effect on nav
  if (nav) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 10) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    }, { passive: true });
  }

  // Hamburger toggle
  if (hamburger && mobileNav) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileNav.classList.toggle('active');
      document.body.style.overflow = mobileNav.classList.contains('active') ? 'hidden' : '';
    });

    // Close mobile nav on link click
    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileNav.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }
}

/* --- Scroll Animations (Intersection Observer) --- */
function initScrollAnimations() {
  const elements = document.querySelectorAll('.fade-in');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  elements.forEach(el => observer.observe(el));
}

/* --- Smooth Scroll for Anchor Links --- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#' || !href) return;
      try {
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        
        const navHeight = document.querySelector('.nav')?.offsetHeight || 72;
        const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight;
        
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      } catch (err) {
        // Silently catch invalid selector errors
      }
    });
  });
}

/* --- Active Nav Link Highlighting --- */
function initActiveNavLinks() {
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('.nav-links a, .nav-mobile a');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;
    
    // Normalize both paths
    const linkPath = new URL(href, window.location.origin).pathname;
    
    if (currentPath === linkPath || 
        (currentPath.endsWith('/') && linkPath === currentPath + 'index.html') ||
        (currentPath.includes(href.replace('.html', '')) && href !== 'index.html' && href !== '/')) {
      link.classList.add('active');
    }
  });
}
