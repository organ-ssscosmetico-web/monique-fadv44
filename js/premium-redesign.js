(function () {
  'use strict';

  const LOCALE_RE = /^\/(pt|es|fr)(?=\/|$)/i;

  const COPY = {
    en: {
      filterLabel: 'Filter services',
      filterPlaceholder: 'Search services or legal areas',
      noResults: 'No matching service is visible for this search.',
      expand: 'Show section',
      collapse: 'Hide section',
      book: 'Book a Consultation',
      whatsapp: 'WhatsApp',
      contact: 'Contact',
      feedLabel: 'Search this hub',
      feedPlaceholder: 'Search topics, dates, or keywords',
      feedShowing: 'Showing {shown} of {total}',
      feedMore: 'Show more',
      feedAll: 'Show all',
      feedNoResults: 'No matching cards found.',
      countryMore: 'Show more countries',
      countryAll: 'Show all countries'
    },
    pt: {
      filterLabel: 'Filtrar servicos',
      filterPlaceholder: 'Buscar servicos ou areas juridicas',
      noResults: 'Nenhum servico visivel corresponde a esta busca.',
      expand: 'Mostrar secao',
      collapse: 'Ocultar secao',
      book: 'Agendar Consulta',
      whatsapp: 'WhatsApp',
      contact: 'Contato',
      feedLabel: 'Buscar neste hub',
      feedPlaceholder: 'Buscar temas, datas ou palavras-chave',
      feedShowing: 'Mostrando {shown} de {total}',
      feedMore: 'Mostrar mais',
      feedAll: 'Mostrar tudo',
      feedNoResults: 'Nenhum card encontrado.',
      countryMore: 'Mostrar mais paises',
      countryAll: 'Mostrar todos os paises'
    },
    es: {
      filterLabel: 'Filtrar servicios',
      filterPlaceholder: 'Buscar servicios o areas legales',
      noResults: 'No hay un servicio visible para esta busqueda.',
      expand: 'Mostrar seccion',
      collapse: 'Ocultar seccion',
      book: 'Reservar Consulta',
      whatsapp: 'WhatsApp',
      contact: 'Contacto',
      feedLabel: 'Buscar en este hub',
      feedPlaceholder: 'Buscar temas, fechas o palabras clave',
      feedShowing: 'Mostrando {shown} de {total}',
      feedMore: 'Mostrar mas',
      feedAll: 'Mostrar todo',
      feedNoResults: 'No se encontraron tarjetas.',
      countryMore: 'Mostrar mas paises',
      countryAll: 'Mostrar todos los paises'
    },
    fr: {
      filterLabel: 'Filtrer les services',
      filterPlaceholder: 'Rechercher des services ou domaines juridiques',
      noResults: 'Aucun service visible ne correspond a cette recherche.',
      expand: 'Afficher la section',
      collapse: 'Masquer la section',
      book: 'Reserver une consultation',
      whatsapp: 'WhatsApp',
      contact: 'Contact',
      feedLabel: 'Rechercher dans ce hub',
      feedPlaceholder: 'Rechercher sujets, dates ou mots-cles',
      feedShowing: '{shown} sur {total} affiches',
      feedMore: 'Afficher plus',
      feedAll: 'Tout afficher',
      feedNoResults: 'Aucune carte correspondante.',
      countryMore: 'Afficher plus de pays',
      countryAll: 'Afficher tous les pays'
    }
  };

  function normalizeLocale(value) {
    const locale = String(value || '').toLowerCase();
    if (locale.startsWith('pt')) return 'pt';
    if (locale.startsWith('es')) return 'es';
    if (locale.startsWith('fr')) return 'fr';
    return 'en';
  }

  function detectLocale() {
    const contextLocale = normalizeLocale(window.MoniquePageContext?.page_locale || '');
    if (contextLocale && contextLocale !== 'en') return contextLocale;
    const pathMatch = window.location.pathname.match(LOCALE_RE);
    if (pathMatch) return normalizeLocale(pathMatch[1]);
    return normalizeLocale(document.documentElement.lang || 'en');
  }

  function pageCopy() {
    return COPY[detectLocale()] || COPY.en;
  }

  function readPageContext() {
    const embedded = document.getElementById('page-context-data');
    if (!embedded) return {};
    try {
      return JSON.parse(embedded.textContent || '{}') || {};
    } catch {
      return {};
    }
  }

  function slugify(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  function annotatePage() {
    const context = readPageContext();
    const path = window.location.pathname.replace(LOCALE_RE, '') || '/';
    let pageType = context.page_type || 'resource';
    if (path === '/' || path === '/index.html') pageType = 'homepage';
    if (path === '/services' || path === '/services.html') pageType = 'services-hub';
    if (path.includes('/services/') && path.includes('/all-')) pageType = 'service-hub';
    if (path.includes('/services/') && !path.includes('/all-')) pageType = 'service';
    if (path.includes('/book-consultation')) pageType = 'consultation';
    if (path.includes('/contact')) pageType = 'contact';
    if (path.includes('/about')) pageType = 'about';

    document.body.classList.add('premium-redesign', `premium-page--${slugify(pageType)}`);
    if (context.content_cluster) document.body.classList.add(`premium-cluster--${slugify(context.content_cluster)}`);
    if (context.practice_area) document.body.classList.add(`premium-practice--${slugify(context.practice_area)}`);
    document.body.dataset.pageType = pageType;
  }

  function ensureMobileCta() {
    if (document.querySelector('[data-premium-mobile-cta]')) return;
    const copy = pageCopy();
    const locale = detectLocale();
    const prefix = locale === 'en' ? '' : `/${locale}`;
    const consultationHref = `${prefix}/book-consultation#consultation-form`;
    const aside = document.createElement('aside');
    aside.className = 'premium-mobile-cta';
    aside.dataset.premiumMobileCta = 'true';
    aside.setAttribute('aria-label', 'Contact options');
    aside.innerHTML = `
      <a class="premium-mobile-cta__primary" href="${consultationHref}">${copy.book}</a>
      <a class="premium-mobile-cta__secondary" href="https://wa.me/554399614034" target="_blank" rel="noopener noreferrer">${copy.whatsapp}</a>
    `;
    document.body.appendChild(aside);
  }

  function bindMobileCtaVisibility() {
    const cta = document.querySelector('[data-premium-mobile-cta]');
    if (!cta || cta.dataset.visibilityBound === 'true') return;
    cta.dataset.visibilityBound = 'true';

    const state = {
      nearForm: false,
      atPageTop: false
    };

    const update = () => {
      cta.classList.toggle('is-soft-hidden', state.nearForm || state.atPageTop);
    };

    const updateTopState = () => {
      state.atPageTop = window.matchMedia('(max-width: 767.98px)').matches && window.scrollY < 260;
      document.body.classList.toggle('premium-mobile-cta-at-top', state.atPageTop);
      update();
    };

    updateTopState();
    window.addEventListener('scroll', updateTopState, { passive: true });
    window.addEventListener('resize', updateTopState);

    const watched = [...document.querySelectorAll('footer, form, .page-contact-cta, .site-form-shell')];
    if (!watched.length || !('IntersectionObserver' in window)) return;

    const visible = new Set();
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        });
        state.nearForm = visible.size > 0;
        update();
      },
      { threshold: 0.08, rootMargin: '0px 0px -12% 0px' }
    );

    watched.forEach(node => observer.observe(node));
  }

  function addCatalogueFilter(app) {
    if (!app || app.dataset.premiumFilterBound === 'true') return;
    const overview = app.querySelector('.services-catalogue-overview');
    const items = [...app.querySelectorAll('.services-catalogue-item')];
    if (!overview || items.length < 8) return;

    app.dataset.premiumFilterBound = 'true';
    const copy = pageCopy();
    const toolbar = document.createElement('div');
    toolbar.className = 'premium-service-filter';
    toolbar.innerHTML = `
      <label class="premium-service-filter__label">
        <span>${copy.filterLabel}</span>
        <input type="search" class="premium-service-filter__input" placeholder="${copy.filterPlaceholder}" autocomplete="off" />
      </label>
      <p class="premium-service-filter__empty" hidden>${copy.noResults}</p>
    `;

    const index = overview.querySelector('.services-catalogue-index');
    if (index) index.insertAdjacentElement('afterend', toolbar);
    else overview.appendChild(toolbar);

    const input = toolbar.querySelector('input');
    const empty = toolbar.querySelector('.premium-service-filter__empty');

    const apply = () => {
      const term = input.value.trim().toLowerCase();
      let visible = 0;
      items.forEach(item => {
        const matches = !term || item.textContent.toLowerCase().includes(term);
        item.hidden = !matches;
        item.classList.toggle('is-filtered-out', !matches);
        if (matches) visible += 1;
      });

      app.querySelectorAll('.services-catalogue-section').forEach(section => {
        const sectionItems = [...section.querySelectorAll('.services-catalogue-item')];
        const hasVisible = sectionItems.some(item => !item.hidden);
        section.hidden = term ? !hasVisible : false;
        section.classList.toggle('is-search-active', Boolean(term));
        if (term && hasVisible) section.classList.remove('is-collapsed');
      });

      empty.hidden = visible !== 0;
    };

    input.addEventListener('input', apply);
    apply();
  }

  function bindCatalogueSections(app) {
    const copy = pageCopy();
    app.querySelectorAll('.services-catalogue-section').forEach((section, index) => {
      if (section.dataset.premiumCollapseBound === 'true') return;
      const header = section.querySelector('.services-catalogue-section__header');
      const grid = section.querySelector('.services-catalogue-section__grid');
      if (!header || !grid) return;

      section.dataset.premiumCollapseBound = 'true';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'premium-section-toggle';
      button.setAttribute('aria-expanded', index === 0 ? 'true' : 'false');
      button.textContent = index === 0 ? copy.collapse : copy.expand;
      header.appendChild(button);

      if (index > 0) section.classList.add('is-collapsed');

      button.addEventListener('click', () => {
        const collapsed = section.classList.toggle('is-collapsed');
        button.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        button.textContent = collapsed ? copy.expand : copy.collapse;
      });
    });
  }

  function enhanceServicesCatalogue() {
    const app = document.getElementById('services-catalogue-app');
    if (!app) return;

    const enhance = () => {
      addCatalogueFilter(app);
      bindCatalogueSections(app);
    };

    enhance();

    if (app.dataset.premiumObserverBound === 'true' || !('MutationObserver' in window)) return;
    app.dataset.premiumObserverBound = 'true';
    const observer = new MutationObserver(enhance);
    observer.observe(app, { childList: true, subtree: true });
  }

  function bindPageNav() {
    document.querySelectorAll('.premium-page-nav a[href^="#"]').forEach(link => {
      if (link.dataset.premiumNavBound === 'true') return;
      link.dataset.premiumNavBound = 'true';
      link.addEventListener('click', event => {
        const target = document.querySelector(link.getAttribute('href'));
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function enhanceLongFeeds() {
    const body = document.body;
    if (!body || (!body.classList.contains('page-blog') && !body.classList.contains('page-fyi-hub'))) return;

    const cards = [...document.querySelectorAll('main .insight-feed-card')];
    if (cards.length < 25) return;

    const grid = cards[0].closest('.row');
    if (!grid || grid.dataset.premiumFeedBound === 'true') return;
    grid.dataset.premiumFeedBound = 'true';
    body.classList.add('premium-feed-is-enhanced');

    const copy = pageCopy();
    const batchSize = window.matchMedia('(max-width: 767.98px)').matches ? 12 : 24;
    let visibleLimit = batchSize;

    const entries = cards.map((card, index) => {
      const shell = card.closest('[class*="col-"]') || card;
      shell.dataset.premiumFeedIndex = String(index);
      return {
        card,
        shell,
        text: (card.textContent || '').replace(/\s+/g, ' ').toLowerCase()
      };
    });

    const toolbar = document.createElement('div');
    toolbar.className = 'premium-feed-toolbar';
    toolbar.innerHTML = `
      <label class="premium-feed-toolbar__label">
        <span>${copy.feedLabel || COPY.en.feedLabel}</span>
        <input class="premium-feed-toolbar__input" type="search" autocomplete="off" placeholder="${copy.feedPlaceholder || COPY.en.feedPlaceholder}" />
      </label>
      <div class="premium-feed-toolbar__actions">
        <p class="premium-feed-toolbar__status" aria-live="polite"></p>
        <button class="premium-feed-toolbar__button" data-feed-more type="button">${copy.feedMore || COPY.en.feedMore}</button>
        <button class="premium-feed-toolbar__button" data-feed-all type="button">${copy.feedAll || COPY.en.feedAll}</button>
      </div>
    `;

    const empty = document.createElement('div');
    empty.className = 'premium-feed-empty';
    empty.hidden = true;
    empty.textContent = copy.feedNoResults || COPY.en.feedNoResults;

    grid.parentNode.insertBefore(toolbar, grid);
    grid.parentNode.insertBefore(empty, grid);

    const input = toolbar.querySelector('input');
    const status = toolbar.querySelector('.premium-feed-toolbar__status');
    const moreButton = toolbar.querySelector('[data-feed-more]');
    const allButton = toolbar.querySelector('[data-feed-all]');

    const formatShowing = (shown, total) => (copy.feedShowing || COPY.en.feedShowing)
      .replace('{shown}', String(shown))
      .replace('{total}', String(total));

    const apply = () => {
      const query = (input.value || '').trim().toLowerCase();
      const matched = entries.filter(entry => !query || entry.text.includes(query));
      const showAllMatches = Boolean(query);
      const currentLimit = showAllMatches ? matched.length : visibleLimit;
      const visible = new Set(matched.slice(0, currentLimit));

      entries.forEach(entry => {
        entry.shell.hidden = !visible.has(entry);
        if (visible.has(entry)) {
          entry.card.querySelectorAll('img[loading="lazy"]').forEach(img => {
            img.loading = 'eager';
          });
        }
      });

      const shown = visible.size;
      status.textContent = formatShowing(shown, matched.length);
      empty.hidden = matched.length !== 0;
      moreButton.hidden = showAllMatches || shown >= matched.length;
      allButton.hidden = showAllMatches || matched.length <= batchSize || shown >= matched.length;
    };

    input.addEventListener('input', () => {
      visibleLimit = batchSize;
      apply();
    });

    moreButton.addEventListener('click', () => {
      visibleLimit += batchSize;
      apply();
    });

    allButton.addEventListener('click', () => {
      visibleLimit = entries.length;
      apply();
    });

    apply();
  }

  function enhanceCountryDirectoryIndex() {
    const body = document.body;
    if (!body || body.dataset.subHub !== 'country-landing-index') return;

    const cards = [...document.querySelectorAll('[data-country-card="true"]')];
    if (cards.length < 80 || document.querySelector('[data-premium-country-actions]')) return;

    const copy = pageCopy();
    const batchSize = window.matchMedia('(max-width: 767.98px)').matches ? 24 : 48;
    let visibleLimit = batchSize;

    const summary = document.querySelector('.country-tiles-summary');
    const countNode = document.querySelector('[data-country-visible-count]');
    const search = document.getElementById('country-tile-search');
    const tabs = [...document.querySelectorAll('[data-continent-filter]')];
    const sections = [...document.querySelectorAll('[data-country-section]')];
    const letterLinks = [...document.querySelectorAll('[data-country-letter-link]')];

    const actions = document.createElement('div');
    actions.className = 'country-directory-progress';
    actions.dataset.premiumCountryActions = 'true';
    actions.innerHTML = `
      <button class="country-directory-progress__button" data-country-more type="button">${copy.countryMore || COPY.en.countryMore}</button>
      <button class="country-directory-progress__button" data-country-all type="button">${copy.countryAll || COPY.en.countryAll}</button>
    `;

    if (summary?.parentNode) summary.insertAdjacentElement('afterend', actions);

    const moreButton = actions.querySelector('[data-country-more]');
    const allButton = actions.querySelector('[data-country-all]');

    const activeFilter = () => {
      const active = document.querySelector('[data-continent-filter].is-active');
      return active?.getAttribute('data-continent-filter') || 'all';
    };

    const hasSearch = () => Boolean((search?.value || '').trim());

    const apply = () => {
      const filteredCards = cards.filter(card => card.getAttribute('data-country-hidden') !== 'true');
      const shouldLimit = activeFilter() === 'all' && !hasSearch();
      const allowed = new Set(shouldLimit ? filteredCards.slice(0, visibleLimit) : filteredCards);

      cards.forEach(card => {
        const filteredOut = card.getAttribute('data-country-hidden') === 'true';
        card.hidden = filteredOut || !allowed.has(card);
        if (!card.hidden) {
          card.querySelectorAll('img[loading="lazy"]').forEach(img => {
            img.loading = 'eager';
          });
        }
      });

      sections.forEach(section => {
        const hasVisibleCard = section.querySelector('[data-country-card="true"]:not([hidden])');
        section.classList.toggle('d-none', !hasVisibleCard);
      });

      letterLinks.forEach(link => {
        const targetId = (link.getAttribute('href') || '').replace('#', '');
        const target = targetId ? document.getElementById(targetId) : null;
        link.classList.toggle('d-none', !target || target.classList.contains('d-none'));
      });

      if (countNode) countNode.textContent = String(allowed.size);
      moreButton.hidden = !shouldLimit || allowed.size >= filteredCards.length;
      allButton.hidden = !shouldLimit || filteredCards.length <= batchSize || allowed.size >= filteredCards.length;
    };

    const applyAfterNativeFilter = () => window.requestAnimationFrame(apply);

    search?.addEventListener('input', () => {
      visibleLimit = batchSize;
      applyAfterNativeFilter();
    });

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        visibleLimit = batchSize;
        applyAfterNativeFilter();
      });
    });

    moreButton.addEventListener('click', () => {
      visibleLimit += batchSize;
      apply();
    });

    allButton.addEventListener('click', () => {
      visibleLimit = cards.length;
      apply();
    });

    apply();
  }

  function compactLongSelects() {
    document.querySelectorAll('select').forEach(select => {
      if (select.options.length > 16) select.classList.add('premium-long-select');
    });
  }

  function jumpToPrimaryContentOnFirstLoad() {
    if (window.location.hash) return;

    const path = window.location.pathname.replace(LOCALE_RE, '').replace(/\/$/, '') || '/';
    let targetSelector = '';

    if (path === '/services' || path === '/services.html') {
      targetSelector = '#services-catalogue-overview, #services-catalogue-app';
    } else if (
      path === '/contact' ||
      path === '/contact.html' ||
      path === '/book-consultation' ||
      path === '/book-consultation.html'
    ) {
      targetSelector = 'main .site-form-shell form, main .site-form-shell, main form[data-lead-form]';
    }

    if (!targetSelector) return;

    const scrollToTarget = () => {
      const target = document.querySelector(targetSelector);
      if (!target) return;
      if (path === '/contact' || path === '/contact.html') target.id ||= 'contact-form';
      if (path === '/book-consultation' || path === '/book-consultation.html') target.id ||= 'consultation-form';

      const utilityHeight = Number.parseFloat(
        window.getComputedStyle(document.documentElement).getPropertyValue('--utility-bar-height')
      ) || 64;
      const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height || 0;
      const targetTop = target.getBoundingClientRect().top + window.scrollY;
      const offset = Math.min(150, utilityHeight + headerHeight + 14);
      window.scrollTo({ top: Math.max(0, targetTop - offset), behavior: 'auto' });
    };

    [120, 550, 1450, 2800, 4200].forEach(delay => {
      window.setTimeout(scrollToTarget, delay);
    });
    window.addEventListener('load', () => window.setTimeout(scrollToTarget, 250), { once: true });
  }

  function init() {
    annotatePage();
    ensureMobileCta();
    bindMobileCtaVisibility();
    enhanceServicesCatalogue();
    bindPageNav();
    enhanceLongFeeds();
    enhanceCountryDirectoryIndex();
    compactLongSelects();
    jumpToPrimaryContentOnFirstLoad();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
