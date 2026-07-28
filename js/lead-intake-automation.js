(function () {
  'use strict';

  const LOCALE_PREFIX_RE = /^\/(pt|es|fr)(?=\/|$)/i;
  const SESSION_KEY = 'monique_lead_journey_v2';
  const STARTED_KEY = 'monique_form_started_v2';

  const journey = loadJourney();
  const startedForms = new WeakSet();
  let maxScrollDepth = 0;
  const startedAt = Date.now();

  function loadJourney() {
    const fallback = {
      entry_page: window.location.pathname,
      landing_page: window.location.href,
      previous_page: document.referrer || ''
    };

    try {
      const existing = JSON.parse(sessionStorage.getItem(SESSION_KEY) || '{}');
      const journeyState = {
        entry_page: existing.entry_page || fallback.entry_page,
        landing_page: existing.landing_page || fallback.landing_page,
        previous_page: document.referrer || existing.previous_page || ''
      };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(journeyState));
      return journeyState;
    } catch {
      return fallback;
    }
  }

  function qs(name) {
    return new URL(window.location.href).searchParams.get(name) || '';
  }

  function normalizeLocale(value) {
    const normalized = String(value || '').toLowerCase();
    if (normalized.startsWith('pt')) return 'pt';
    if (normalized.startsWith('es')) return 'es';
    if (normalized.startsWith('fr')) return 'fr';
    if (normalized.startsWith('en')) return 'en';
    return '';
  }

  function detectLocale() {
    const configLocale = normalizeLocale(window.MoniquePageContext?.page_locale || '');
    if (configLocale) return configLocale;

    const pathMatch = window.location.pathname.match(LOCALE_PREFIX_RE);
    if (pathMatch) return pathMatch[1].toLowerCase();

    const htmlLocale = normalizeLocale(document.documentElement.getAttribute('lang') || '');
    return htmlLocale || 'en';
  }

  function readPageContext() {
    const embedded = document.getElementById('page-context-data');
    if (embedded?.textContent) {
      try {
        const parsed = JSON.parse(embedded.textContent);
        if (parsed && typeof parsed === 'object') return parsed;
      } catch {
        // Continue with DOM-derived context.
      }
    }

    const canonical = document.querySelector('link[rel="canonical"]')?.href || window.location.href;
    const h1 = document.querySelector('main h1, h1')?.textContent?.replace(/\s+/g, ' ').trim() || document.title;
    const locale = detectLocale();
    return {
      page_url: window.location.href,
      page_path: window.location.pathname,
      page_slug: slugify(window.location.pathname.split('/').filter(Boolean).pop() || 'home'),
      page_title: document.title,
      page_h1: h1,
      canonical_url: canonical,
      page_locale: locale,
      html_lang: document.documentElement.getAttribute('lang') || locale,
      hreflang_group: canonical.replace(/^https?:\/\/[^/]+/, ''),
      translation_source: locale === 'en' ? 'source' : 'en',
      primary_keyword: h1.toLowerCase(),
      secondary_keywords: 'Brazil legal services, international clients',
      content_cluster: inferCluster(window.location.pathname),
      pillar_page: '/services',
      page_type: inferPageType(window.location.pathname),
      search_intent: 'informational',
      service_category: inferServiceCategory(window.location.pathname),
      service_subcategory: slugify(window.location.pathname.split('/').filter(Boolean).pop() || 'home'),
      practice_area: inferPracticeArea(window.location.pathname),
      topic_context: h1,
      target_audience: 'International clients with Brazil-connected legal matters',
      content_category: inferCluster(window.location.pathname),
      content_format: inferPageType(window.location.pathname),
      article_topic: h1,
      geo_focus: 'Brazil and international',
      brazil_related_topic: 'Brazil-connected legal matters',
      international_topic: 'International clients',
      featured_video_present: Boolean(document.querySelector('[data-brazil-video]')) ? 'true' : 'false',
      faq_present: Boolean(document.querySelector('[id*="faq" i], .faq, .accordion-item')) ? 'true' : 'false',
      oab_safe_page: 'true',
      contains_legal_disclaimer: 'true',
      contains_no_advice_notice: 'true',
      human_reviewed: 'pending',
      translation_reviewed: locale === 'en' ? 'source' : 'pending'
    };
  }

  function inferCluster(pathname) {
    const path = pathname.replace(LOCALE_PREFIX_RE, '') || '/';
    if (path.includes('/citizenship/')) return 'citizenship';
    if (path.includes('/immigration-to-brazil/')) return 'brazil-immigration';
    if (path.includes('/services/civil/') || path.includes('/services/family/') || path.includes('/services/human-rights/')) return 'international-services';
    if (path.includes('/fyi/')) return 'brazil-lifestyle';
    return 'international-services';
  }

  function inferPageType(pathname) {
    const path = pathname.replace(LOCALE_PREFIX_RE, '') || '/';
    if (path === '/' || path.endsWith('/index.html')) return 'homepage';
    if (path.includes('/services/')) return path.includes('/all-') ? 'hub' : 'service';
    if (path.includes('/insights/') || path.includes('/blog/') || path.includes('/fyi/')) return 'article';
    if (path.includes('/contact') || path.includes('/book-consultation')) return 'contact';
    if (path.includes('/about')) return 'about';
    return 'resource';
  }

  function inferPracticeArea(pathname) {
    const path = pathname.replace(LOCALE_PREFIX_RE, '') || '/';
    if (path.includes('/services/civil/')) return 'civil-law';
    if (path.includes('/services/family/')) return 'family-law';
    if (path.includes('/services/human-rights/')) return 'human-rights';
    if (path.includes('/services/immigration-to-brazil/')) return 'immigration-law';
    return inferCluster(path);
  }

  function inferServiceCategory(pathname) {
    const path = pathname.replace(LOCALE_PREFIX_RE, '') || '/';
    if (path.includes('/visas/')) return 'visa';
    if (path.includes('/residencies/')) return 'residency';
    if (path.includes('/citizenship/')) return 'citizenship';
    if (path.includes('/civil/')) return 'civil-law';
    if (path.includes('/family/')) return 'family-law';
    if (path.includes('/human-rights/')) return 'human-rights';
    return '';
  }

  function slugify(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  function ensureHidden(form, name, value) {
    let input = form.querySelector(`input[type="hidden"][name="${CSS.escape(name)}"]`);
    if (!input) {
      input = form.querySelector(`input[name="${CSS.escape(name)}"]`);
    }
    if (!input) {
      input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      form.appendChild(input);
    }
    input.value = value == null ? '' : String(value);
  }

  function getDeviceType() {
    const width = window.innerWidth || document.documentElement.clientWidth || 0;
    if (width < 768) return 'mobile';
    if (width < 1100) return 'tablet';
    return 'desktop';
  }

  function currentScrollDepth() {
    const doc = document.documentElement;
    const max = Math.max(doc.scrollHeight - window.innerHeight, 1);
    return Math.min(100, Math.round((window.scrollY / max) * 100));
  }

  function updateScrollDepth() {
    maxScrollDepth = Math.max(maxScrollDepth, currentScrollDepth());
  }

  function getChatbotState() {
    let state = {};
    try {
      state = JSON.parse(localStorage.getItem('monique_nina_chatbot_v1') || '{}');
    } catch {
      state = {};
    }
    return {
      chatbot_started: state.serviceId || state.question || state.submitted ? 'true' : '',
      chatbot_language: detectLocale(),
      chatbot_locale: detectLocale(),
      chatbot_flow: state.serviceId || '',
      chatbot_entry_point: state.question ? 'question' : '',
      chatbot_topic: state.question || state.customService || '',
      chatbot_exit_reason: state.submitted ? 'submitted' : '',
      chatbot_message_count: state.question ? '1' : '0'
    };
  }

  function dynamicPayload(form) {
    updateScrollDepth();
    const selected = form.querySelector('[name="service_interest"], [name="area"], select')?.value || '';
    return {
      page_url: window.location.href,
      page_path: window.location.pathname,
      page_title: document.title,
      visitor_language: navigator.language || '',
      browser_language: navigator.language || '',
      utm_source: qs('utm_source'),
      utm_medium: qs('utm_medium'),
      utm_campaign: qs('utm_campaign'),
      utm_content: qs('utm_content'),
      utm_term: qs('utm_term'),
      referrer: document.referrer || '',
      landing_page: journey.landing_page,
      entry_page: journey.entry_page,
      previous_page: journey.previous_page,
      cta_clicked: form.dataset.leadForm || form.dataset.formTitle || 'contact_form',
      scroll_depth: String(maxScrollDepth),
      time_on_page: String(Math.round((Date.now() - startedAt) / 1000)),
      internal_search_query: new URLSearchParams(window.location.search).get('q') || '',
      device_type: getDeviceType(),
      screen_size: `${window.screen.width}x${window.screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
      country: '',
      region: '',
      selected_service: selected,
      service_interest: selected || form.querySelector('[name="service_interest"]')?.value || '',
      submitted_at_iso: new Date().toISOString(),
      lead_id: `MF-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`,
      ...getChatbotState()
    };
  }

  function setupForm(form) {
    if (form.dataset.leadPayloadBound === 'true') return;
    form.dataset.leadPayloadBound = 'true';

    const context = readPageContext();
    window.MoniquePageContext = context;
    const staticPayload = {
      ...context,
      form_name: form.getAttribute('data-form-title') || form.id || 'site_form',
      form_location: form.closest('[data-page-contact-cta]') ? 'page_contact_cta' : 'inline',
      form_variant: form.getAttribute('data-form-variant') || 'static',
      submit_button_text: form.querySelector('button[type="submit"]')?.textContent?.replace(/\s+/g, ' ').trim() || '',
      conversion_type: form.getAttribute('data-lead-form') || 'contact',
      lead_type: 'website_contact',
      lead_language: context.page_locale,
      visitor_segment: 'international',
      international_client_interest: 'true',
      brazil_interest_context: context.brazil_related_topic || ''
    };

    Object.entries(staticPayload).forEach(([name, value]) => ensureHidden(form, name, value));
    Object.entries(dynamicPayload(form)).forEach(([name, value]) => ensureHidden(form, name, value));

    const syncSubject = () => {
      const topic = form.querySelector('[name="service_interest"], [name="area"], select')?.value || context.service_category || context.content_cluster;
      ensureHidden(form, '_subject', `${context.page_title}: ${topic}`);
    };

    form.addEventListener('focusin', () => {
      if (startedForms.has(form)) return;
      startedForms.add(form);
      try {
        sessionStorage.setItem(STARTED_KEY, 'true');
      } catch {
        // Ignore storage failures.
      }
    });

    form.addEventListener('change', syncSubject);
    form.addEventListener('submit', () => {
      Object.entries(dynamicPayload(form)).forEach(([name, value]) => ensureHidden(form, name, value));
      syncSubject();
    });

    syncSubject();
  }

  function setupForms() {
    document.querySelectorAll("form[action*='formspree.io']").forEach(setupForm);
  }

  window.addEventListener('scroll', updateScrollDepth, { passive: true });
  window.addEventListener('resize', updateScrollDepth, { passive: true });
  document.addEventListener('DOMContentLoaded', setupForms);
  window.addEventListener('load', setupForms, { once: true });
})();
