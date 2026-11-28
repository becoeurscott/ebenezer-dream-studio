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
  if (document.querySelector('link[href$="css/style.css"]')) initMotion();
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

/* ============================================
   MOTION — recreates the Ekon/Framer template animations
   ============================================ */
function initMotion() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  initRollLabels();
  initContactButton();
  initTypingLoop(reduce);
  initPennant();
  if (reduce) return;
  initBlurReveal();
  initManifestoFill();
  initHeroParallax();
  initWorksTicker();
  initFooterTicker();
}

/* Split the text inside el into word spans (keeps <br>, <sup>, icons); returns the spans */
function splitWords(el, cls) {
  const spans = [];
  const walk = node => {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === 3) {
        const parts = child.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const span = document.createElement('span');
          span.className = cls;
          span.textContent = part;
          frag.appendChild(span);
          spans.push(span);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && !['BR', 'SUP', 'I', 'SVG'].includes(child.tagName.toUpperCase())) {
        walk(child);
      }
    });
  };
  walk(el);
  return spans;
}

/* Button / nav label rolls up on hover */
function initRollLabels() {
  document.querySelectorAll('.btn, .nav-links a').forEach(el => {
    const textNode = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
    if (!textNode) return;
    const label = textNode.textContent.trim();
    const roll = document.createElement('span');
    roll.className = 'roll';
    roll.innerHTML = '<span></span><span aria-hidden="true"></span>';
    roll.children[0].textContent = label;
    roll.children[1].textContent = label;
    textNode.replaceWith(roll);
  });
}

/* Contact button with hover card (after the "Contact Button" Framer component).
   Added to the nav on every page; paths are resolved from main.js's own URL. */
function initContactButton() {
  const actions = document.querySelector('.nav-actions');
  if (!actions || actions.querySelector('.contact-pop')) return;
  const script = document.querySelector('script[src$="js/main.js"]');
  const base = script ? script.getAttribute('src').replace(/js\/main\.js$/, '') : '';
  const EMAIL = 'contact@ebenezerdreamstudio.com';
  const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';
  const badge = '<svg class="cp-badge" viewBox="0 0 29 29" aria-hidden="true"><path d="M18.38 0 20.749 3.666 25.113 3.88 25.334 8.244 29 10.613 27.011 14.5 29 18.38 25.334 20.749 25.12 25.113 20.756 25.334 18.387 29 14.5 27.011 10.62 29 8.251 25.334 3.887 25.12 3.666 20.756 0 18.387 1.989 14.5 0 10.62 3.666 8.251 3.88 3.887 8.244 3.666 10.613 0 14.5 1.989Z" fill="#000"/><path transform="translate(8.2 9.85)" d="M4.481 9.308 0 4.826 1.464 3.363 4.509 6.401 11.11 0 12.553 1.485Z" fill="#fff"/></svg>';

  const pop = document.createElement('div');
  pop.className = 'contact-pop';
  pop.innerHTML = `
    <a class="contact-pop-btn" href="mailto:${EMAIL}" aria-haspopup="true">
      <span class="roll"><span>Contact</span><span aria-hidden="true">Let's Talk</span></span>${arrow}
    </a>
    <div class="contact-pop-card" role="group" aria-label="Contact Ebenezer Dream Studio">
      <div class="cp-top">
        <div class="cp-avatar"><img src="${base}assets/images/about-portrait.jpg" alt="" loading="lazy">${badge}</div>
        <div class="cp-who">
          <p class="cp-name"><span class="cp-dot" aria-hidden="true"></span>Ebenezer Dream Studio</p>
          <p class="cp-role">App Development Studio</p>
        </div>
      </div>
      <div class="cp-mail"><span>Email</span><a href="mailto:${EMAIL}">${EMAIL}</a></div>
      <a class="cp-cta" href="${base}index.html#contact">Start a project ${arrow}</a>
    </div>`;
  actions.insertBefore(pop, actions.firstChild);

  // Touch screens have no hover: the first tap opens the card instead of mailing
  const btn = pop.querySelector('.contact-pop-btn');
  btn.addEventListener('click', e => {
    if (window.matchMedia('(hover: none)').matches && !pop.classList.contains('open')) {
      e.preventDefault();
      pop.classList.add('open');
    }
  });
  document.addEventListener('click', e => { if (!pop.contains(e.target)) pop.classList.remove('open'); });
  pop.addEventListener('keydown', e => { if (e.key === 'Escape') { pop.classList.remove('open'); btn.blur(); } });
}

/* Typing loop (after the TypingLoopText Framer component by Joviseo):
   types each phrase after a fixed prefix, pauses, deletes it, moves on. */
function initTypingLoop(reduce) {
  const TYPE = 70, DELETE = 40, PAUSE = 1500, NEXT = 250;
  document.querySelectorAll('.typing-loop').forEach(el => {
    const prefix = el.dataset.typingPrefix || '';
    let phrases;
    try { phrases = JSON.parse(el.dataset.typingPhrases || '[]').filter(Boolean); } catch (e) { phrases = []; }
    if (!phrases.length) return;
    const chars = phrases.map(p => Array.from(p));
    const longest = phrases.reduce((a, b) => (Array.from(b).length > Array.from(a).length ? b : a));

    el.textContent = '';
    const sr = document.createElement('span');
    sr.className = 'tl-sr';
    sr.textContent = prefix + phrases[0];
    const ghost = document.createElement('span');
    ghost.className = 'tl-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.textContent = prefix + longest + '|';
    const line = document.createElement('span');
    line.setAttribute('aria-hidden', 'true');
    const typed = document.createElement('span');
    typed.className = 'tl-typed';
    const cursor = document.createElement('span');
    cursor.className = 'tl-cursor';
    cursor.textContent = '|';
    line.append(prefix, typed, cursor);
    el.append(sr, ghost, line);

    if (reduce) { typed.textContent = phrases[0]; return; }

    let index = 0, count = 0, deleting = false;
    const step = () => {
      const phrase = chars[index];
      let delay = TYPE;
      if (!deleting && count < phrase.length) {
        count++;
      } else if (!deleting) {
        deleting = true; delay = PAUSE;
      } else if (count > 0) {
        count--; delay = DELETE;
      } else {
        deleting = false; index = (index + 1) % chars.length; delay = NEXT;
        sr.textContent = prefix + phrases[index];
      }
      typed.textContent = phrase.slice(0, count).join('');
      setTimeout(step, delay);
    };
    // Start typing once the line scrolls into view
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { io.disconnect(); step(); }
    });
    io.observe(el);
  });
}

/* Pennant testimonials (after the Pennant Framer component):
   one testimonial is open as a card, the rest fold into pill tabs.
   Markup per testimonial:
   <figure class="pn-item" style="--pn-bg:#E9E2D4;--pn-ink:#16130F" data-rating="5">
     <blockquote>Quote</blockquote>
     <figcaption data-role="Job title" data-photo="assets/images/…">Name</figcaption>
   </figure> */
function initPennant() {
  const MARK = 'M0 20.5V12C0 5.4 3.6 1.3 10.2 0l1.3 2.6C7.9 3.8 6 6.3 5.8 9.6H11v10.9H0zm15 0V12c0-6.6 3.6-10.7 10.2-12l1.3 2.6c-3.6 1.2-5.5 3.7-5.7 7H26v10.9H15z';
  const star = (() => {
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const r = k % 2 === 0 ? 6 : 6 * 0.46, a = -Math.PI / 2 + k * Math.PI / 5;
      pts.push(`${(6 + Math.cos(a) * r).toFixed(2)},${(6.4 + Math.sin(a) * r).toFixed(2)}`);
    }
    return pts.join(' ');
  })();
  const pad2 = n => (n < 10 ? `0${n}` : `${n}`);
  const initials = n => (n || '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  const face = (cls, name, photo) => {
    const el = document.createElement('div');
    el.className = cls;
    el.textContent = initials(name);
    if (photo) {
      const img = document.createElement('img');
      img.src = photo; img.alt = ''; img.loading = 'lazy';
      img.addEventListener('error', () => img.remove());
      el.appendChild(img);
    }
    return el;
  };

  document.querySelectorAll('.pennant').forEach(root => {
    const items = [...root.querySelectorAll('.pn-item')];
    const n = items.length;
    if (!n) return;
    root.setAttribute('role', 'tablist');
    root.setAttribute('aria-label', root.dataset.label || 'Testimonials');

    items.forEach((item, i) => {
      const quote = item.querySelector('blockquote');
      const cap = item.querySelector('figcaption');
      const name = cap ? cap.textContent.trim() : '';
      const role = cap ? cap.dataset.role || '' : '';
      const photo = cap ? cap.dataset.photo || '' : '';
      const rating = Math.max(0, Math.min(5, Math.round(Number(item.dataset.rating || 0))));

      const card = document.createElement('div');
      card.className = 'pn-card';
      card.innerHTML = `<div class="pn-head"><svg class="pn-mark" viewBox="0 0 26 21" aria-hidden="true"><path d="${MARK}"/></svg><span class="pn-count">${pad2(i + 1)} / ${pad2(n)}</span></div>`;
      if (quote) { quote.classList.add('pn-quote'); card.appendChild(quote); }
      const foot = document.createElement('div');
      foot.className = 'pn-foot';
      foot.innerHTML = '<div class="pn-rule"></div>';
      foot.appendChild(face('pn-face', name, photo));
      const who = document.createElement('div');
      who.className = 'pn-who';
      who.innerHTML = '<div class="pn-name"></div><div class="pn-role"></div>';
      who.children[0].textContent = name;
      who.children[1].textContent = role;
      foot.appendChild(who);
      if (rating) {
        const stars = document.createElement('div');
        stars.className = 'pn-stars';
        stars.setAttribute('role', 'img');
        stars.setAttribute('aria-label', `${rating} out of 5 stars`);
        for (let k = 0; k < 5; k++) {
          stars.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 12 12" class="${k < rating ? '' : 'off'}" style="--k:${k}" aria-hidden="true"><polygon points="${star}"/></svg>`);
        }
        foot.appendChild(stars);
      }
      card.appendChild(foot);

      const tab = document.createElement('div');
      tab.className = 'pn-tab';
      tab.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.className = 'pn-tab-label';
      label.textContent = name;
      tab.append(label, face('pn-dot', name, photo));

      item.textContent = '';
      item.append(card, tab);
      item.setAttribute('role', 'tab');
      item.setAttribute('aria-label', name);
    });

    let on = Math.min(n - 1, Math.max(0, Number(root.dataset.start || 1) - 1));
    const render = was => {
      items.forEach((item, i) => {
        const active = i === on;
        if (was !== undefined && (i === on || i === was)) item.classList.toggle('pin-right', i === on ? on > was : was > on);
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', active ? 'true' : 'false');
        item.tabIndex = active ? 0 : -1;
        item.querySelector('.pn-card').setAttribute('aria-hidden', active ? 'false' : 'true');
      });
    };
    const open = (i, focus) => {
      if (i === on) return;
      const was = on;
      on = i;
      render(was);
      if (focus) items[on].focus();
    };
    render();

    items.forEach((item, i) => item.addEventListener('click', () => open(i)));
    // Open on hover where a mouse is used (the component's "Open on: Hover" mode)
    if (root.dataset.trigger !== 'click' && window.matchMedia('(hover: hover)').matches) {
      items.forEach((item, i) => item.addEventListener('mouseenter', () => open(i)));
    }
    // Entrance: tabs and card rise in one after another when scrolled into view
    items.forEach((item, i) => item.style.setProperty('--pn-i', i));
    root.classList.add('pn-pre');
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      root.classList.add('pn-in');
      io.disconnect();
    }, { threshold: 0.2 });
    io.observe(root);
    root.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); open((on + 1) % n, true); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); open((on - 1 + n) % n, true); }
    });

    // Width of the open card = row width minus the folded tabs
    const size = () => {
      const w = root.clientWidth;
      const tab = parseFloat(getComputedStyle(root).getPropertyValue('--tab')) || 48;
      const gap = parseFloat(getComputedStyle(root).getPropertyValue('--gap')) || 4;
      root.style.setProperty('--pn-open', `${Math.max(tab, w - (n - 1) * (tab + gap))}px`);
    };
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(root);
    else window.addEventListener('resize', size);
  });
}

/* Headings blur in word by word when they enter the viewport */
function initBlurReveal() {
  const targets = document.querySelectorAll('.section-title, .service-row-title, .cta-title, .page-hero h1, .detail-hero h1');
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.2 });
  targets.forEach(el => {
    splitWords(el, 'bw').forEach((w, i) => w.style.setProperty('--i', i));
    el.classList.add('blur-reveal');
    io.observe(el);
  });
}

/* Manifesto words light up as the paragraph scrolls through the viewport */
function initManifestoFill() {
  const el = document.querySelector('.manifesto');
  if (!el) return;
  el.classList.remove('fade-in');
  const words = splitWords(el, 'mw');
  let ticking = false;
  const update = () => {
    ticking = false;
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const lit = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < lit));
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/* Hero photo drifts slower than the page */
function initHeroParallax() {
  const hero = document.querySelector('.hero');
  const media = document.querySelector('.hero-media');
  if (!hero || !media) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    if (y > hero.offsetHeight) return;
    media.style.transform = `translate3d(0, ${y * 0.3}px, 0)`;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
}

/* Works rail becomes an endless, draggable ticker */
function initWorksTicker() {
  const rail = document.querySelector('.works-rail');
  if (!rail) return;
  const tiles = [...rail.querySelectorAll('.work-tile')];
  if (!tiles.length) return;
  tiles.forEach(t => t.classList.remove('fade-in', 'fade-in-delay-1', 'fade-in-delay-2', 'fade-in-delay-3', 'fade-in-delay-4'));
  const track = document.createElement('div');
  track.className = 'works-track';
  tiles.forEach(t => track.appendChild(t));
  const copies = 3; // enough to cover wide screens
  for (let c = 0; c < copies; c++) {
    tiles.forEach(t => {
      const clone = t.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.tabIndex = -1;
      track.appendChild(clone);
    });
  }
  rail.appendChild(track);
  rail.classList.add('is-ticker', 'fade-in');
  const io = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) { rail.classList.add('visible'); io.disconnect(); }
  }, { threshold: 0.1 });
  io.observe(rail);

  let offset = 0, last = performance.now(), hover = false, dragging = false, startX = 0, startOffset = 0, moved = 0;
  const speed = 40; // px per second, like the template
  const measure = () => track.scrollWidth / (copies + 1);
  let loopWidth = measure();
  window.addEventListener('resize', () => { loopWidth = measure(); });
  window.addEventListener('load', () => { loopWidth = measure(); });
  const wrap = () => {
    if (!loopWidth) return;
    while (offset <= -loopWidth) offset += loopWidth;
    while (offset > 0) offset -= loopWidth;
  };
  const frame = now => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!dragging && !hover) offset -= speed * dt;
    wrap();
    track.style.transform = `translate3d(${offset}px, 0, 0)`;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  rail.addEventListener('mouseenter', () => { hover = true; });
  rail.addEventListener('mouseleave', () => { hover = false; });
  rail.addEventListener('pointerdown', e => {
    dragging = true; moved = 0; startX = e.clientX; startOffset = offset;
    rail.classList.add('dragging');
  });
  window.addEventListener('pointermove', e => {
    if (!dragging) return;
    moved = Math.abs(e.clientX - startX);
    offset = startOffset + (e.clientX - startX);
  });
  const end = () => { dragging = false; rail.classList.remove('dragging'); };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
  // A drag should not open the tile underneath
  rail.addEventListener('click', e => { if (moved > 5) { e.preventDefault(); moved = 0; } }, true);
  rail.addEventListener('dragstart', e => e.preventDefault());
}

/* Giant footer wordmark scrolls as a banner */
function initFooterTicker() {
  const giant = document.querySelector('.footer-giant');
  if (!giant) return;
  const text = giant.textContent.trim();
  const track = document.createElement('div');
  track.className = 'footer-giant-track';
  for (let i = 0; i < 4; i++) {
    const s = document.createElement('span');
    s.textContent = text;
    track.appendChild(s);
  }
  giant.textContent = '';
  giant.appendChild(track);
  giant.classList.add('is-ticker');
}
