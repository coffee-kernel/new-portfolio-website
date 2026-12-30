/* =========================================================
   Portfolio — main.js
   Vanilla JS: theme toggle, mobile nav, scroll reveal,
   typing effect, dynamic project fetch, contact form handling.
   No external dependencies.
   ========================================================= */

(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Theme toggle (persisted in localStorage) ---------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('portfolio-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    localStorage.setItem('portfolio-theme', theme);
  }
  applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));

  themeToggle?.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    applyTheme(current === 'light' ? 'dark' : 'light');
  });

  /* ---------- Header state, scroll progress & timeline fill (rAF-throttled) ---------- */
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgress');
  const timeline = document.querySelector('[data-timeline]');
  let lastY = window.scrollY;
  let scrollTicking = false;

  const updateOnScroll = () => {
    const y = window.scrollY;
    const navOpen = document.getElementById('navLinks')?.classList.contains('open');
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle('scrolled', y > 12);

    const delta = y - lastY;
    if (Math.abs(delta) > 4) {
      if (delta > 0 && y > 160 && !navOpen) header.classList.add('hidden');
      else if (delta < 0) header.classList.remove('hidden');
      lastY = y;
    }

    if (progressBar) {
      progressBar.style.setProperty('--progress', maxScroll > 0 ? (y / maxScroll).toFixed(4) : '0');
    }

    if (timeline) {
      const rect = timeline.getBoundingClientRect();
      const p = (window.innerHeight * 0.6 - rect.top) / rect.height;
      timeline.style.setProperty('--tl', Math.min(1, Math.max(0, p)).toFixed(3));
    }
    scrollTicking = false;
  };
  document.addEventListener(
    'scroll',
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(updateOnScroll);
    },
    { passive: true }
  );
  header.addEventListener('focusin', () => header.classList.remove('hidden'));
  updateOnScroll();

  /* ---------- Mobile nav toggle ---------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  navToggle?.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  document.querySelectorAll('[data-nav]').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Active nav link highlighting on scroll ---------- */
  const sections = document.querySelectorAll('main section[id]');
  const navItems = document.querySelectorAll('.nav-link');

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navItems.forEach((item) => {
            item.classList.toggle('active', item.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
  );
  sections.forEach((section) => sectionObserver.observe(section));

  /* ---------- Scroll-reveal with staggered children ---------- */
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    group.querySelectorAll(':scope > .reveal').forEach((el, i) => {
      el.dataset.delay = String(i * 90);
    });
  });

  const revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion) {
    revealEls.forEach((el) => el.classList.add('in-view'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          if (el.dataset.delay) {
            el.style.transitionDelay = `${el.dataset.delay}ms`;
            el.addEventListener('transitionend', () => (el.style.transitionDelay = ''), { once: true });
          }
          el.classList.add('in-view');
          obs.unobserve(el);
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Animated stat counters ---------- */
  const statEls = document.querySelectorAll('[data-count]');
  const statObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'), 10) || 0;
        const duration = 1200;
        const start = performance.now();

        function tick(now) {
          const progress = Math.min((now - start) / duration, 1);
          el.textContent = Math.floor(progress * target);
          if (progress < 1) requestAnimationFrame(tick);
          else el.textContent = target;
        }
        requestAnimationFrame(tick);
        obs.unobserve(el);
      });
    },
    { threshold: 0.6 }
  );
  statEls.forEach((el) => statObserver.observe(el));

  /* ---------- Hero typing effect ---------- */
  const typedTextEl = document.getElementById('typedText');
  const phrases = [
    'Full Stack LLM Development Analyst',
    'Angular & .NET Engineer',
    'Python Developer',
    'AI-Enabled App Builder',
    'CI/CD & Cloud Enthusiast',
  ];

  if (typedTextEl && reduceMotion) {
    typedTextEl.textContent = phrases[0];
  } else if (typedTextEl) {
    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function typeLoop() {
      const current = phrases[phraseIndex];
      if (!deleting) {
        charIndex++;
        typedTextEl.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(typeLoop, 1400);
          return;
        }
      } else {
        charIndex--;
        typedTextEl.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
        }
      }
      setTimeout(typeLoop, deleting ? 35 : 65);
    }
    typeLoop();
  }

  /* ---------- Cursor glow (desktop only, decorative) ---------- */
  const cursorGlow = document.querySelector('.cursor-glow');
  if (cursorGlow && window.matchMedia('(min-width: 900px)').matches) {
    document.addEventListener('mousemove', (e) => {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    });
  }

  /* ---------- Fetch & render projects from the serverless API ---------- */
  const projectsGrid = document.getElementById('projectsGrid');

  async function loadProjects() {
    try {
      const res = await fetch('/api/projects');
      if (!res.ok) throw new Error(`Request failed with ${res.status}`);
      const data = await res.json();
      renderProjects(data.projects || []);
    } catch (err) {
      console.error('Failed to load projects:', err);
      renderProjectsFallback();
    }
  }

  function renderProjects(projects) {
    if (!projectsGrid) return;
    if (!projects.length) return renderProjectsFallback();

    projectsGrid.innerHTML = projects
      .map(
        (p) => `
        <article class="project-card">
          <div class="project-thumb">${escapeHtml(initials(p.title))}</div>
          <div class="project-body">
            <h3>${escapeHtml(p.title)}</h3>
            <p>${escapeHtml(p.description)}</p>
            <div class="project-tags">
              ${(p.tags || []).map((t) => `<span>${escapeHtml(t)}</span>`).join('')}
            </div>
            <div class="project-links">
              ${p.liveUrl ? `<a href="${escapeAttr(p.liveUrl)}" target="_blank" rel="noopener">Live ↗</a>` : ''}
              ${p.repoUrl ? `<a href="${escapeAttr(p.repoUrl)}" target="_blank" rel="noopener">Code ↗</a>` : ''}
            </div>
          </div>
        </article>`
      )
      .join('');
  }

  function renderProjectsFallback() {
    if (!projectsGrid) return;
    projectsGrid.innerHTML = `<p style="grid-column: 1/-1; text-align:center;">Projects will appear here once the API is deployed. Edit <code>data/projects.json</code> to customize them.</p>`;
  }

  function initials(title) {
    return title
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  }
  function escapeHtml(str = '') {
    return str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function escapeAttr(str = '') {
    return escapeHtml(str);
  }

  loadProjects();

  /* ---------- Contact form submission ---------- */
  const contactForm = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const formStatus = document.getElementById('formStatus');

  contactForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    formStatus.textContent = '';
    formStatus.className = 'form-status';

    const formData = new FormData(contactForm);
    const payload = Object.fromEntries(formData.entries());

    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Something went wrong.');

      formStatus.textContent = "Thanks! Your message has been sent — I'll get back to you soon.";
      formStatus.classList.add('success');
      contactForm.reset();
    } catch (err) {
      formStatus.textContent = err.message || 'Unable to send message. Please try again later.';
      formStatus.classList.add('error');
    } finally {
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;
    }
  });

  /* ---------- Magnetic buttons & pointer spotlight / 3D tilt on cards ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.25;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.25;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });

    // Cards rendered later (projects) are covered by delegation on document.
    const SPOTLIGHT_SELECTOR = '.stat-card, .skill-card, .contact-form, .project-card';
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest?.(SPOTLIGHT_SELECTOR);
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
      if (card.classList.contains('project-card')) {
        card.style.setProperty('--ry', `${(x / r.width - 0.5) * 12}deg`);
        card.style.setProperty('--rx', `${(0.5 - y / r.height) * 12}deg`);
      }
    });
    document.addEventListener('pointerout', (e) => {
      const card = e.target.closest?.('.project-card');
      if (card && !card.contains(e.relatedTarget)) {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      }
    });
  }

  /* ---------- Misc ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
