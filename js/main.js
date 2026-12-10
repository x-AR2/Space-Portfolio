/* ==========================================================================
   Areej Raza Portfolio — Main Controller (Vanilla JS, 60fps GPU transforms)
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.PORTFOLIO_DATA;
  const SECTIONS = ['home', 'skills', 'projects', 'education', 'quote'];
  const ASTRONAUTS = [
    { src: 'assets/images/astro-home.png', alt: 'Astronaut sitting with laptop on Earth' },
    { src: 'assets/images/astro-skills.png', alt: 'Astronaut waving with laptop on Earth' },
    { src: 'assets/images/astro-projects.png', alt: 'Astronaut holding a gold coin on Earth' },
    { src: 'assets/images/astro-education.png', alt: 'Astronaut dabbing on Earth' },
    { src: 'assets/images/astro-skills.png', alt: 'Astronaut waving goodbye on Earth' }
  ];
  const EARTH_ANGLES = [-4.5, -2, 0.5, 3, 5.5];

  const state = {
    sectionIndex: 0,
    projectIndex: 0,
    eduIndex: 0,
    isContactOpen: false,
    isModalOpen: false,
    isTransitioning: false
  };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // DOM References
  const stage = document.getElementById('stage');
  const sectionEls = Array.from(document.querySelectorAll('.section'));
  const dotEls = Array.from(document.querySelectorAll('.section-dot'));
  const earthRotator = document.getElementById('earthRotator');
  const astronautImg = document.getElementById('astronautImg');
  const clickOpenBtn = document.getElementById('clickOpenBtn');

  const returnBtn = document.getElementById('returnBtn');
  const openContactBtn = document.getElementById('openContactBtn');
  const goBackBtn = document.getElementById('goBackBtn');
  const contactView = document.getElementById('contactView');
  const contactForm = document.getElementById('contactForm');
  const copyEmailBtn = document.getElementById('copyEmailBtn');

  const pressBtn = document.getElementById('pressBtn');
  const scrollBtn = document.getElementById('scrollBtn');

  const skillsRow1 = document.getElementById('skillsRow1');
  const skillsRow2 = document.getElementById('skillsRow2');
  const foldersRow = document.getElementById('foldersRow');
  const projPrevBtn = document.getElementById('projPrevBtn');
  const projNextBtn = document.getElementById('projNextBtn');

  const eduSlideCard = document.getElementById('eduSlideCard');
  const eduPrevBtn = document.getElementById('eduPrevBtn');
  const eduNextBtn = document.getElementById('eduNextBtn');

  const modalBackdrop = document.getElementById('earthModalBackdrop');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalTags = document.getElementById('modalTags');
  const modalActions = document.getElementById('modalActions');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  /* ------------------------------------------------------------------------
     Renderers
     ------------------------------------------------------------------------ */
  function renderSkills() {
    const allItems = [...DATA.skills, ...(DATA.tools || [])];
    const byName = Object.fromEntries(allItems.map((item) => [item.name, item]));

    const row1Names = [
      'Python', 'Java', 'C/C++', 'JavaScript', 'TypeScript', 'HTML',
      'CSS', 'React', 'Node.js', 'Tailwind', 'Flask', 'NiceGUI'
    ];
    const row2Names = [
      'Firebase', 'SQLite', 'Git', 'GitHub', 'Netlify', 'Vercel',
      'VS Code', 'Docker', 'Figma', 'Canva', 'Linux', 'Wireshark', 'Nmap'
    ];

    const renderChip = (item) => `
      <div class="skill-chip">
        ${item.svg}
        <span>${item.name}</span>
      </div>`;

    const buildMarquee = (container, names) => {
      if (!container) return;
      const chipsHtml = names.map((n) => renderChip(byName[n])).join('');
      container.innerHTML = `
        <div class="marquee-track">
          <div class="marquee-group">${chipsHtml}</div>
          <div class="marquee-group" aria-hidden="true">${chipsHtml}</div>
        </div>`;

      container.addEventListener('touchstart', () => container.classList.add('is-paused'), { passive: true });
      container.addEventListener('touchend', () => container.classList.remove('is-paused'), { passive: true });
      container.addEventListener('touchcancel', () => container.classList.remove('is-paused'), { passive: true });
    };

    buildMarquee(skillsRow1, row1Names);
    buildMarquee(skillsRow2, row2Names);
  }

  function renderProjects() {
    foldersRow.innerHTML = DATA.projects
      .map(
        (p, idx) => `
        <div
          class="folder-card ${idx === state.projectIndex ? 'is-focused' : ''}"
          role="option"
          tabindex="0"
          aria-selected="${idx === state.projectIndex}"
          data-proj-index="${idx}"
        >
          <div class="folder-icon">${p.iconSvg}</div>
          <div class="folder-title">${p.name}</div>
          <p class="folder-desc">${p.shortDesc}</p>
        </div>`
      )
      .join('');

    foldersRow.querySelectorAll('.folder-card').forEach((card) => {
      card.addEventListener('click', () => {
        const idx = Number(card.dataset.projIndex);
        if (idx === state.projectIndex) {
          openSectionModal();
        } else {
          state.projectIndex = idx;
          renderProjects();
        }
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.click();
        }
      });
    });
  }

  function renderEducationSlide() {
    const slide = DATA.educationSlides[state.eduIndex];
    const logosHtml = slide.logos.length
      ? `<div class="edu-logos-row">
          ${slide.logos
            .map(
              (l) => `
              <span class="edu-logo-pill" style="border-color: ${l.color}55">
                <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${l.color}"></span>
                ${l.name}
              </span>`
            )
            .join('')}
        </div>`
      : '';

    const chipsLabel = slide.id === 'education' ? "Things I've learnt" : 'Highlights';
    const chipsHtml = `
      <div class="edu-learnt-label">${chipsLabel}</div>
      <div class="edu-chips">
        ${slide.learnt.map((item) => `<span class="edu-chip">${item}</span>`).join('')}
      </div>`;

    const actionHtml = slide.action
      ? `<div style="margin-top:16px;">
          <a class="lilac-btn" href="${slide.action.href}" target="_blank" rel="noopener noreferrer">
            ${slide.action.label}
          </a>
        </div>`
      : '';

    eduSlideCard.innerHTML = `
      <h3 class="edu-slide-title">${slide.title}</h3>
      <p class="edu-slide-sub">${slide.subtitle}</p>
      ${logosHtml}
      ${chipsHtml}
      ${actionHtml}
    `;
  }

  /* ------------------------------------------------------------------------
     Section Navigation
     ------------------------------------------------------------------------ */
  function goToSection(nextIndex) {
    if (state.isContactOpen || state.isModalOpen || state.isTransitioning) return;
    const target = (nextIndex + SECTIONS.length) % SECTIONS.length;
    if (target === state.sectionIndex) return;

    const prevIndex = state.sectionIndex;
    const direction = target > prevIndex ? 'up' : 'down';
    state.sectionIndex = target;
    state.isTransitioning = true;

    const prevEl = sectionEls[prevIndex];
    const nextEl = sectionEls[target];

    prevEl.classList.remove('is-active');
    prevEl.classList.add(direction === 'up' ? 'is-exiting-up' : 'is-exiting-down');
    nextEl.classList.remove('is-exiting-up', 'is-exiting-down');
    nextEl.classList.add('is-active');

    stage.dataset.section = SECTIONS[target];
    dotEls.forEach((d, i) => d.classList.toggle('is-active', i === target));

    // Rotate Earth slightly & swap Astronaut with bounce
    earthRotator.style.transform = `rotate(${EARTH_ANGLES[target]}deg)`;

    astronautImg.classList.remove('is-swapping');
    void astronautImg.offsetWidth;
    astronautImg.src = ASTRONAUTS[target].src;
    astronautImg.alt = ASTRONAUTS[target].alt;
    astronautImg.classList.add('is-swapping');

    // Show CLICK TO OPEN on Home, Projects, Education & Achievements (hide on Skills & Quote)
    clickOpenBtn.classList.toggle('is-hidden', SECTIONS[target] === 'skills' || SECTIONS[target] === 'quote');

    setTimeout(() => {
      prevEl.classList.remove('is-exiting-up', 'is-exiting-down');
      state.isTransitioning = false;
    }, 650);
  }

  /* ------------------------------------------------------------------------
     Earth Detail Modal
     ------------------------------------------------------------------------ */
  function openSectionModal() {
    const sec = SECTIONS[state.sectionIndex];
    if (sec === 'skills') {
      goToSection(2);
      return;
    }

    let title = '';
    let body = '';
    let tags = [];
    let actions = [];

    if (sec === 'home') {
      title = DATA.homeModal.title;
      body = DATA.homeModal.body;
      tags = DATA.homeModal.tags;
      actions = DATA.homeModal.actions;
    } else if (sec === 'projects') {
      const p = DATA.projects[state.projectIndex];
      title = p.name;
      body = p.shortDesc;
      tags = p.tags;
      actions = [{ label: 'Open on GitHub', href: p.github, primary: true }];
      if (p.live) {
        actions.push({ label: 'Live Site', href: p.live, primary: false });
      }
    } else if (sec === 'education') {
      const slide = DATA.educationSlides[state.eduIndex];
      title = `${slide.title} — ${slide.subtitle}`;
      body = slide.modalBody;
      tags = slide.learnt;
      if (slide.action) {
        actions = [{ label: slide.action.label, href: slide.action.href, primary: true }];
      }
    }

    modalTitle.textContent = title;
    modalBody.textContent = body;
    modalTags.innerHTML = tags.map((t) => `<span class="modal-tag">${t}</span>`).join('');
    modalActions.innerHTML = actions
      .map((a) => {
        const isMail = a.href.startsWith('mailto:');
        const attrs = isMail ? '' : 'target="_blank" rel="noopener noreferrer"';
        return `<a class="lilac-btn ${a.primary ? '' : 'lilac-btn--outline'}" href="${a.href}" ${attrs}>${a.label}</a>`;
      })
      .join('');

    state.isModalOpen = true;
    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    modalCloseBtn.focus();
  }

  function closeModal() {
    if (!state.isModalOpen) return;
    state.isModalOpen = false;
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
  }

  /* ------------------------------------------------------------------------
     Contact View
     ------------------------------------------------------------------------ */
  function openContact() {
    closeModal();
    state.isContactOpen = true;
    stage.classList.add('is-contact');
    contactView.classList.add('is-open');
    contactView.setAttribute('aria-hidden', 'false');
    document.getElementById('contactSubject').focus();
  }

  function closeContact() {
    if (!state.isContactOpen) return;
    state.isContactOpen = false;
    stage.classList.remove('is-contact');
    contactView.classList.remove('is-open');
    contactView.setAttribute('aria-hidden', 'true');
  }

  /* ------------------------------------------------------------------------
     Event Listeners
     ------------------------------------------------------------------------ */
  clickOpenBtn.addEventListener('click', openSectionModal);
  pressBtn.addEventListener('click', () => {
    if (SECTIONS[state.sectionIndex] === 'skills' || SECTIONS[state.sectionIndex] === 'quote') {
      goToSection(state.sectionIndex + 1);
    } else {
      openSectionModal();
    }
  });
  scrollBtn.addEventListener('click', () => goToSection(state.sectionIndex + 1));

  modalCloseBtn.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  openContactBtn.addEventListener('click', openContact);
  goBackBtn.addEventListener('click', closeContact);

  returnBtn.addEventListener('click', () => {
    if (state.isModalOpen) {
      closeModal();
    } else if (state.isContactOpen) {
      closeContact();
    } else if (state.sectionIndex !== 0) {
      goToSection(0);
    }
  });

  dotEls.forEach((dot) => {
    dot.addEventListener('click', () => goToSection(Number(dot.dataset.goto)));
  });

  projPrevBtn.addEventListener('click', () => {
    state.projectIndex = (state.projectIndex - 1 + DATA.projects.length) % DATA.projects.length;
    renderProjects();
  });
  projNextBtn.addEventListener('click', () => {
    state.projectIndex = (state.projectIndex + 1) % DATA.projects.length;
    renderProjects();
  });

  eduPrevBtn.addEventListener('click', () => {
    state.eduIndex = (state.eduIndex - 1 + DATA.educationSlides.length) % DATA.educationSlides.length;
    renderEducationSlide();
  });
  eduNextBtn.addEventListener('click', () => {
    state.eduIndex = (state.eduIndex + 1) % DATA.educationSlides.length;
    renderEducationSlide();
  });

  // Copy email button
  copyEmailBtn.addEventListener('click', () => {
    const email = document.getElementById('contactEmail').value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(() => {
        copyEmailBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyEmailBtn.textContent = 'Copy';
        }, 1800);
      });
    }
  });

  // Contact form mailto submission
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const to = document.getElementById('contactEmail').value.trim();
    const subject = document.getElementById('contactSubject').value.trim();
    const body = document.getElementById('contactContent').value.trim();
    const mailtoUrl = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  });

  // Wheel navigation (debounced)
  let lastWheelTime = 0;
  window.addEventListener(
    'wheel',
    (e) => {
      if (state.isModalOpen || state.isContactOpen) return;
      const now = Date.now();
      if (now - lastWheelTime < 750) return;
      if (Math.abs(e.deltaY) < 20) return;
      lastWheelTime = now;
      goToSection(e.deltaY > 0 ? state.sectionIndex + 1 : state.sectionIndex - 1);
    },
    { passive: true }
  );

  // Touch swipe navigation
  let touchStartX = 0;
  let touchStartY = 0;
  window.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
    },
    { passive: true }
  );

  window.addEventListener(
    'touchend',
    (e) => {
      if (state.isModalOpen || state.isContactOpen) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;

      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 45) {
        if (SECTIONS[state.sectionIndex] === 'projects') {
          dx < 0 ? projNextBtn.click() : projPrevBtn.click();
        } else if (SECTIONS[state.sectionIndex] === 'education') {
          dx < 0 ? eduNextBtn.click() : eduPrevBtn.click();
        }
      } else if (Math.abs(dy) > 50) {
        goToSection(dy < 0 ? state.sectionIndex + 1 : state.sectionIndex - 1);
      }
    },
    { passive: true }
  );

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (state.isModalOpen) closeModal();
      else if (state.isContactOpen) closeContact();
      return;
    }
    if (state.isContactOpen || state.isModalOpen) return;

    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      goToSection(state.sectionIndex + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      goToSection(state.sectionIndex - 1);
    } else if (e.key === 'ArrowRight') {
      if (SECTIONS[state.sectionIndex] === 'projects') projNextBtn.click();
      if (SECTIONS[state.sectionIndex] === 'education') eduNextBtn.click();
    } else if (e.key === 'ArrowLeft') {
      if (SECTIONS[state.sectionIndex] === 'projects') projPrevBtn.click();
      if (SECTIONS[state.sectionIndex] === 'education') eduPrevBtn.click();
    }
  });

  /* ------------------------------------------------------------------------
     Ambient Effects: Mouse Parallax, Twinkling Stars, Periodic Comets
     ------------------------------------------------------------------------ */
  function initParallax() {
    if (prefersReducedMotion) return;
    window.addEventListener(
      'mousemove',
      (e) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        const active = sectionEls[state.sectionIndex];
        const bg = active.querySelector('.parallax-bg');
        const fg = active.querySelector('.parallax-fg');
        if (bg) bg.style.transform = `translate3d(${-nx * 10}px, ${-ny * 7}px, 0) scale(1.03)`;
        if (fg) fg.style.transform = `translate3d(${-nx * 18}px, ${-ny * 12}px, 0)`;
      },
      { passive: true }
    );
  }

  function initStarsAndComets() {
    const canvas = document.getElementById('starsCanvas');
    const ctx = canvas.getContext('2d');
    const comet = document.getElementById('comet');
    let stars = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      stars = Array.from({ length: 75 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.72,
        r: Math.random() * 1.5 + 0.4,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.02 + 0.008
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        s.phase += s.speed;
        const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!prefersReducedMotion) requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    draw();

    if (!prefersReducedMotion) {
      const comets = [
        { el: comet, initialDelay: 2500, minGap: 8000, maxGap: 12000, topMin: 5, topMax: 24, leftMin: -5, leftMax: 15 },
        { el: document.getElementById('comet2'), initialDelay: 4200, minGap: 6500, maxGap: 10500, topMin: 8, topMax: 32, leftMin: 10, leftMax: 45 },
        { el: document.getElementById('comet3'), initialDelay: 6800, minGap: 7000, maxGap: 11500, topMin: 4, topMax: 26, leftMin: -10, leftMax: 25 },
        { el: document.getElementById('comet4'), initialDelay: 9000, minGap: 6000, maxGap: 10000, topMin: 12, topMax: 36, leftMin: 20, leftMax: 55 },
        { el: document.getElementById('comet5'), initialDelay: 1200, minGap: 7500, maxGap: 11500, topMin: 6, topMax: 28, leftMin: 0, leftMax: 35 }
      ];

      comets.forEach((cfg) => {
        if (!cfg.el) return;
        function scheduleStreak() {
          cfg.el.style.top = `${cfg.topMin + Math.random() * (cfg.topMax - cfg.topMin)}%`;
          cfg.el.style.left = `${cfg.leftMin + Math.random() * (cfg.leftMax - cfg.leftMin)}%`;
          cfg.el.classList.remove('is-streaking');
          void cfg.el.offsetWidth;
          cfg.el.classList.add('is-streaking');
          const nextDelay = cfg.minGap + Math.random() * (cfg.maxGap - cfg.minGap);
          setTimeout(scheduleStreak, nextDelay);
        }
        setTimeout(scheduleStreak, cfg.initialDelay);
      });
    }
  }

  function initRocketCursor() {
    const cursorEl = document.getElementById('rocketCursor');
    if (!cursorEl || prefersReducedMotion || !window.matchMedia('(pointer: fine)').matches) return;

    document.body.classList.add('has-rocket-cursor');

    let targetX = -100;
    let targetY = -100;
    let currX = -100;
    let currY = -100;
    let initialized = false;
    let lastSpawn = 0;

    window.addEventListener(
      'mousemove',
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!initialized) {
          currX = targetX;
          currY = targetY;
          initialized = true;
        }
        cursorEl.classList.add('is-visible');

        const now = performance.now();
        if (now - lastSpawn > 24) {
          lastSpawn = now;
          const p = document.createElement('span');
          p.className = 'burner-particle';
          const bx = currX + 22 + (Math.random() * 3 - 1.5);
          const by = currY + 22 + (Math.random() * 3 - 1.5);
          const dx = 3 + Math.random() * 5;
          const dy = 14 + Math.random() * 10;
          p.style.setProperty('--bx', `${bx}px`);
          p.style.setProperty('--by', `${by}px`);
          p.style.setProperty('--dx', `${dx}px`);
          p.style.setProperty('--dy', `${dy}px`);
          document.body.appendChild(p);
          setTimeout(() => p.remove(), 430);
        }
      },
      { passive: true }
    );

    function tick() {
      if (initialized) {
        currX += (targetX - currX) * 0.28;
        currY += (targetY - currY) * 0.28;
        cursorEl.style.transform = `translate3d(${currX - 4}px, ${currY - 8}px, 0)`;
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    document.addEventListener('mouseleave', () => {
      cursorEl.classList.remove('is-visible');
    });
  }

  // Initialize
  renderSkills();
  renderProjects();
  renderEducationSlide();
  earthRotator.style.transform = `rotate(${EARTH_ANGLES[0]}deg)`;
  initParallax();
  initStarsAndComets();
  initRocketCursor();

  // Support URL hash deep-linking (#home, #skills, #projects, #education, #contact)
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (hash === 'contact' || SECTIONS.indexOf(hash) > 0) {
    stage.classList.add('no-transitions');
    if (hash === 'contact') {
      openContact();
    } else {
      const hashIdx = SECTIONS.indexOf(hash);
      sectionEls[0].classList.remove('is-active');
      sectionEls[hashIdx].classList.add('is-active');
      state.sectionIndex = hashIdx;
      stage.dataset.section = SECTIONS[hashIdx];
      dotEls.forEach((d, i) => d.classList.toggle('is-active', i === hashIdx));
      earthRotator.style.transform = `rotate(${EARTH_ANGLES[hashIdx]}deg)`;
      astronautImg.src = ASTRONAUTS[hashIdx].src;
      astronautImg.alt = ASTRONAUTS[hashIdx].alt;
      clickOpenBtn.classList.toggle('is-hidden', SECTIONS[hashIdx] === 'skills' || SECTIONS[hashIdx] === 'quote');
    }
    void stage.offsetWidth;
    stage.classList.remove('no-transitions');
  }
})();
