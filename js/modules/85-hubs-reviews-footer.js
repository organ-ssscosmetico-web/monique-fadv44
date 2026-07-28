  function initializeFeedbackPage(locale, englishPath) {
    if (englishPath !== '/client-feedback.html') return;

    const form = document.getElementById('feedback-form');
    const ratingsContainer = document.getElementById('feedback-rating-groups');
    const nextInput = document.getElementById('feedback-next');
    const thankYou = document.getElementById('feedback-thank-you');
    const formShell = document.getElementById('feedback-form-shell');
    if (!form || !ratingsContainer || !nextInput || !formShell) return;

    if (!ratingsContainer.children.length) {
      ratingsContainer.innerHTML = feedbackQuestionDefinitions(locale)
        .map(([metric, label, prompt]) => buildFeedbackQuestionMarkup(metric, label, prompt))
        .join('');
    }

    nextInput.value = `${window.location.origin}/client-feedback.html?submitted=1`;

    const params = new URLSearchParams(window.location.search);
    if (params.get('submitted') === '1') {
      thankYou?.removeAttribute('hidden');
      form.setAttribute('hidden', 'hidden');
      formShell.classList.add('feedback-form-shell--submitted');
      window.setTimeout(() => {
        thankYou?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  }

  function ensureBlogFeedExperience(locale, englishPath) {
    const normalized = normalizePageHref(englishPath || '');
    if (normalized !== '/blog.html' && normalized !== '/insights.html') return;

    const copyByLocale = {
      en: {
        title: 'Brazil Immigration Legal Insights',
        subtitle:
          'Browse all insights by legal hub, search by topic, and keep scrolling to reveal more posts.',
        toolbar: 'Find Insights by Hub and Topic',
        search: 'Search by keyword, topic, visa, residency, citizenship...',
        count: 'Featured insights and filters',
        sortLabel: 'Sort posts',
        sortNewest: 'Newest first',
        sortOldest: 'Oldest first',
        sortAZ: 'Title A-Z',
        sortZA: 'Title Z-A',
        loadMore: 'Load More Insights'
      },
      pt: {
        title: 'Insights Juridicos sobre Imigracao no Brasil',
        subtitle:
          'Veja todos os insights por area juridica, pesquise por tema e role para revelar mais publicacoes.',
        toolbar: 'Encontrar Insights por Area e Tema',
        search: 'Buscar por palavra-chave, tema, visto, residencia, cidadania...',
        count: 'Carregando insights...',
        sortLabel: 'Ordenar publicacoes',
        sortNewest: 'Mais recentes',
        sortOldest: 'Mais antigas',
        sortAZ: 'Titulo A-Z',
        sortZA: 'Titulo Z-A',
        loadMore: 'Carregar mais insights'
      },
      es: {
        title: 'Insights Legales sobre Inmigracion en Brasil',
        subtitle:
          'Explore todos los insights por area legal, busque por tema y siga bajando para revelar mas publicaciones.',
        toolbar: 'Encontrar Insights por Area y Tema',
        search: 'Buscar por palabra clave, tema, visa, residencia, ciudadania...',
        count: 'Cargando insights...',
        sortLabel: 'Ordenar publicaciones',
        sortNewest: 'Mas recientes',
        sortOldest: 'Mas antiguas',
        sortAZ: 'Titulo A-Z',
        sortZA: 'Titulo Z-A',
        loadMore: 'Cargar mas insights'
      },
      fr: {
        title: 'Insights Juridiques sur l Immigration au Bresil',
        subtitle:
          'Parcourez tous les insights par domaine, recherchez par sujet et faites defiler pour en voir davantage.',
        toolbar: 'Trouver des Insights par Domaine et Sujet',
        search: 'Rechercher par mot-cle, sujet, visa, residence, citoyennete...',
        count: 'Chargement des insights...',
        sortLabel: 'Trier les publications',
        sortNewest: 'Plus recentes',
        sortOldest: 'Plus anciennes',
        sortAZ: 'Titre A-Z',
        sortZA: 'Titre Z-A',
        loadMore: 'Charger plus d insights'
      }
    };
    const copy = copyByLocale[locale] || copyByLocale.en;

    let section = document.getElementById('blog-feed');
    if (!section) {
      const main = document.getElementById('main-content') || document.querySelector('main');
      if (!main) return;
      section = document.createElement('section');
      section.id = 'blog-feed';
      const footer = document.getElementById('footer-container');
      if (footer && footer.parentNode === document.body) {
        main.appendChild(section);
      } else {
        main.appendChild(section);
      }
    }

    if (!document.getElementById('insights-grid')) {
      const headingTag = document.querySelector('main h1') ? 'h2' : 'h1';
      section.className = 'py-6 py-lg-8 bg-dark-grey';
      section.innerHTML = `
        <div class="container">
          <div class="text-center mb-6" data-aos="fade-up">
            <${headingTag} class="display-5 fw-bold text-gold mb-3">${escapeHtml(copy.title)}</${headingTag}>
            <p class="mx-auto mb-0" style="max-width: 760px;">${escapeHtml(copy.subtitle)}</p>
            <div class="gold-line mx-auto"></div>
          </div>
          <div class="insights-toolbar mb-4" data-aos="fade-up" data-aos-delay="80">
            <h2 class="h4 text-gold mb-3">${escapeHtml(copy.toolbar)}</h2>
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
              <p class="mb-0 fw-semibold text-gold" id="insights-count">${escapeHtml(copy.count)}</p>
              <label class="visually-hidden" for="insights-search">${escapeHtml(copy.toolbar)}</label>
              <input class="form-control insights-search-input" id="insights-search" placeholder="${escapeHtml(copy.search)}" type="search"/>
            </div>
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
              <label class="small fw-semibold mb-0 text-gold" for="insights-sort">${escapeHtml(copy.sortLabel)}</label>
              <select class="form-select insights-sort-select" id="insights-sort">
                <option value="newest">${escapeHtml(copy.sortNewest)}</option>
                <option value="oldest">${escapeHtml(copy.sortOldest)}</option>
                <option value="title-asc">${escapeHtml(copy.sortAZ)}</option>
                <option value="title-desc">${escapeHtml(copy.sortZA)}</option>
              </select>
            </div>
            <div class="insights-hub-pages mb-3" id="insights-hub-pages"></div>
            <div class="insights-chip-wrap" id="insights-hub-filters"></div>
          </div>
          <div class="row g-4" data-aos="fade-up" data-aos-delay="140" id="insights-grid"></div>
          <div class="text-center mt-4">
            <button class="btn btn-outline-gold rounded-pill px-4" id="insights-load-more" type="button">${escapeHtml(copy.loadMore)}</button>
          </div>
        </div>
      `;
    }

    if (!document.getElementById('blog-feed-jsonld')) {
      const jsonld = document.createElement('script');
      jsonld.type = 'application/ld+json';
      jsonld.id = 'blog-feed-jsonld';
      jsonld.textContent = '{"@context":"https://schema.org","@type":"ItemList","name":"Brazil Immigration Insights Feed","itemListElement":[]}';
      document.body.appendChild(jsonld);
    }

    if (section.getAttribute('data-static-blog-feed') === 'true') return;

    if (!document.querySelector('script[src="/js/blog-feed.js"]')) {
      const script = document.createElement('script');
      script.src = '/js/blog-feed.js';
      script.defer = true;
      document.body.appendChild(script);
    }
  }

  async function syncKnowledgeHubDates() {
    if (!window.location.pathname.includes('/legal-knowledge-center/')) return;

    const { locale, englishPath } = detectLocaleAndPath(window.location.pathname);
    const normalizeSearchText = value =>
      (value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
    const localizeInsightPath = path => {
      const normalized = normalizePageHref(path || '');
      if (!normalized || normalized === '/index.html') return '';
      return locale === 'en' ? normalized : `/${locale}${normalized}`;
    };
    const isLatestUpdatesHeading = text => {
      const normalized = normalizeSearchText(text);
      return (
        normalized.includes('latest updates in this hub') ||
        normalized.includes('ultimas atualizacoes neste hub') ||
        normalized.includes('ultimas actualizaciones en este centro') ||
        normalized.includes('ultimas actualizaciones en este hub') ||
        normalized.includes('dernieres mises a jour dans ce hub')
      );
    };
    const isGenericUpdateLink = href => {
      const normalized = normalizePageHref(href || '');
      return (
        normalized === '/blog.html' ||
        normalized === '/insights.html' ||
        normalized === '/faq-hub.html' ||
        normalized === '/legal-knowledge-center.html' ||
        normalized === '/index.html'
      );
    };
    const normalizeTitleKey = value => normalizeSearchText(value).replace(/\s+/g, ' ').trim();

    let feed = null;
    try {
      const response = await fetch('/data/insights-feed.json', { cache: 'no-cache' });
      if (!response.ok) return;
      feed = await response.json();
    } catch {
      return;
    }

    const items = Array.isArray(feed?.items) ? feed.items : [];
    if (!items.length) return;

    const dateByPath = new Map();
    const titleToItem = new Map();
    const hubMatch = englishPath.match(/^\/legal-knowledge-center\/([^/]+)\.html$/);
    const currentHub = hubMatch ? hubMatch[1] : '';
    const itemsInCurrentHub = currentHub ? items.filter(item => item?.hub === currentHub) : items;

    items.forEach(item => {
      if (!item?.url) return;
      const normalizedUrl = normalizePageHref(item.url);
      if (item?.date) dateByPath.set(normalizedUrl, item.date);

      const titleKey = normalizeTitleKey(item.title || '');
      if (titleKey && !titleToItem.has(titleKey)) titleToItem.set(titleKey, item);
      const shortTitleKey = normalizeTitleKey(item.titleShort || '');
      if (shortTitleKey && !titleToItem.has(shortTitleKey)) titleToItem.set(shortTitleKey, item);
    });

    const latestHeading = [...document.querySelectorAll('main article h2')].find(item =>
      isLatestUpdatesHeading(item.textContent || '')
    );
    if (!latestHeading) return;

    const article = latestHeading.closest('article');
    if (!article) return;

    const englishFallbackLinksByIndex = new Map();
    if (locale !== 'en') {
      try {
        const response = await fetch(englishPath, { cache: 'no-cache' });
        if (response.ok) {
          const raw = await response.text();
          const parser = new DOMParser();
          const doc = parser.parseFromString(raw, 'text/html');
          const fallbackHeading = [...doc.querySelectorAll('main article h2')].find(node =>
            isLatestUpdatesHeading(node.textContent || '')
          );
          const fallbackArticle = fallbackHeading?.closest('article');
          fallbackArticle?.querySelectorAll('li').forEach((row, index) => {
            const fallbackLink = row.querySelector('a[href]');
            if (!fallbackLink) return;
            const fallbackHref = fallbackLink.getAttribute('href') || '';
            if (isGenericUpdateLink(fallbackHref)) return;
            englishFallbackLinksByIndex.set(index, normalizePageHref(fallbackHref));
          });
        }
      } catch {
        // Best-effort fallback only.
      }
    }

    const dateList = [];
    article.querySelectorAll('li span.small').forEach(stamp => stamp.remove());

    article.querySelectorAll('li').forEach((row, index) => {
      const link = row.querySelector('a[href]');
      if (!link) {
        row.childNodes.forEach(node => {
          if (node.nodeType !== Node.TEXT_NODE) return;
          node.nodeValue = (node.nodeValue || '').replace(/\s*\(\d{4}-\d{2}-\d{2}\)\s*/g, ' ');
        });
        return;
      }

      let href = link.getAttribute('href') || '';
      let key = normalizePageHref(href);

      if (isGenericUpdateLink(href)) {
        const labelKey = normalizeTitleKey(link.textContent || '');
        const preferred = itemsInCurrentHub.find(item => {
          const titleKey = normalizeTitleKey(item.title || '');
          const shortTitleKey = normalizeTitleKey(item.titleShort || '');
          return labelKey && (labelKey === titleKey || labelKey === shortTitleKey);
        });
        const matched = preferred || titleToItem.get(labelKey);

        if (matched?.url) {
          key = normalizePageHref(matched.url);
          href = localizeInsightPath(matched.url);
        } else {
          const fallbackPath = englishFallbackLinksByIndex.get(index);
          if (fallbackPath) {
            key = fallbackPath;
            href = localizeInsightPath(fallbackPath);
          }
        }
      }

      if (href && href !== link.getAttribute('href')) {
        link.setAttribute('href', href);
      }

      const resolvedDate = dateByPath.get(key);
      if (resolvedDate) dateList.push(resolvedDate);

      row.childNodes.forEach(node => {
        if (node.nodeType !== Node.TEXT_NODE) return;
        node.nodeValue = (node.nodeValue || '').replace(/\s*\(\d{4}-\d{2}-\d{2}\)\s*/g, ' ');
      });
    });

    if (!dateList.length) return;
    const mostRecent = dateList.slice().sort((a, b) => (a < b ? 1 : -1))[0];
    document.querySelectorAll('[data-last-updated]').forEach(node => {
      node.setAttribute('data-last-updated', mostRecent);
    });
  }

  async function ensureHubMostRequestedServices(locale, englishPath) {
    const match = englishPath.match(/^\/legal-knowledge-center\/([^/]+)\.html$/);
    if (!match) return;

    const hubToCategory = {
      'civil-law': 'civil-law',
      'family-law': 'family-law',
      'human-rights': 'human-rights',
      'brazilian-visas': 'brazilian-visas',
      'brazilian-residencies': 'brazilian-residencies',
      'brazilian-naturalisation': 'naturalisation',
      'other-immigration-services': 'other-services',
    };

    const categoryId = hubToCategory[match[1]];
    if (!categoryId) return;

    const heading = [...document.querySelectorAll('main article h2')].find(item =>
      /Most Requested Services/i.test(item.textContent || '')
    );
    if (!heading) return;
    const article = heading.closest('article');
    if (!article) return;

    const catalog = await loadServiceCatalog();
    const services = flattenServiceCatalog(catalog).filter(item => item.categoryId === categoryId);
    if (!services.length) return;

    const list = document.createElement('div');
    list.className = 'd-flex flex-wrap gap-2';
    services.forEach((service, index) => {
      const anchor = document.createElement('a');
      anchor.className = 'btn btn-outline-gold rounded-pill';
      if (index === 0) anchor.classList.add('most-requested-primary');
      anchor.href = locale === 'en' ? service.path : `/${locale}${service.path}`;
      anchor.textContent = service.name;
      list.appendChild(anchor);
    });

    const oldList = article.querySelector('ul, .d-flex.flex-wrap.gap-2');
    if (oldList) {
      oldList.replaceWith(list);
    } else {
      heading.insertAdjacentElement('afterend', list);
    }
  }

  function hashString(value) {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i += 1) {
      hash ^= value.charCodeAt(i);
      hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
    }
    return hash >>> 0;
  }

  function mulberry32(seed) {
    let state = seed >>> 0;
    return () => {
      state |= 0;
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffledBySeed(items, seed) {
    const rand = mulberry32(seed);
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildReviewsExperienceSection() {
    return null;
  }

  async function initializeGlobalReviewsTicker() {
    return;
  }

  async function initializeClientIndicatorsBar() {
    return;
  }

  function footerAuthorityCopy(locale) {
    const copy = {
      en: {
        ariaLabel: 'Why clients trust Monique Fernandes',
        items: [
          { label: 'Bar registration', value: 'OAB/BAR Registered Attorney' },
          { label: 'In practice', value: 'Since 2018' },
          { label: 'Languages', value: 'English and Portuguese' },
          { label: 'Service jurisdiction', value: 'Brazil with remote worldwide support' }
        ],
        note:
          'If you need guidance for your specific situation, book a confidential consultation with Attorney Monique Fernandes for personalised legal advice tailored to you.'
      },
      pt: {
        ariaLabel: 'Sinais profissionais de confianca',
        items: [
          { label: 'Registro', value: 'OAB/PR 108.616' },
          { label: 'Atuacao', value: 'Desde 2018' },
          { label: 'Idiomas', value: 'Ingles e portugues' },
          { label: 'Atendimento', value: 'Jurisdicao Brasil com suporte remoto' }
        ],
        note:
          'Se voce precisa de orientacao para sua situacao especifica, agende uma consulta confidencial com a advogada Monique Fernandes para orientacao juridica personalizada.'
      },
      es: {
        ariaLabel: 'Senales profesionales de confianza',
        items: [
          { label: 'Registro', value: 'OAB/PR 108.616' },
          { label: 'Practica', value: 'Desde 2018' },
          { label: 'Idiomas', value: 'Ingles y portugues' },
          { label: 'Atencion', value: 'Jurisdiccion Brasil con soporte remoto' }
        ],
        note:
          'Si necesita orientacion para su situacion especifica, reserve una consulta confidencial con la abogada Monique Fernandes para recibir asesoria legal personalizada.'
      },
      fr: {
        ariaLabel: 'Signaux professionnels de confiance',
        items: [
          { label: 'Inscription', value: 'OAB/PR 108.616' },
          { label: 'Pratique', value: 'Depuis 2018' },
          { label: 'Langues', value: 'Anglais et portugais' },
          { label: 'Service', value: 'Juridiction Bresil avec accompagnement a distance' }
        ],
        note:
          'Si vous avez besoin d orientation pour votre situation precise, reservez une consultation confidentielle avec l avocate Monique Fernandes pour un conseil juridique personnalise.'
      }
    };

    return copy[locale] || copy.en;
  }

  function initializeFooterAuthorityStrip(locale) {
    const footer = document.querySelector('.site-footer');
    if (!footer || footer.querySelector('.footer-authority-strip')) return;

    const container = footer.querySelector('.container-xxl');
    if (!container) return;

    const footerBottom = footer.querySelector('.footer-bottom');
    const copy = footerAuthorityCopy(locale);
    const strip = document.createElement('div');
    strip.className = 'footer-authority-strip';
    strip.setAttribute('aria-label', copy.ariaLabel);
    strip.innerHTML = `
      <div class="footer-authority-strip__grid">
        ${copy.items
          .map(
            item => `
              <article class="footer-authority-pill">
                <span class="footer-authority-pill__label">${escapeHtml(item.label)}</span>
                <strong class="footer-authority-pill__value">${escapeHtml(item.value)}</strong>
              </article>
            `
          )
          .join('')}
      </div>
      <p class="footer-authority-note mb-0">${escapeHtml(copy.note)}</p>
    `;

    if (footerBottom) {
      footerBottom.insertAdjacentElement('beforebegin', strip);
      return;
    }

    container.appendChild(strip);
  }

  function updateFooterYear() {
    const year = document.getElementById('footer-year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function activateDeferredFontawesome() {
    const link = document.querySelector('link[data-fontawesome-deferred="true"]');
    if (!link || link.media === 'all') return;

    const activate = () => {
      link.onload = null;
      link.media = 'all';
    };

    link.addEventListener('load', activate, { once: true });
    if (link.sheet) {
      activate();
      return;
    }
    window.setTimeout(activate, 1200);
  }
