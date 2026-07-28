  function injectThemeAssets() {
    const oldLux = document.getElementById('bootswatch-lux-theme');
    if (oldLux) oldLux.remove();

    if (!document.querySelector('link[href="/css/style.css"], link[href$="/css/style.css"]')) {
      const theme = document.createElement('link');
      theme.rel = 'stylesheet';
      theme.href = '/css/style.css';
      document.head.appendChild(theme);
    }

    if (!document.querySelector('link[href*="font-awesome"], link[href*="fontawesome"], link[href*="all.min.css"]')) {
      const icons = document.createElement('link');
      icons.rel = 'stylesheet';
      icons.href = '/assets/vendor/fontawesome/css/all.min.css';
      document.head.appendChild(icons);
    }
  }

  function normalizePageScaffold() {
    const body = document.body;
    if (!body) return;

    body.classList.add('site-page');
    if (!body.classList.contains('text-cream') && !body.classList.contains('text-white')) {
      body.classList.add('text-cream');
    }

    const sections = document.querySelectorAll('main > section, body > section');
    sections.forEach(section => {
      if (
        section.classList.contains('hero-section') ||
        section.classList.contains('page-hero') ||
        section.classList.contains('header-section') ||
        section.classList.contains('hero')
      ) {
        return;
      }

      if (!section.className.includes('bg-')) {
        section.classList.add('page-surface');
      }
    });

    const mainSections = Array.from(document.querySelectorAll('main > section'));
    mainSections.forEach((section, index) => {
      if (index < 2) return;
      if (
        section.classList.contains('hero-section') ||
        section.classList.contains('page-hero') ||
        section.classList.contains('header-section') ||
        section.classList.contains('hero')
      ) {
        return;
      }
      section.classList.add('cv-auto');
    });
  }

  function safeJsonParse(value, fallback) {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }

  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  function loadA11ySettings() {
    const raw = readStorage(A11Y_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_A11Y_SETTINGS };
    const parsed = safeJsonParse(raw, DEFAULT_A11Y_SETTINGS);
    return { ...DEFAULT_A11Y_SETTINGS, ...parsed };
  }

  function saveA11ySettings() {
    writeStorage(A11Y_STORAGE_KEY, JSON.stringify(a11ySettings));
  }

  function applyA11ySettings() {
    document.documentElement.style.fontSize = `${a11ySettings.fontScale}%`;
    document.documentElement.classList.toggle('theme-light', a11ySettings.theme === 'light');

    document.body.classList.toggle('a11y-dyslexia', a11ySettings.dyslexia);
    document.body.classList.toggle('a11y-autism', a11ySettings.autism);
    document.body.classList.toggle('a11y-blind', a11ySettings.blind);
    document.body.classList.toggle('a11y-high-contrast', a11ySettings.highContrast);
    document.body.classList.toggle('a11y-grayscale', a11ySettings.grayscale);

    document.body.classList.remove('a11y-protanopia', 'a11y-deuteranopia', 'a11y-tritanopia');
    if (a11ySettings.colorProfile !== 'none') {
      document.body.classList.add(`a11y-${a11ySettings.colorProfile}`);
    }
  }

  function resetA11ySettings() {
    a11ySettings = { ...DEFAULT_A11Y_SETTINGS };
    saveA11ySettings();
    applyA11ySettings();
    syncA11yControls();
  }

  function ensureContainer(id, prepend = false) {
    let element = document.getElementById(id);
    if (element) return element;

    element = document.createElement('div');
    element.id = id;

    if (prepend) {
      document.body.prepend(element);
    } else {
      document.body.appendChild(element);
    }

    return element;
  }

  async function loadComponent(file, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return false;

    const candidates = [`/${file}`, file];

    for (const candidate of candidates) {
      try {
        const response = await fetch(candidate, { cache: 'no-cache' });
        if (!response.ok) continue;
        container.innerHTML = await response.text();
        return true;
      } catch {
        // Continue to next candidate
      }
    }

    console.error(`Failed to fetch component: ${file}`);
    return false;
  }

  async function loadLocalizedComponent(file, locale, containerId) {
    const orderedFiles = locale === 'en' ? [file] : [`${locale}/${file}`, file];

    for (const candidate of orderedFiles) {
      const loaded = await loadComponent(candidate, containerId);
      if (loaded) return true;
    }

    return false;
  }

  function detectLocaleAndPath(pathname) {
    let locale = 'en';
    let path = pathname || '/';

    if (!path.startsWith('/')) path = `/${path}`;

    const localeMatch = path.match(/^\/(pt|es|fr)(\/.*|$)/i);
    if (localeMatch) {
      locale = localeMatch[1].toLowerCase();
      path = localeMatch[2] || '/';
    }

    if (path === '/') path = '/index.html';

    if (!path.endsWith('.html')) {
      path = path.endsWith('/') ? `${path}index.html` : `${path}.html`;
    }

    return { locale, englishPath: path };
  }

  function stripOrigin(href) {
    if (!href) return href;
    if (href.startsWith(SITE_ORIGIN)) return href.slice(SITE_ORIGIN.length);
    if (href.startsWith(window.location.origin)) return href.slice(window.location.origin.length);
    return href;
  }

  function splitHref(href) {
    const value = stripOrigin(href || '');
    const hashIndex = value.indexOf('#');
    const hash = hashIndex >= 0 ? value.slice(hashIndex) : '';
    const withoutHash = hashIndex >= 0 ? value.slice(0, hashIndex) : value;
    const queryIndex = withoutHash.indexOf('?');
    const query = queryIndex >= 0 ? withoutHash.slice(queryIndex) : '';
    const path = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;
    return { path, query, hash };
  }

  function toPublicPath(path) {
    let normalized = path || '/index.html';
    if (!normalized.startsWith('/')) normalized = `/${normalized}`;

    if (normalized === '/index.html') return '/';
    if (normalized.endsWith('/index.html')) return `${normalized.slice(0, -'/index.html'.length).replace(/\/+$/, '')}/`;
    if (normalized.endsWith('.html')) return normalized.slice(0, -5);
    return normalized;
  }

  function normalizeFilePath(pathname, stripLocale = false) {
    let normalized = pathname || '/';
    if (!normalized.startsWith('/')) normalized = `/${normalized}`;

    if (stripLocale) {
      normalized = normalized.replace(/^\/(pt|es|fr)(?=\/|$)/i, '');
      if (normalized === '') normalized = '/';
    }

    if (normalized === '/') return '/index.html';
    if (normalized === '/blog' || normalized === '/blog.html') return BLOG_LANDING_PATH;
    if (normalized === '/legal-insights' || normalized === LEGAL_INSIGHTS_STUB_PATH) return LEGAL_NEWS_LANDING_PATH;

    if (normalized.endsWith('/')) {
      const trimmed = normalized.slice(0, -1);
      if (trimmed === '') return '/index.html';
      const depth = trimmed.split('/').filter(Boolean).length;
      return depth <= 1 ? `${trimmed}.html` : `${normalized}index.html`;
    }

    if (!normalized.endsWith('.html')) {
      normalized = `${normalized}.html`;
    }

    return normalized;
  }

  function isLocalPreviewEnvironment() {
    const { protocol, hostname } = window.location;
    return (
      protocol === 'file:' ||
      LOCAL_PREVIEW_HOSTNAMES.has((hostname || '').toLowerCase()) ||
      /\.local$/i.test(hostname || '')
    );
  }

  function normalizeNavigableFilePath(path) {
    let normalized = path || '/index.html';
    if (!normalized.startsWith('/')) normalized = `/${normalized}`;

    if (normalized === '/') return '/index.html';

    const localeRootMatch = normalized.match(/^\/(pt|es|fr)(?:\/)?$/i);
    if (localeRootMatch) {
      return `/${localeRootMatch[1].toLowerCase()}/index.html`;
    }

    return normalizeLocalizedPath(normalized);
  }

  function toNavigablePath(path) {
    const normalized = normalizeNavigableFilePath(path);
    return isLocalPreviewEnvironment() ? normalized : toPublicPath(normalized);
  }

  function shouldNormalizeLocalPreviewHref(href) {
    if (!isLocalPreviewEnvironment()) return false;
    if (!shouldLocalizeHref(href)) return false;

    const candidate = stripOrigin(href || '');
    return candidate.startsWith('/');
  }

  function normalizeLocalPreviewHref(href) {
    const { path, query, hash } = splitHref(href);
    return `${normalizeNavigableFilePath(path || '/index.html')}${query}${hash}`;
  }

  function buildLocaleHref(targetLocale, englishPath) {
    const normalized = englishPath.startsWith('/') ? englishPath : `/${englishPath}`;
    const page = normalizePageHref(normalized || '/index.html');

    if (page === BLOG_LANDING_PATH) {
      return targetLocale === 'en' ? toNavigablePath(page) : toNavigablePath(`/${targetLocale}${BLOG_LOCALE_STUB_PATH}`);
    }

    if (targetLocale === 'en') return toNavigablePath(page);
    return toNavigablePath(`/${targetLocale}${page}`);
  }

  function shouldLocalizeHref(href) {
    if (!href) return false;

    const candidate = stripOrigin(href);
    if (!candidate) return false;

    if (
      candidate.startsWith('http://') ||
      candidate.startsWith('https://') ||
      candidate.startsWith('mailto:') ||
      candidate.startsWith('tel:') ||
      candidate.startsWith('javascript:') ||
      candidate.startsWith('data:') ||
      candidate.startsWith('#')
    ) {
      return false;
    }

    const { path } = splitHref(candidate);
    const absolute = path.startsWith('/') ? path : `/${path}`;
    const noLocale = absolute.replace(/^\/(pt|es|fr)(?=\/|$)/i, '');

    if (
      noLocale.startsWith('/assets/') ||
      noLocale.startsWith('/css/') ||
      noLocale.startsWith('/js/') ||
      noLocale.startsWith('/favicon/') ||
      noLocale.startsWith('/data/') ||
      noLocale.startsWith('/partials/')
    ) {
      return false;
    }

    if (noLocale === '/robots.txt' || noLocale === '/sitemap.xml') return false;

    return true;
  }

  function normalizePageHref(href) {
    const { path } = splitHref(href);
    const normalized = path.startsWith('/') ? path : `/${path}`;
    return normalizeFilePath(normalized, true);
  }

  function normalizeLocalizedPath(pathname) {
    return normalizeFilePath(pathname, false);
  }

  async function loadServiceCatalog() {
    if (serviceCatalogPromise) return serviceCatalogPromise;

    serviceCatalogPromise = fetch('/data/service-catalog.json', { cache: 'no-cache' })
      .then(response => (response.ok ? response.json() : null))
      .catch(() => null);

    return serviceCatalogPromise;
  }

  async function loadServiceMedia() {
    if (serviceMediaPromise) return serviceMediaPromise;

    serviceMediaPromise = fetch('/data/service-media.json', { cache: 'no-cache' })
      .then(response => (response.ok ? response.json() : null))
      .catch(() => null);

    return serviceMediaPromise;
  }

  function flattenServiceCatalog(catalog) {
    if (!catalog || !Array.isArray(catalog.categories)) return [];
    return catalog.categories.flatMap(category =>
      (category.services || []).map(service => ({
        ...service,
        categoryId: category.id || 'default',
        categoryName: category.name || 'Legal Services',
        categoryHub: category.hub || '/services.html'
      }))
    );
  }

  function inferCategoryFromPath(pathname) {
    if (pathname.startsWith('/services/civil/')) return 'civil-law';
    if (pathname.startsWith('/services/family/')) return 'family-law';
    if (pathname.startsWith('/services/human-rights/')) return 'human-rights';
    if (pathname.startsWith('/services/immigration-to-brazil/visas/')) return 'brazilian-visas';
    if (pathname.startsWith('/services/immigration-to-brazil/all-brazilian-visa-')) return 'brazilian-visas';
    if (pathname.startsWith('/services/immigration-to-brazil/residencies/')) return 'brazilian-residencies';
    if (pathname.startsWith('/services/immigration-to-brazil/all-brazilian-residencies-')) return 'brazilian-residencies';
    if (pathname.startsWith('/services/immigration-to-brazil/citizenship/')) return 'naturalisation';
    if (pathname.startsWith('/services/immigration-to-brazil/all-brazilian-naturalisation-')) return 'naturalisation';
    if (pathname.startsWith('/services/immigration-to-brazil/other/')) return 'other-services';
    if (pathname.startsWith('/services/immigration-to-brazil/all-brazilian-other-')) return 'other-services';
    return 'default';
  }

  function resolveServiceEntry(pathname, flattenedCatalog) {
    if (!flattenedCatalog.length) return null;
    return flattenedCatalog.find(item => normalizePageHref(item.path) === normalizePageHref(pathname)) || null;
  }

  function absoluteUrl(pathname) {
    try {
      return new URL(pathname, SITE_ORIGIN).toString();
    } catch {
      return SITE_ORIGIN;
    }
  }

  function readMetaContent(selector) {
    return document.querySelector(selector)?.getAttribute('content')?.trim() || '';
  }

  function upsertJsonLd(id, payload) {
    if (!payload) return;

    let script = document.getElementById(id);
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = id;
      document.head.appendChild(script);
    }

    script.textContent = JSON.stringify(payload);
  }

  function extractAccordionFaqEntries(limit = 8) {
    const entries = [];
    const seen = new Set();

    document.querySelectorAll('.accordion-item').forEach(item => {
      if (entries.length >= limit) return;

      const question = item.querySelector('.accordion-button, .accordion-header button')?.textContent?.replace(/\s+/g, ' ').trim();
      const answer = item.querySelector('.accordion-body')?.textContent?.replace(/\s+/g, ' ').trim();
      if (!question || !answer) return;

      const key = `${question}|${answer}`;
      if (seen.has(key)) return;
      seen.add(key);
      entries.push({ q: question, a: answer });
    });

    return entries;
  }

  function serviceFaqPairs(serviceName, categoryName, locale = 'en') {
    const byLocale = {
      en: [
        {
          q: `How does ${serviceName} usually start?`,
          a: `${serviceName} starts with consultation so the facts, timing, risks, and legal objective can be reviewed before advice or representation begins.`
        },
        {
          q: `Why is consultation required before legal advice in ${categoryName}?`,
          a: 'Even similar matters can require different strategies. Consultation clarifies the route, the main risks, and whether representation should move forward.'
        },
        {
          q: `Can ${serviceName} begin while I am outside Brazil?`,
          a: `Yes. Many ${serviceName.toLowerCase()} matters can begin remotely with consultation, strategy review, and next-step planning before any in-person step is needed.`
        },
        {
          q: 'What should I explain during consultation?',
          a: 'Explain your objective, the main facts, the timing involved, and any authority contact or urgency already affecting the matter.'
        },
        {
          q: 'How can Monique help before I take the next legal step?',
          a: 'Monique can review route fit, identify risks early, and define a more reliable strategy before filing, negotiating, or contacting authorities.'
        },
        {
          q: 'Can related family or cross-border issues be discussed together?',
          a: 'Yes. If the matter overlaps with family, status, or international issues, consultation can define how those points affect the overall strategy.'
        },
        {
          q: 'What if my case looks similar to another case?',
          a: 'Legal matters that look similar at first can still require different strategies once the facts, timing, and risks are reviewed individually.'
        },
        {
          q: 'What can I expect after consultation?',
          a: 'You can expect a clearer understanding of the legal route, the main risks involved, and the next step that makes sense for your situation.'
        },
        {
          q: 'Can Monique support more complex developments later on?',
          a: 'Yes. If the matter becomes more complex, the strategy can be adjusted and later representation can be discussed after consultation.'
        },
        {
          q: 'Is online legal support available for this service?',
          a: 'Yes. Consultation, preparation, and strategy discussions can often be handled remotely with structured communication.'
        }
      ],
      pt: [
        {
          q: `Como o servico ${serviceName} normalmente comeca?`,
          a: `O ${serviceName} comeca com consulta para revisar fatos, prazo, riscos e objetivo juridico antes de iniciar orientacao ou representacao.`
        },
        {
          q: `Por que a consulta e necessaria antes da orientacao juridica em ${categoryName}?`,
          a: 'Casos parecidos podem exigir estrategias diferentes. A consulta esclarece a rota, os riscos e se a representacao deve avancar.'
        },
        {
          q: `Posso iniciar ${serviceName} estando fora do Brasil?`,
          a: `Sim. Muitos casos podem comecar remotamente com consulta, revisao estrategica e definicao do proximo passo antes de qualquer etapa presencial.`
        },
        {
          q: 'O que devo explicar na consulta?',
          a: 'Explique seu objetivo, os fatos principais, o prazo envolvido e qualquer urgencia ou contato com autoridade ja existente.'
        },
        {
          q: 'Como a Monique ajuda antes do proximo passo juridico?',
          a: 'A Monique revisa a adequacao da rota, identifica riscos cedo e define uma estrategia mais segura antes de protocolo, negociacao ou contato com autoridade.'
        },
        {
          q: 'Questoes familiares ou internacionais podem entrar na mesma consulta?',
          a: 'Sim. Se o caso se conecta com familia, status ou situacoes internacionais, a consulta pode alinhar esses pontos na estrategia juridica.'
        },
        {
          q: 'E se meu caso parecer igual ao de outra pessoa?',
          a: 'Mesmo casos parecidos podem exigir estrategias diferentes depois da analise individual de fatos, prazo e riscos.'
        },
        {
          q: 'O que acontece depois da consulta?',
          a: 'Depois da consulta, voce tera mais clareza sobre a rota juridica, os principais riscos e o proximo passo adequado para a sua situacao.'
        },
        {
          q: 'A Monique pode atuar se o caso ficar mais complexo?',
          a: 'Sim. Se a situacao evoluir, a estrategia pode ser ajustada e a representacao pode ser discutida depois da consulta.'
        },
        {
          q: 'Existe atendimento online para este servico?',
          a: 'Sim. Consulta, preparacao e estrategia podem ser conduzidas online em muitos casos.'
        }
      ],
      es: [
        {
          q: `Como suele comenzar el servicio ${serviceName}?`,
          a: `El ${serviceName} comienza con consulta para revisar hechos, plazos, riesgos y objetivo legal antes de iniciar orientacion o representacion.`
        },
        {
          q: `Por que la consulta es necesaria antes de la orientacion legal en ${categoryName}?`,
          a: 'Casos parecidos pueden exigir estrategias distintas. La consulta aclara la ruta, los riesgos y si la representacion debe avanzar.'
        },
        {
          q: `Puedo iniciar ${serviceName} estando fuera de Brasil?`,
          a: `Si. Muchas etapas pueden comenzar a distancia con consulta, revision estrategica y definicion del siguiente paso antes de cualquier actuacion presencial.`
        },
        {
          q: 'Que debo explicar durante la consulta?',
          a: 'Explique su objetivo, los hechos principales, el plazo involucrado y cualquier urgencia o contacto previo con autoridades.'
        },
        {
          q: 'Como ayuda Monique antes del siguiente paso legal?',
          a: 'Monique revisa la ruta, identifica riesgos temprano y define una estrategia mas segura antes de presentar, negociar o contactar autoridades.'
        },
        {
          q: 'Pueden tratarse temas familiares o internacionales en la misma consulta?',
          a: 'Si. Si el asunto se conecta con familia, estatus o temas internacionales, la consulta puede alinear esos puntos dentro de la estrategia legal.'
        },
        {
          q: 'Que pasa si mi caso parece igual al de otra persona?',
          a: 'Incluso casos que parecen iguales pueden requerir estrategias distintas despues de revisar hechos, plazos y riesgos de manera individual.'
        },
        {
          q: 'Que puedo esperar despues de la consulta?',
          a: 'Puede esperar mas claridad sobre la ruta legal, los riesgos principales y el siguiente paso que mejor encaja con su situacion.'
        },
        {
          q: 'Monique puede ayudar si el asunto se vuelve mas complejo?',
          a: 'Si. Si el asunto evoluciona, la estrategia puede ajustarse y la representacion puede evaluarse despues de la consulta.'
        },
        {
          q: 'Hay soporte legal online para este servicio?',
          a: 'Si. Consulta, preparacion y estrategia pueden gestionarse online en muchos casos.'
        }
      ],
      fr: [
        {
          q: `Comment le service ${serviceName} commence-t-il en general ?`,
          a: `Le ${serviceName} commence par une consultation afin de revoir les faits, les delais, les risques et l objectif juridique avant tout conseil ou toute representation.`
        },
        {
          q: `Pourquoi la consultation est-elle necessaire avant le conseil juridique en ${categoryName} ?`,
          a: 'Des dossiers qui se ressemblent peuvent exiger des strategies differentes. La consultation clarifie la voie, les risques et la suite eventuelle de la representation.'
        },
        {
          q: `Puis-je commencer ${serviceName} depuis l etranger ?`,
          a: `Oui. Beaucoup d etapes peuvent commencer a distance avec consultation, revue strategique et definition du prochain mouvement avant toute presence sur place.`
        },
        {
          q: 'Que faut-il expliquer pendant la consultation ?',
          a: 'Expliquez votre objectif, les faits principaux, le calendrier concerne et toute urgence ou contact prealable avec une autorite.'
        },
        {
          q: 'Comment Monique aide-t-elle avant le prochain pas juridique ?',
          a: 'Monique verifie la bonne voie, identifie les risques rapidement et definit une strategie plus sure avant depot, negociation ou contact avec une autorite.'
        },
        {
          q: 'Les questions familiales ou internationales peuvent-elles etre traitees ensemble ?',
          a: 'Oui. Si le dossier touche a la famille, au statut ou a un contexte international, la consultation peut aligner ces points dans une seule strategie.'
        },
        {
          q: 'Et si mon dossier ressemble a celui d une autre personne ?',
          a: 'Des dossiers apparemment proches peuvent quand meme exiger des strategies differentes apres revue individuelle des faits, delais et risques.'
        },
        {
          q: 'Que peut-on attendre apres la consultation ?',
          a: 'Vous pouvez attendre plus de clarte sur la voie juridique, les risques principaux et le prochain pas adapte a votre situation.'
        },
        {
          q: 'Monique peut-elle intervenir si le dossier devient plus complexe ?',
          a: 'Oui. Si le dossier evolue, la strategie peut etre ajustee et la representation peut etre discutee apres la consultation.'
        },
        {
          q: 'Le support juridique en ligne est-il disponible ?',
          a: 'Oui. La consultation, la preparation et la strategie peuvent souvent etre gerees en ligne.'
        }
      ]
    };
    return byLocale[locale] || byLocale.en;
  }

  function localizeHref(href, locale) {
    const { query, hash } = splitHref(href);
    const englishHref = normalizePageHref(href);

    let localizedPath = '';
    if (englishHref === BLOG_LANDING_PATH && locale !== 'en') {
      localizedPath = toNavigablePath(`/${locale}${BLOG_LOCALE_STUB_PATH}`);
    } else {
      localizedPath = locale === 'en' ? toNavigablePath(englishHref) : toNavigablePath(`/${locale}${englishHref}`);
    }
    return `${localizedPath}${query}${hash}`;
  }

  function localizeSharedComponentLinks(locale) {
    const containers = [
      document.getElementById('header-container'),
      document.getElementById('footer-container'),
      document.getElementById('top-utility-container')
    ];

    containers.forEach(container => {
      if (!container) return;

      container.querySelectorAll('a[href]').forEach(link => {
        if (link.hasAttribute('data-locale') || link.hasAttribute('data-no-locale')) return;

        const originalHref = link.getAttribute('href') || '';
        if (!shouldLocalizeHref(originalHref)) return;

        link.setAttribute('href', localizeHref(originalHref, locale));
      });
    });
  }

  function localizeDocumentLinks(locale) {
    document.querySelectorAll('a[href]').forEach(link => {
      if (link.hasAttribute('data-locale') || link.hasAttribute('data-no-locale')) return;
      if (link.closest('#top-utility-container [data-locale]')) return;

      const href = link.getAttribute('href') || '';
      if (!shouldLocalizeHref(href)) return;

      link.setAttribute('href', localizeHref(href, locale));
    });
  }

  function normalizeLinksForLocalPreview() {
    if (!isLocalPreviewEnvironment()) return;

    document.querySelectorAll('a[href]').forEach(link => {
      const href = link.getAttribute('href') || '';
      if (!shouldNormalizeLocalPreviewHref(href)) return;

      link.setAttribute('href', normalizeLocalPreviewHref(href));
    });
  }

  function getText(locale, key) {
    const dictionary = I18N[locale] || I18N.en;
    return dictionary[key] || I18N.en[key] || null;
  }

  function setLocaleItemState(item, isCurrent) {
    item.classList.toggle('active', isCurrent);
    if (isCurrent) {
      item.setAttribute('aria-current', 'true');
    } else {
      item.removeAttribute('aria-current');
    }
  }

  function countryLanguageSwitcherEntries(currentLocale, englishPath) {
    const body = document.body;
    if (!body || !body.classList.contains('country-landing-page')) return null;

    const sourcePath = normalizePageHref(body.getAttribute('data-country-source-path') || englishPath || '');
    const officialLocale = (body.getAttribute('data-country-official-locale') || '').trim();
    const officialPath = (body.getAttribute('data-country-official-path') || '').trim();
    const officialLabel = (body.getAttribute('data-country-official-label') || officialLocale.toUpperCase()).trim();
    const officialLanguage = (body.getAttribute('data-country-official-language') || officialLabel).trim();
    const officialBadge =
      COUNTRY_LANGUAGE_BADGE_OVERRIDES[officialLocale.toLowerCase()] ||
      ((officialLocale.split('-')[0] || officialLocale).trim() || officialLabel).slice(0, 3).toUpperCase();
    const pageVariant = (body.getAttribute('data-country-page-variant') || '').trim().toLowerCase();
    if (!sourcePath || sourcePath === '/services/immigration-to-brazil/by-country/index.html') return null;
    if (!officialLocale || !officialPath || !officialLabel) return null;

    const entries = [
      {
        key: 'en',
        label: 'EN',
        href: buildLocaleHref('en', sourcePath),
        ariaLabel: 'Switch language to English',
        lang: 'en',
        hreflang: 'en',
        active: pageVariant === 'en' || (!pageVariant && currentLocale === 'en')
      },
      {
        key: 'pt',
        label: 'PT',
        href: buildLocaleHref('pt', sourcePath),
        ariaLabel: 'Switch language to Portuguese',
        lang: 'pt',
        hreflang: 'pt',
        active: pageVariant === 'pt' || (!pageVariant && currentLocale === 'pt')
      },
      {
        key: officialLocale,
        label: officialBadge,
        href: toNavigablePath(officialPath),
        ariaLabel: `Switch language to ${officialLanguage}`,
        lang: officialLocale,
        hreflang: officialLocale,
        active:
          pageVariant === 'official' ||
          pageVariant === officialLocale ||
          (!pageVariant && currentLocale === officialLocale)
      }
    ];

    const seen = new Set();
    return entries.filter(entry => {
      const dedupeKey = entry.href;
      if (seen.has(dedupeKey) || !entry.href) return false;
      seen.add(dedupeKey);
      return true;
    });
  }

  function initializeCountryLanguageSwitcher(entries) {
    const localeItems = Array.from(document.querySelectorAll('[data-locale]'));
    if (!localeItems.length) return false;

    localeItems.forEach((item, index) => {
      const entry = entries[index];
      if (!entry) {
        item.hidden = true;
        item.style.display = 'none';
        item.removeAttribute('href');
        item.removeAttribute('aria-current');
        item.classList.remove('active');
        return;
      }

      item.hidden = false;
      item.style.removeProperty('display');
      item.textContent = entry.label;
      item.classList.toggle('utility-lang-link--wide', entry.label.length > 2);
      item.removeAttribute('data-i18n');
      item.setAttribute('data-locale', entry.key);
      item.setAttribute('href', entry.href);
      item.setAttribute('aria-label', entry.ariaLabel);
      item.setAttribute('lang', entry.lang);
      item.setAttribute('hreflang', entry.hreflang);
      item.setAttribute('data-locale-href', entry.href);
      setLocaleItemState(item, entry.active);

      item.addEventListener('click', event => {
        if (entry.active) {
          event.preventDefault();
          return;
        }

        event.preventDefault();
        if (entry.key === 'en' || entry.key === 'pt') {
          writeStorage(LOCALE_STORAGE_KEY, entry.key);
        }
        window.location.assign(entry.href);
      });
    });

    return true;
  }

  function syncCountryOfficialDocumentLanguage() {
    const body = document.body;
    if (!body) return;
    if ((body.getAttribute('data-country-page-variant') || '').trim().toLowerCase() !== 'official') return;

    const officialLocale = (body.getAttribute('data-country-official-locale') || '').trim();
    if (!officialLocale) return;
    document.documentElement.setAttribute('lang', officialLocale);
  }

  async function filterCountryLanguageSwitcherEntries(entries) {
    const filtered = [];

    for (const entry of entries) {
      if (entry.key === 'en' || entry.key === 'pt') {
        filtered.push(entry);
        continue;
      }

      try {
        const target = splitHref(entry.href).path || entry.href;
        const response = await fetch(normalizeNavigableFilePath(target), { method: 'HEAD', cache: 'no-cache' });
        if (response.ok || response.status === 405) {
          filtered.push(entry);
        }
      } catch {
        // Skip unavailable country-language variants.
      }
    }

    return filtered;
  }

  async function initLanguageSwitcher(currentLocale, englishPath) {
    const countryEntries = countryLanguageSwitcherEntries(currentLocale, englishPath);
    if (countryEntries?.length) {
      const availableEntries = await filterCountryLanguageSwitcherEntries(countryEntries);
      initializeCountryLanguageSwitcher(availableEntries);
      return;
    }

    document.querySelectorAll('[data-locale]').forEach(item => {
      const targetLocale = item.getAttribute('data-locale');
      if (!SUPPORTED_LOCALES.includes(targetLocale)) return;

      const targetHref = buildLocaleHref(targetLocale, englishPath);
      item.setAttribute('href', targetHref);
      item.setAttribute('data-locale-href', targetHref);
      setLocaleItemState(item, targetLocale === currentLocale);

      item.addEventListener('click', async event => {
        if (targetLocale === currentLocale) {
          event.preventDefault();
          return;
        }

        writeStorage(LOCALE_STORAGE_KEY, targetLocale);
      });
    });
  }

  function syncA11yControls() {
    const mapping = [
      ['a11y-dyslexia', 'dyslexia'],
      ['a11y-autism', 'autism'],
      ['a11y-blind', 'blind'],
      ['a11y-high-contrast', 'highContrast'],
      ['a11y-grayscale', 'grayscale']
    ];

    mapping.forEach(([id, key]) => {
      const input = document.getElementById(id);
      if (input) input.checked = Boolean(a11ySettings[key]);
    });

    const profile = document.getElementById('a11y-color-profile');
    if (profile) profile.value = a11ySettings.colorProfile;

    document.querySelectorAll('[data-font-scale]').forEach(button => {
      const target = Number(button.getAttribute('data-font-scale'));
      button.classList.toggle('active', target === Number(a11ySettings.fontScale));
    });

    document.querySelectorAll('[data-theme-mode]').forEach(button => {
      const mode = button.getAttribute('data-theme-mode');
      button.classList.toggle('active', mode === a11ySettings.theme);
    });
  }

  function initAccessibilityControls() {
    const toggle = document.getElementById('a11y-toggle');
    const panel = document.getElementById('a11y-panel');
    if (!toggle || !panel) return;

    if (!panel.id) panel.id = 'a11y-panel';
    toggle.setAttribute('aria-controls', panel.id);

    const focusableSelector =
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), '
      + 'a[href], [tabindex]:not([tabindex="-1"])';
    const closePanel = ({ restoreFocus = false } = {}) => {
      toggle.setAttribute('aria-expanded', 'false');
      panel.hidden = true;
      if (restoreFocus) toggle.focus();
    };
    const openPanel = () => {
      toggle.setAttribute('aria-expanded', 'true');
      panel.hidden = false;
      window.requestAnimationFrame(() => panel.querySelector(focusableSelector)?.focus());
    };

    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      if (expanded) closePanel();
      else openPanel();
    });

    panel.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      closePanel({ restoreFocus: true });
    });

    document.addEventListener('pointerdown', event => {
      if (panel.hidden || panel.contains(event.target) || toggle.contains(event.target)) return;
      closePanel();
    });

    const toggles = [
      ['a11y-dyslexia', 'dyslexia'],
      ['a11y-autism', 'autism'],
      ['a11y-blind', 'blind'],
      ['a11y-high-contrast', 'highContrast'],
      ['a11y-grayscale', 'grayscale']
    ];

    toggles.forEach(([id, key]) => {
      const input = document.getElementById(id);
      if (!input) return;

      input.addEventListener('change', () => {
        a11ySettings[key] = input.checked;
        saveA11ySettings();
        applyA11ySettings();
      });
    });

    const profile = document.getElementById('a11y-color-profile');
    if (profile) {
      profile.addEventListener('change', () => {
        a11ySettings.colorProfile = profile.value;
        saveA11ySettings();
        applyA11ySettings();
      });
    }

    document.querySelectorAll('[data-font-scale]').forEach(button => {
      button.addEventListener('click', () => {
        a11ySettings.fontScale = Number(button.getAttribute('data-font-scale'));
        saveA11ySettings();
        applyA11ySettings();
        syncA11yControls();
      });
    });

    document.querySelectorAll('[data-theme-mode]').forEach(button => {
      button.addEventListener('click', () => {
        a11ySettings.theme = button.getAttribute('data-theme-mode');
        saveA11ySettings();
        applyA11ySettings();
        syncA11yControls();
      });
    });

    const reset = document.getElementById('a11y-reset');
    if (reset) reset.addEventListener('click', resetA11ySettings);

    syncA11yControls();
  }
