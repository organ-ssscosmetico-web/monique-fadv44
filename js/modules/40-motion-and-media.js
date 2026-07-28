  function shouldReduceMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function progressLabelCopy(locale) {
    const copy = {
      en: 'Page progress',
      pt: 'Progresso da pagina',
      es: 'Progreso de la pagina',
      fr: 'Progression de la page'
    };

    return copy[locale] || copy.en;
  }

  function initializePageProgress(locale) {
    if (document.querySelector('.page-progress')) return;
    if ((document.documentElement.scrollHeight || 0) < 2200) return;

    const progress = document.createElement('div');
    progress.className = 'page-progress';
    progress.setAttribute('role', 'progressbar');
    progress.setAttribute('aria-label', progressLabelCopy(locale));
    progress.setAttribute('aria-valuemin', '0');
    progress.setAttribute('aria-valuemax', '100');
    progress.setAttribute('aria-valuenow', '0');
    progress.innerHTML = '<span class="page-progress__bar"></span>';
    document.body.appendChild(progress);

    const bar = progress.querySelector('.page-progress__bar');
    let ticking = false;

    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      bar.style.transform = `scaleX(${ratio})`;
      progress.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
      ticking = false;
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    requestUpdate();
  }

  function initializeRevealSystem() {
    document.body?.classList.add('motion-ready');

    const selectors = [
      'main > section',
      '[data-aos]',
      '.editorial-cluster-card',
      '.practice-focus-card',
      '.process-step',
      '.service-card',
      '.service-hub-panel',
      '.service-hub-service-card',
      '.service-hub-process-step',
      '.service-hub-resource-card',
      '.service-hub-faq-card',
      '.insight-feed-card',
      '.service-related-card',
      '.enhancement-card',
      '.resources-start-card',
      '.resources-format-card',
      '.resources-topic-card'
    ];

    const targets = [...document.querySelectorAll(selectors.join(', '))].filter(node => {
      if (node.matches('.hero-section, .page-hero, .hero, .auto-breadcrumb')) return false;
      if (node.classList.contains('reveal-in')) return false;
      return true;
    });

    if (!targets.length) return;

    const revealTarget = node => {
      if (!node || node.classList.contains('reveal-in')) return;
      node.classList.add('reveal-in');
    };

    targets.forEach((node, index) => {
      if (node.dataset.revealReady !== 'true') {
        node.dataset.revealReady = 'true';
      }
      if (!node.classList.contains('reveal-ready')) {
        node.classList.add('reveal-ready');
      }
      if (!node.style.getPropertyValue('--reveal-delay')) {
        node.style.setProperty('--reveal-delay', `${Math.min(index % 6, 5) * 32}ms`);
      }
    });

    if (shouldReduceMotion() || !('IntersectionObserver' in window)) {
      targets.forEach(node => node.classList.add('reveal-in'));
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          revealTarget(entry.target);
          observer.unobserve(entry.target);
        });
      },
      {
        rootMargin: '0px 0px 12% 0px',
        threshold: 0.01
      }
    );

    targets.forEach(node => observer.observe(node));
    window.__siteRevealObservers = window.__siteRevealObservers || [];
    window.__siteRevealObservers.push(observer);
  }

  function initializeInteractiveSurfaces() {
    const selectors = [
      '.home-hero__stage',
      '.about-page-home-hero .home-hero__stage',
      '.service-hub-shell',
      '.services-catalogue-hero',
      '.resources-hero-grid'
    ];

    const surfaces = [...document.querySelectorAll(selectors.join(', '))].filter(node => node.dataset.surfacePremiumBound !== 'true');
    if (!surfaces.length) return;

    surfaces.forEach(surface => {
      surface.dataset.surfacePremiumBound = 'true';
      surface.dataset.surfaceSpotlight = 'true';
      surface.classList.add('surface-spotlight');

      if (shouldReduceMotion()) return;

      const state = {
        currentX: 50,
        currentY: 20,
        targetX: 50,
        targetY: 20,
        frame: 0
      };

      const render = () => {
        state.currentX += (state.targetX - state.currentX) * 0.22;
        state.currentY += (state.targetY - state.currentY) * 0.22;
        surface.style.setProperty('--spotlight-x', `${state.currentX.toFixed(2)}%`);
        surface.style.setProperty('--spotlight-y', `${state.currentY.toFixed(2)}%`);

        if (Math.abs(state.targetX - state.currentX) < 0.08 && Math.abs(state.targetY - state.currentY) < 0.08) {
          state.frame = 0;
          if (!surface.matches(':hover, :focus-within')) {
            surface.classList.remove('is-spotlight-active');
          }
          return;
        }

        state.frame = window.requestAnimationFrame(render);
      };

      const start = () => {
        if (state.frame) return;
        state.frame = window.requestAnimationFrame(render);
      };

      surface.addEventListener('pointermove', event => {
        const bounds = surface.getBoundingClientRect();
        state.targetX = ((event.clientX - bounds.left) / Math.max(bounds.width, 1)) * 100;
        state.targetY = ((event.clientY - bounds.top) / Math.max(bounds.height, 1)) * 100;
        surface.classList.add('is-spotlight-active');
        start();
      });

      surface.addEventListener('pointerleave', () => {
        state.targetX = 50;
        state.targetY = 20;
        start();
      });
    });
  }

  function initializePremiumCtas() {
    const selectors = [
      '.hero-section .btn-gold',
      '.page-hero .btn-gold',
      '.hero .btn-gold',
      '.home-hero .btn-gold',
      '.service-hero .btn-gold',
      '.consultation-cta-box .btn',
      '.consultation-cta-button'
    ];

    const targets = [...document.querySelectorAll(selectors.join(', '))].filter(node => node.dataset.premiumCtaBound !== 'true');
    if (!targets.length) return;

    targets.forEach(button => {
      button.dataset.premiumCtaBound = 'true';
      button.classList.add('premium-cta-button');

      if (shouldReduceMotion()) return;

      const state = {
        currentX: 0,
        currentY: 0,
        currentScale: 1,
        targetX: 0,
        targetY: 0,
        targetScale: 1,
        frame: 0
      };

      const render = () => {
        state.currentX += (state.targetX - state.currentX) * 0.24;
        state.currentY += (state.targetY - state.currentY) * 0.24;
        state.currentScale += (state.targetScale - state.currentScale) * 0.22;

        button.style.setProperty('--premium-shift-x', `${state.currentX.toFixed(2)}px`);
        button.style.setProperty('--premium-shift-y', `${state.currentY.toFixed(2)}px`);
        button.style.setProperty('--premium-scale', state.currentScale.toFixed(3));

        if (
          Math.abs(state.targetX - state.currentX) < 0.05 &&
          Math.abs(state.targetY - state.currentY) < 0.05 &&
          Math.abs(state.targetScale - state.currentScale) < 0.003
        ) {
          state.frame = 0;
          return;
        }

        state.frame = window.requestAnimationFrame(render);
      };

      const start = () => {
        if (state.frame) return;
        state.frame = window.requestAnimationFrame(render);
      };

      button.addEventListener('pointermove', event => {
        const bounds = button.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / Math.max(bounds.width, 1)) - 0.5;
        const y = ((event.clientY - bounds.top) / Math.max(bounds.height, 1)) - 0.5;
        state.targetX = x * 4.2;
        state.targetY = y * 3.2;
        state.targetScale = 1.008;
        start();
      });

      button.addEventListener('pointerleave', () => {
        state.targetX = 0;
        state.targetY = 0;
        state.targetScale = 1;
        start();
      });
    });
  }

  function initializePremiumMedia() {
    const selectors = [
      '.home-hero__stage img',
      '.services-catalogue-hero-shell img',
      '.service-hub-shell img',
      '.resources-hero-grid img',
      '.service-card img',
      '.editorial-cluster-card img',
      '.insight-feed-card img',
      '.service-related-card img',
      '.post-card img'
    ];

    const images = [...document.querySelectorAll(selectors.join(', '))].filter(image => image.dataset.premiumMediaBound !== 'true');
    if (!images.length) return;

    const observeVisibility = !shouldReduceMotion() && 'IntersectionObserver' in window;
    const observer = observeVisibility
      ? new IntersectionObserver(
          entries => {
            entries.forEach(entry => {
              if (!entry.isIntersecting) return;
              entry.target.dataset.premiumMediaVisible = 'true';
              if (entry.target.dataset.premiumMediaLoaded === 'true') {
                window.requestAnimationFrame(() => entry.target.classList.add('is-ready'));
              }
              observer.unobserve(entry.target);
            });
          },
          { rootMargin: '18% 0px 18% 0px', threshold: 0.01 }
        )
      : null;

    images.forEach(image => {
      image.dataset.premiumMediaBound = 'true';
      image.classList.add('premium-media');

      const markReady = () => {
        image.dataset.premiumMediaLoaded = 'true';
        if (image.dataset.premiumMediaVisible === 'true') {
          window.requestAnimationFrame(() => image.classList.add('is-ready'));
        }
      };

      if (image.complete) {
        markReady();
      } else {
        image.addEventListener('load', markReady, { once: true });
        image.addEventListener('error', markReady, { once: true });
      }

      if (observer) {
        observer.observe(image);
      } else {
        image.dataset.premiumMediaVisible = 'true';
        if (image.dataset.premiumMediaLoaded === 'true') {
          window.requestAnimationFrame(() => image.classList.add('is-ready'));
        }
      }
    });
  }

  function initializeSectionDividers() {
    const dividers = [...document.querySelectorAll('.section-divider, .gold-line')].filter(node => node.dataset.dividerBound !== 'true');
    if (!dividers.length) return;

    dividers.forEach(divider => {
      divider.dataset.dividerBound = 'true';
      divider.classList.add('divider-ready');
    });

    if (shouldReduceMotion() || !('IntersectionObserver' in window)) {
      dividers.forEach(divider => divider.classList.add('divider-in'));
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('divider-in');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '16% 0px 8% 0px', threshold: 0.01 }
    );

    dividers.forEach(divider => observer.observe(divider));
