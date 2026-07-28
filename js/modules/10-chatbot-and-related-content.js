  function ensureNinaChatbot() {
    if (window.MoniqueNinaChatbot) return Promise.resolve(window.MoniqueNinaChatbot);
    if (ninaChatbotPromise) return ninaChatbotPromise;

    ninaChatbotPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[src="/js/nina-chatbot.js"]');
      if (existing) {
        existing.addEventListener('load', () => resolve(window.MoniqueNinaChatbot || {}), { once: true });
        existing.addEventListener('error', () => reject(new Error('Failed to load /js/nina-chatbot.js')), { once: true });
        return;
      }

      const script = document.createElement('script');
      script.src = '/js/nina-chatbot.js';
      script.async = true;
      script.addEventListener('load', () => resolve(window.MoniqueNinaChatbot || {}), { once: true });
      script.addEventListener('error', () => reject(new Error('Failed to load /js/nina-chatbot.js')), { once: true });
      document.head.appendChild(script);
    }).catch(error => {
      ninaChatbotPromise = null;
      throw error;
    });

    return ninaChatbotPromise;
  }

  async function initializeNinaChatbot(locale, englishPath) {
    try {
      const chatbot = await ensureNinaChatbot();
      if (chatbot && typeof chatbot.init === 'function') {
        chatbot.init({ locale, englishPath });
      }
    } catch (error) {
      console.error('Failed to initialize Nina chatbot.', error);
    }
  }

  function loadInsightsFeed(locale) {
    const safeLocale = locale === 'pt' || locale === 'es' || locale === 'fr' ? locale : 'en';
    if (insightsFeedPromises[safeLocale]) return insightsFeedPromises[safeLocale];

    insightsFeedPromises[safeLocale] = (async () => {
      const primary = safeLocale === 'en' ? '/data/insights-feed.json' : `/data/insights-feed.${safeLocale}.json`;
      let response = await fetch(primary, { cache: 'no-cache' });
      if (!response.ok && safeLocale !== 'en') {
        response = await fetch('/data/insights-feed.json', { cache: 'no-cache' });
      }
      if (!response.ok) throw new Error(`Failed to load insights feed: ${response.status}`);
      return response.json();
    })().catch(error => {
      insightsFeedPromises[safeLocale] = null;
      throw error;
    });

    return insightsFeedPromises[safeLocale];
  }

  function humanizeCountryName(slug) {
    return String(slug || '')
      .replace(/\.html$/i, '')
      .split(/[-_]+/)
      .filter(Boolean)
      .map(part => {
        const upper = part.toUpperCase();
        if (upper === 'UK') return 'UK';
        if (upper === 'USA') return 'USA';
        if (upper === 'UAE') return 'UAE';
        return part.charAt(0).toUpperCase() + part.slice(1);
      })
      .join(' ');
  }

  function inferLeadGenMeta(englishPath) {
    const path = normalizePageHref(englishPath || '');
    const leaf = path.split('/').filter(Boolean).pop() || '';

    if (path === '/services/immigration-to-brazil/by-country/index.html') {
      return {
        pageGroup: 'country_landing_index',
        hub: 'immigrate-to-brazil',
        subHub: 'country-landing',
        countryName: '',
        primaryHubs: ['brazilian-visas', 'brazilian-residencies', 'brazilian-naturalisation', 'other-immigration-services'],
        readMoreHref: '/blog.html?collection=immigrate-to-brazil'
      };
    }

    if (path.startsWith('/services/immigration-to-brazil/by-country/')) {
      return {
        pageGroup: 'country_landing',
        hub: 'immigrate-to-brazil',
        subHub: 'country-landing',
        countryName: humanizeCountryName(leaf),
        primaryHubs: ['brazilian-visas', 'brazilian-residencies', 'brazilian-naturalisation', 'other-immigration-services'],
        readMoreHref: '/blog.html?collection=immigrate-to-brazil'
      };
    }

    const routes = [
      {
        match: value =>
          value === '/services/civil/all-civil-law-services.html' || value.startsWith('/services/civil/'),
        meta: {
          pageGroup: 'service',
          hub: 'civil',
          subHub: '',
          primaryHubs: ['civil-law'],
          readMoreHref: '/blog.html?hub=civil-law'
        }
      },
      {
        match: value =>
          value === '/services/family/all-family-law-services.html' || value.startsWith('/services/family/'),
        meta: {
          pageGroup: 'service',
          hub: 'family',
          subHub: '',
          primaryHubs: ['family-law'],
          readMoreHref: '/blog.html?hub=family-law'
        }
      },
      {
        match: value =>
          value === '/services/human-rights/all-human-rights-services.html' || value.startsWith('/services/human-rights/'),
        meta: {
          pageGroup: 'service',
          hub: 'human-rights',
          subHub: '',
          primaryHubs: ['human-rights'],
          readMoreHref: '/blog.html?hub=human-rights'
        }
      },
      {
        match: value => value === '/services/immigration-to-brazil/all-immigration-to-brazil-services.html',
        meta: {
          pageGroup: 'service_hub',
          hub: 'immigrate-to-brazil',
          subHub: '',
          primaryHubs: ['brazilian-visas', 'brazilian-residencies', 'brazilian-naturalisation', 'other-immigration-services'],
          readMoreHref: '/blog.html?collection=immigrate-to-brazil'
        }
      },
      {
        match: value =>
          value === '/services/immigration-to-brazil/all-brazilian-visa-services.html' ||
          value.startsWith('/services/immigration-to-brazil/visas/'),
        meta: {
          pageGroup: 'service',
          hub: 'immigrate-to-brazil',
          subHub: 'visas',
          primaryHubs: ['brazilian-visas'],
          readMoreHref: '/blog.html?hub=brazilian-visas'
        }
      },
      {
        match: value =>
          value === '/services/immigration-to-brazil/all-brazilian-residencies-services.html' ||
          value.startsWith('/services/immigration-to-brazil/residencies/'),
        meta: {
          pageGroup: 'service',
          hub: 'immigrate-to-brazil',
          subHub: 'residencies',
          primaryHubs: ['brazilian-residencies'],
          readMoreHref: '/blog.html?hub=brazilian-residencies'
        }
      },
      {
        match: value =>
          value === '/services/immigration-to-brazil/all-brazilian-naturalisation-services.html' ||
          value.startsWith('/services/immigration-to-brazil/citizenship/'),
        meta: {
          pageGroup: 'service',
          hub: 'immigrate-to-brazil',
          subHub: 'naturalisation',
          primaryHubs: ['brazilian-naturalisation'],
          readMoreHref: '/blog.html?hub=brazilian-naturalisation'
        }
      },
      {
        match: value =>
          value === '/services/immigration-to-brazil/all-brazilian-other-services.html' ||
          value.startsWith('/services/immigration-to-brazil/other/'),
        meta: {
          pageGroup: 'service',
          hub: 'immigrate-to-brazil',
          subHub: 'other-immigration',
          primaryHubs: ['other-immigration-services'],
          readMoreHref: '/blog.html?hub=other-immigration-services'
        }
      }
    ];

    for (const route of routes) {
      if (route.match(path)) return { ...route.meta, countryName: '' };
    }

    return null;
  }

  function buildRelatedInsightsItems(items, primaryHubs, limit = 20) {
    const list = Array.isArray(items) ? items : [];
    const seen = new Set();
    const result = [];
    const addItems = hubKeys => {
      list.forEach(item => {
        if (!hubKeys.includes(item.hub)) return;
        const key = `${item.url || ''}::${item.title || item.titleShort || ''}`;
        if (seen.has(key)) return;
        seen.add(key);
        result.push(item);
      });
    };

    addItems(primaryHubs);
    if (result.length < limit) addItems(['faq']);
    if (result.length < limit) addItems(['news']);

    return result
      .sort((a, b) => Date.parse(b.date || '1970-01-01') - Date.parse(a.date || '1970-01-01'))
      .slice(0, limit);
  }

  function sanitizeInsightExcerptText(value) {
    return String(value || '')
      .replace(
        /This legal guidance summarizes core eligibility criteria, document requirements, process steps, timeline expectations, and practical risk controls for safer filing decisions\.\.\./gi,
        'This legal guidance summarizes core eligibility criteria, process steps, timeline expectations, and practical risk controls for safer filing decisions...'
      )
      .replace(/\bdocument requirements\b/gi, 'pre-consultation points')
      .replace(/\brequired documents\b/gi, 'supporting information')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  async function injectRelatedInsightsSection(locale, englishPath) {
    const meta = inferLeadGenMeta(englishPath);
    if (!meta) return;
    if (document.getElementById('related-insights-updates')) return;

    let payload;
    try {
      payload = await loadInsightsFeed(locale);
    } catch {
      return;
    }

    const items = buildRelatedInsightsItems(payload?.items || [], meta.primaryHubs || [], 20);
    if (!items.length) return;

    const copyByLocale = {
      en: {
        kicker: 'Related insights and updates',
        title: 'Continue reading with recent posts',
        subtitle:
          meta.pageGroup === 'country_landing'
            ? `Short updates that support planning a move from ${meta.countryName} to Brazil.`
            : 'Helpful posts and updates connected to this legal topic.',
        readMore: 'Read more posts',
        readPost: 'Open post'
      },
      pt: {
        kicker: 'Insights e atualizacoes relacionadas',
        title: 'Continue lendo com publicacoes recentes',
        subtitle: 'Conteudo util ligado a este tema juridico.',
        readMore: 'Ler mais publicacoes',
        readPost: 'Abrir publicacao'
      },
      es: {
        kicker: 'Insights y actualizaciones relacionadas',
        title: 'Siga leyendo con publicaciones recientes',
        subtitle: 'Contenido util relacionado con este tema legal.',
        readMore: 'Leer mas publicaciones',
        readPost: 'Abrir publicacion'
      },
      fr: {
        kicker: 'Insights et actualites liees',
        title: 'Continuer avec des publications recentes',
        subtitle: 'Contenu utile lie a ce sujet juridique.',
        readMore: 'Lire plus de publications',
        readPost: 'Ouvrir la publication'
      }
    };
    const copy = copyByLocale[locale] || copyByLocale.en;
    const dateLocaleByLang = { en: 'en-US', pt: 'pt-BR', es: 'es-ES', fr: 'fr-FR' };
    const formatDate = value => {
      const parsed = new Date(value || '');
      if (Number.isNaN(parsed.getTime())) return '';
      return parsed.toLocaleDateString(dateLocaleByLang[locale] || 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    };
    const cards = items
      .map(item => {
        const href = localizeHref(item.url || '/blog.html', locale);
        const image = item.image || RELATED_INSIGHTS_FALLBACK_IMAGE;
        return `
          <div class="col-6 col-md-4 col-xl-2">
            <article class="insight-feed-card h-100">
              <a class="insight-feed-card__image-link" href="${escapeHtml(href)}">
                <img class="insight-feed-card__image" src="${escapeHtml(image)}" alt="${escapeHtml(item.imageAlt || item.title || 'Legal insight preview')}" loading="lazy" decoding="async"/>
              </a>
              <div class="insight-feed-card__body">
                <p class="insight-feed-card__meta mb-2">
                  <span class="insight-feed-card__hub">${escapeHtml(item.hubLabel || item.hub || 'Insight')}</span>
                  <span class="insight-feed-card__dot" aria-hidden="true">•</span>
                  <time datetime="${escapeHtml(item.date || '')}">${escapeHtml(formatDate(item.date))}</time>
                </p>
                <h3 class="insight-feed-card__title h5 mb-2"><a href="${escapeHtml(href)}">${escapeHtml(item.titleShort || item.title || 'Legal update')}</a></h3>
                <p class="insight-feed-card__excerpt mb-3">${escapeHtml(sanitizeInsightExcerptText(item.excerptShort || item.excerpt || ''))}</p>
                <a class="insight-feed-card__read" href="${escapeHtml(href)}">${escapeHtml(copy.readPost)}</a>
              </div>
            </article>
          </div>
        `;
      })
      .join('');

    const section = document.createElement('section');
    section.id = 'related-insights-updates';
    section.className = 'py-5';
    section.innerHTML = `
      <div class="container-xxl">
        <div class="enhancement-shell related-insights-shell">
          <div class="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
            <div>
              <p class="section-kicker mb-2">${escapeHtml(copy.kicker)}</p>
              <h2 class="h3 mb-2">${escapeHtml(copy.title)}</h2>
              <p class="mb-0">${escapeHtml(copy.subtitle)}</p>
            </div>
            <a class="btn btn-outline-gold rounded-pill px-4" href="${escapeHtml(localizeHref(meta.readMoreHref, locale))}">${escapeHtml(copy.readMore)}</a>
          </div>
          <div class="row g-4">
            ${cards}
          </div>
        </div>
      </div>
    `;

    const footerContainer = document.getElementById('footer-container');
    const target = document.querySelector('#main-content') || document.querySelector('main');
    if (footerContainer) {
      footerContainer.insertAdjacentElement('beforebegin', section);
    } else if (target) {
      target.appendChild(section);
    } else {
      document.body.appendChild(section);
    }
  }

