  function classifyPageType(englishPath) {
    const normalized = normalizePageHref(englishPath);

    if (normalized === '/index.html') return 'home';
    if (normalized === '/about.html') return 'about';
    if (normalized === '/contact.html') return 'contact';
    if (normalized === '/client-feedback.html') return 'feedback';
    if (normalized === '/blog.html' || normalized === '/insights.html') return 'blog';
    if (normalized === '/services.html') return 'services';

    if (
      normalized === '/resources.html' ||
      normalized === '/legal-knowledge-center.html' ||
      normalized === '/legal-glossary.html' ||
      normalized === '/faq-hub.html' ||
      normalized === '/client-journey.html' ||
      normalized === '/practice-areas.html' ||
      normalized === '/search.html'
    ) {
      return 'resources';
    }

    if (normalized.startsWith('/services/')) {
      return isServiceDetailPage(normalized) ? 'service-detail' : 'service-hub';
    }

    return 'content';
  }

  function applyPageContext(englishPath) {
    const body = document.body;
    if (!body) return;

    const pageType = classifyPageType(englishPath);
    body.dataset.pageType = pageType;

    const staleClasses = [...body.classList].filter(name => name.startsWith('page-'));
    staleClasses.forEach(name => body.classList.remove(name));
    body.classList.add(`page-${pageType}`);
  }

  function stripCommentArtifacts() {
    const body = document.body;
    if (!body) return;

    const knownArtifacts = new Set([
      'Google Tag Manager',
      'End Google Tag Manager',
      'Final do Google Tag Manager',
      'Fin de Google Tag Manager',
      'Mettre fin a Google Tag Manager'
    ]);

    const markerPattern =
      /(google tag manager|hero|mobile hero|desktop hero|top spacing|main section|blog feed section|instagram section|contact form section|scripts|header|footer|post)\b/i;
    const headingLikeArtifacts =
      /^(=+\s*)?(hero|mobile|desktop|top spacing|main section|blog feed section|instagram section|contact form section|scripts|header|footer|post)(\s*=+)?$/i;

    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    const targets = [];

    while (walker.nextNode()) {
      const node = walker.currentNode;
      const value = (node.nodeValue || '').trim();
      const parent = node.parentElement;
      if (!value) continue;

      const normalized = value
        .replace(/<!--|-->/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      const upperRatio = normalized
        ? (normalized.replace(/[^A-Z]/g, '').length / Math.max(normalized.replace(/[^A-Za-z]/g, '').length, 1))
        : 0;
      const looksLikeCommentHeading =
        parent &&
        ['BODY', 'DIV', 'SECTION', 'MAIN', 'HEADER', 'FOOTER'].includes(parent.tagName) &&
        normalized.length <= 160 &&
        (headingLikeArtifacts.test(normalized) || markerPattern.test(normalized) || upperRatio >= 0.8);

      if (
        knownArtifacts.has(normalized) ||
        value.startsWith('<!--') ||
        value.endsWith('-->') ||
        looksLikeCommentHeading
      ) {
        targets.push(node);
      }
    }

    targets.forEach(node => {
      if (!node.parentNode) return;
      const cleaned = (node.nodeValue || '').replace(/<!--/g, '').replace(/-->/g, '').trim();
      if (!cleaned || knownArtifacts.has(cleaned) || markerPattern.test(cleaned)) {
        node.parentNode.removeChild(node);
      } else {
        node.nodeValue = cleaned;
      }
    });
  }

  function sanitizeBrokenMarkupArtifacts() {
    document.querySelectorAll('img').forEach(image => {
      [...image.attributes].forEach(attribute => {
        const validName = /^[a-zA-Z_:][a-zA-Z0-9:._-]*$/.test(attribute.name);
        if (!validName || attribute.name === 'div') {
          image.removeAttribute(attribute.name);
        }
      });

      const currentAlt = (image.getAttribute('alt') || '').trim();
      if (!currentAlt) return;

      const cleanedAlt = currentAlt
        .replace(/\s+class\s*=\s*img-fluid/gi, '')
        .replace(/\s+div\s*=\s*["']?\s*$/gi, '')
        .replace(/\s{2,}/g, ' ')
        .trim();

      if (cleanedAlt !== currentAlt) {
        image.setAttribute('alt', cleanedAlt);
      }
    });
  }

  function enforceHeadingTone() {
    document.querySelectorAll('main h1, main h2').forEach(heading => {
      if (heading.classList.contains('text-white') || heading.classList.contains('text-cream')) return;
      heading.classList.add('text-gold');
    });
  }

  function replaceYearsExperienceCopy(locale) {
    const copy = {
      en: 'Legal practice since 2018',
      pt: 'Atuacao juridica desde 2018',
      es: 'Practica legal desde 2018',
      fr: 'Pratique juridique depuis 2018'
    };

    const replacement = copy[locale] || copy.en;
    const patterns = [
      /\b8\s*\+?\s*years?\s*(of\s*)?experience\b/gi,
      /\b\d{1,2}\s*\+?\s*years?\s*(of\s*)?experience\b/gi
    ];

    document.querySelectorAll('main h1, main h2, main h3, main p, main li, main small, main span').forEach(node => {
      if (node.children.length > 0) return;
      const original = node.textContent || '';
      if (!original.trim()) return;

      let updated = original;
      patterns.forEach(pattern => {
        updated = updated.replace(pattern, replacement);
      });

      if (updated !== original) node.textContent = updated;
    });
  }

  function enrichLogoAltText() {
    const logoSrcPattern = /\/assets\/img\/logo\/brazil-immigration-expert-monique\.jpg$/i;
    const fallbackAlt = 'Monique Fernandes law crest logo for immigration, civil, family, and human rights services';

    document.querySelectorAll('img').forEach((image, index) => {
      const src = image.getAttribute('src') || '';
      if (!logoSrcPattern.test(src)) return;

      let alt = fallbackAlt;
      if (image.closest('.utility-brand-icon-left')) alt = 'Monique Fernandes crest logo left emblem in header brand';
      if (image.closest('.utility-brand-icon-right')) alt = 'Monique Fernandes crest logo right emblem in header brand';
      if (image.classList.contains('footer-brand-logo')) alt = 'Monique Fernandes footer crest logo for bilingual legal services';
      if (image.classList.contains('footer-mini-logo')) alt = 'Monique Fernandes compact footer crest logo mark';
      if (image.classList.contains('home-signature-logo')) alt = 'Monique Fernandes signature crest logo in homepage services section';
      if (!image.closest('.utility-brand-icon-left') && !image.closest('.utility-brand-icon-right') && !image.classList.contains('footer-brand-logo') && !image.classList.contains('footer-mini-logo') && !image.classList.contains('home-signature-logo')) {
        alt = `${fallbackAlt} variant ${index + 1}`;
      }

      image.setAttribute('alt', alt);
    });
  }

  function ensureContextualImageAltText() {
    const heading = (document.querySelector('main h1')?.textContent || document.title || 'Legal service')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/[|].*$/, '')
      .slice(0, 90);

    document.querySelectorAll('main img').forEach((image, index) => {
      const current = (image.getAttribute('alt') || '').trim();
      if (current) return;
      image.setAttribute('alt', `${heading} image ${index + 1} for legal guidance by Monique Fernandes`);
    });
  }

  function heroTrustCopy(locale) {
    const copy = {
      en: [
        { icon: 'fa-scale-balanced', label: 'Legal Consultancy', seo: 'Legal consultancy icon for strategic case planning' },
        { icon: 'fa-shield-alt', label: 'Licensed Attorney', seo: 'Licensed attorney trust icon for regulated legal representation' },
        { icon: 'fa-heart', label: 'Personalised Support', seo: 'Personalised support icon for client-focused legal care' },
        { icon: 'fa-globe', label: 'International Scope', seo: 'International scope icon for cross-border legal assistance' },
        { icon: 'fa-language', label: 'Bilingual Support', seo: 'Bilingual support icon for multilingual legal communication' },
        { icon: 'fa-video', label: 'Online Services', seo: 'Online legal services icon for remote consultations' }
      ],
      pt: [
        { icon: 'fa-scale-balanced', label: 'Consultoria Juridica', seo: 'Icone de consultoria juridica para estrategia de caso' },
        { icon: 'fa-shield-alt', label: 'Advogada Licenciada', seo: 'Icone de advogada licenciada para representacao legal' },
        { icon: 'fa-heart', label: 'Suporte Personalizado', seo: 'Icone de suporte personalizado para atendimento juridico' },
        { icon: 'fa-globe', label: 'Escopo Internacional', seo: 'Icone de escopo internacional para casos transfronteiricos' },
        { icon: 'fa-language', label: 'Atendimento Bilingue', seo: 'Icone de atendimento bilingue para comunicacao clara' },
        { icon: 'fa-video', label: 'Servicos Online', seo: 'Icone de servicos online para consultas remotas' }
      ],
      es: [
        { icon: 'fa-scale-balanced', label: 'Consultoria Legal', seo: 'Icono de consultoria legal para estrategia de casos' },
        { icon: 'fa-shield-alt', label: 'Abogada Licenciada', seo: 'Icono de abogada licenciada para representacion legal' },
        { icon: 'fa-heart', label: 'Soporte Personalizado', seo: 'Icono de soporte personalizado para atencion juridica' },
        { icon: 'fa-globe', label: 'Alcance Internacional', seo: 'Icono de alcance internacional para asuntos migratorios' },
        { icon: 'fa-language', label: 'Soporte Bilingue', seo: 'Icono de soporte bilingue para comunicacion multilingue' },
        { icon: 'fa-video', label: 'Servicios Online', seo: 'Icono de servicios online para consultas remotas' }
      ],
      fr: [
        { icon: 'fa-scale-balanced', label: 'Conseil Juridique', seo: 'Icone conseil juridique pour la strategie de dossier' },
        { icon: 'fa-shield-alt', label: 'Avocate Agreee', seo: 'Icone avocate agreee pour representation legale' },
        { icon: 'fa-heart', label: 'Soutien Personnalise', seo: 'Icone soutien personnalise pour accompagnement client' },
        { icon: 'fa-globe', label: 'Portee Internationale', seo: 'Icone portee internationale pour dossiers transfrontaliers' },
        { icon: 'fa-language', label: 'Support Bilingue', seo: 'Icone support bilingue pour communication multilingue' },
        { icon: 'fa-video', label: 'Services en Ligne', seo: 'Icone services en ligne pour consultations a distance' }
      ]
    };
    return copy[locale] || copy.en;
  }

  function ensureHeroTrustSignals(locale, englishPath) {
    if (!englishPath.startsWith('/services/')) return;

    const copy = heroTrustCopy(locale);
    document.querySelectorAll('main .hero-section').forEach(hero => {
      if (hero.querySelector('.hero-trust-grid')) return;

      const heroText = (hero.textContent || '').toLowerCase();
      if (/licensed attorney|advogada licenciada|abogada licenciada|avocate agreee/.test(heroText)) return;

      const target = hero.querySelector('.container');
      if (!target) return;

      const grid = document.createElement('div');
      grid.className = 'hero-trust-grid';
      grid.setAttribute('aria-label', 'Legal trust indicators');
      grid.innerHTML = copy
        .map(
          item => `
            <span class="hero-trust-item" aria-label="${escapeHtml(item.seo)}" title="${escapeHtml(item.seo)}">
              <i class="fas ${escapeHtml(item.icon)}" aria-hidden="true"></i>
              <span>${escapeHtml(item.label)}</span>
            </span>
          `
        )
        .join('');

      target.appendChild(grid);
    });
  }

  function ensureHeroScrollIndicators(locale) {
    const labels = {
      en: 'Scroll to main content',
      pt: 'Rolar para o conteudo principal',
      es: 'Desplazarse al contenido principal',
      fr: 'Defiler vers le contenu principal'
    };
    const ariaLabel = labels[locale] || labels.en;

    document.querySelectorAll('main .hero-section').forEach(hero => {
      const scrollTarget =
        [...hero.parentElement.children].find(
          sibling => sibling !== hero && sibling.tagName === 'SECTION' && !sibling.classList.contains('hero-section')
        ) || null;
      if (!scrollTarget) return;

      const bindIndicator = indicator => {
        if (!indicator || indicator.dataset.scrollBound === 'true') return;
        indicator.dataset.scrollBound = 'true';
        indicator.setAttribute('aria-label', ariaLabel);
        indicator.setAttribute('title', ariaLabel);
        indicator.setAttribute('role', 'button');
        indicator.setAttribute('tabindex', '0');
        indicator.removeAttribute('onclick');

        const handler = event => {
          event.preventDefault();
          scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };

        indicator.addEventListener('click', handler);
        indicator.addEventListener('keydown', event => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          handler(event);
        });
      };

      let indicator = hero.querySelector('.scroll-indicator');
      if (!indicator) {
        indicator = document.createElement('div');
        indicator.className = 'scroll-indicator';
        indicator.innerHTML = '<i class="fas fa-arrow-down" aria-hidden="true"></i>';
        hero.querySelector('.container')?.appendChild(indicator);
      }

      bindIndicator(indicator);
    });
  }

  function initializeHeaderInteractions() {
    if (window.bootstrap) {
      document.querySelectorAll('.dropdown-toggle').forEach(toggle => {
        bootstrap.Dropdown.getOrCreateInstance(toggle);
      });
    }

    if (window.bootstrap) {
      const desktop = window.matchMedia('(min-width: 1200px)');
      const hoverReady = window.matchMedia('(hover: hover) and (pointer: fine)');
      let openGroup = null;

      const closeGroupImmediately = group => {
        if (!group) return;
        const toggle = group.querySelector('.service-group-toggle');
        if (!toggle) return;
        bootstrap.Dropdown.getOrCreateInstance(toggle).hide();
        group.classList.remove('show');
        const menu = group.querySelector('.service-group-menu');
        if (menu) menu.classList.remove('show');
      };

      document.querySelectorAll('.site-header .service-group').forEach(group => {
        const toggle = group.querySelector('.service-group-toggle');
        if (!toggle) return;

        const dropdown = bootstrap.Dropdown.getOrCreateInstance(toggle);
        let closeTimer = null;
        const canHoverOpen = () => desktop.matches && hoverReady.matches;

        const clearPendingClose = () => {
          if (!closeTimer) return;
          clearTimeout(closeTimer);
          closeTimer = null;
        };

        const openMenu = () => {
          if (!canHoverOpen()) return;
          clearPendingClose();
          if (openGroup && openGroup !== group) closeGroupImmediately(openGroup);
          dropdown.show();
          openGroup = group;
        };

        const closeMenu = immediate => {
          if (!canHoverOpen()) return;
          clearPendingClose();
          if (immediate) {
            closeGroupImmediately(group);
            if (openGroup === group) openGroup = null;
            return;
          }

          closeTimer = window.setTimeout(() => {
            closeGroupImmediately(group);
            if (openGroup === group) openGroup = null;
          }, 0);
        };

        group.addEventListener('mouseenter', openMenu);
        group.addEventListener('mouseleave', () => closeMenu(false));
        toggle.addEventListener('mouseenter', openMenu);
        group.addEventListener('focusin', openMenu);
        group.addEventListener('focusout', event => {
          const nextTarget = event.relatedTarget;
          if (nextTarget && group.contains(nextTarget)) return;
          closeMenu(true);
        });
      });
    }

    const mobileServices = window.matchMedia('(max-width: 991.98px)');
    const syncMobileServiceMenus = () => {
      document.querySelectorAll('.site-header .service-group').forEach(group => {
        const toggle = group.querySelector('.service-group-toggle');
        const menu = group.querySelector('.service-group-menu');
        if (!toggle || !menu) return;

        if (mobileServices.matches) {
          toggle.setAttribute('aria-expanded', 'true');
          menu.classList.add('show');
          return;
        }

        if (!group.classList.contains('show')) {
          toggle.setAttribute('aria-expanded', 'false');
          menu.classList.remove('show');
        }
      });
    };

    syncMobileServiceMenus();
    if (mobileServices.addEventListener) {
      mobileServices.addEventListener('change', syncMobileServiceMenus);
    } else if (mobileServices.addListener) {
      mobileServices.addListener(syncMobileServiceMenus);
    }

    const navbarCollapse = document.getElementById('mainNav');
    if (!navbarCollapse || !window.bootstrap) return;

    document.querySelectorAll('#mainNav .nav-link, #mainNav .dropdown-item').forEach(link => {
      link.addEventListener('click', () => {
        // Keep mobile dropdown groups open when toggling section headers.
        if (link.classList.contains('dropdown-toggle') || link.getAttribute('data-bs-toggle') === 'dropdown') return;
        if (!navbarCollapse.classList.contains('show')) return;
        bootstrap.Collapse.getOrCreateInstance(navbarCollapse).hide();
      });
    });
  }

  function setActiveNavigation(englishPath) {
    const current = normalizePageHref(englishPath);
    const resourcePaths = new Set([
      '/resources.html',
      '/legal-knowledge-center.html',
      '/legal-glossary.html',
      '/faq-hub.html',
      '/client-journey.html',
      '/practice-areas.html',
      '/search.html',
      '/immigrationebook.html',
      '/legal-insights.html',
      '/legal-news-updates.html'
    ]);

    document.querySelectorAll('.site-header a.nav-link, .site-header .dropdown-item').forEach(link => {
      const href = link.getAttribute('href') || '';
      if (!shouldLocalizeHref(href)) return;
      const linkPath = normalizePageHref(href);
      const prefix = (link.getAttribute('data-match-prefix') || '').trim();
      const group = (link.getAttribute('data-match-group') || '').trim();

      let matchesPrefix = false;
      if (prefix) {
        const normalizedPrefix = prefix.startsWith('/') ? prefix : `/${prefix}`;
        const noLocalePrefix = normalizedPrefix.replace(/^\/(pt|es|fr)(?=\/|$)/i, '');
        const comparablePrefix = noLocalePrefix.endsWith('/') ? noLocalePrefix : `${noLocalePrefix}/`;
        matchesPrefix = current.startsWith(comparablePrefix);
      }

      let matchesGroup = false;
      if (group === 'resources') {
        matchesGroup = resourcePaths.has(current);
      }

      const isActive = linkPath === current || matchesPrefix || matchesGroup;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function initializeBackToTop() {
    let button = document.getElementById('back-to-top');

    if (!button) {
      button = document.createElement('button');
      button.id = 'back-to-top';
      button.type = 'button';
      button.className = 'btn btn-gold position-fixed bottom-0 end-0 m-4 shadow';
      button.style.zIndex = '1080';
      button.innerHTML = '<i class="fas fa-arrow-up" aria-hidden="true"></i>';
      button.setAttribute('aria-label', 'Back to top');
      document.body.appendChild(button);
    }

    button.classList.remove('d-none');

    if (button.dataset.backToTopBound !== 'true') {
      button.dataset.backToTopBound = 'true';
      button.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    const updateVisibility = () => {
      const isVisible = window.scrollY >= 260;
      button.classList.toggle('is-visible', isVisible);
      button.classList.toggle('show', isVisible);
      button.setAttribute('aria-hidden', isVisible ? 'false' : 'true');
    };

    if (button.dataset.backToTopScrollBound !== 'true') {
      button.dataset.backToTopScrollBound = 'true';
      let ticking = false;
      const requestUpdate = () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          updateVisibility();
          ticking = false;
        });
      };

      window.addEventListener('scroll', requestUpdate, { passive: true });
      window.addEventListener('resize', requestUpdate);
    }

    updateVisibility();
  }

  function ensureFloatingActionsStack() {
    let stack = document.getElementById('floating-actions-stack');

    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'floating-actions-stack';
      stack.className = 'floating-actions-stack';
      document.body.appendChild(stack);
    } else {
      document.body.appendChild(stack);
    }

    const nina = document.getElementById('nina-chatbot-root');
    const whatsapp = document.querySelector('.whatsapp-super-float, .whatsapp-float');
    const backToTop = document.getElementById('back-to-top');

    if (nina) stack.appendChild(nina);
    if (whatsapp) stack.appendChild(whatsapp);
    if (backToTop) stack.appendChild(backToTop);
  }

  function initializeAOS() {
    if (window.__monique_aos_initialized__) return;
    if (!document.querySelector('[data-aos]')) return;

    window.__monique_aos_initialized__ = true;
    document.documentElement.classList.add('aos-ready');
  }

  function initializeSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', event => {
        const href = anchor.getAttribute('href');
        if (!href || href.length < 2) return;

        const target = document.querySelector(href);
        if (!target) return;

        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function initializePremiumHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    const applyState = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 18);
    };

    if (header.dataset.premiumHeaderBound !== 'true') {
      header.dataset.premiumHeaderBound = 'true';
      let ticking = false;
      const requestUpdate = () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          applyState();
          ticking = false;
        });
      };

      window.addEventListener('scroll', requestUpdate, { passive: true });
      window.addEventListener('resize', requestUpdate);
    }

    applyState();
  }

