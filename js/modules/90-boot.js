  async function boot() {
    injectThemeAssets();
    activateDeferredFontawesome();
    normalizePageScaffold();
    applyA11ySettings();
    stripCommentArtifacts();
    sanitizeBrokenMarkupArtifacts();

    ensureContainer('top-utility-container', true);

    const locationInfo = detectLocaleAndPath(window.location.pathname);
    const suppressDirectoryEnhancements = locationInfo.englishPath === '/services/immigration-to-brazil/by-country/index.html';
    applyPageContext(locationInfo.englishPath);
    initializeBreadcrumbs(locationInfo.locale, locationInfo.englishPath);
    const breadcrumb = buildBreadcrumbSchema();
    if (breadcrumb) {
      upsertJsonLd('breadcrumb-structured-data', {
        '@context': 'https://schema.org',
        ...breadcrumb
      });
    }

    await loadLocalizedComponent('top-utility.html', locationInfo.locale, 'top-utility-container');
    await initLanguageSwitcher(locationInfo.locale, locationInfo.englishPath);
    initAccessibilityControls();

    await Promise.all([
      loadLocalizedComponent('header.html', locationInfo.locale, 'header-container'),
      loadLocalizedComponent('footer.html', locationInfo.locale, 'footer-container')
    ]);

    localizeSharedComponentLinks(locationInfo.locale);
    localizeDocumentLinks(locationInfo.locale);
    syncCountryOfficialDocumentLanguage();
    normalizeLinksForLocalPreview();
    await initializeNinaChatbot(locationInfo.locale, locationInfo.englishPath);
    initializeFooterAuthorityStrip(locationInfo.locale);

    initializeHeaderInteractions();
    setActiveNavigation(locationInfo.englishPath);
    normalizeSeoCoreNavigation(locationInfo.locale);
    reframeServiceHubForms(locationInfo.locale, locationInfo.englishPath);
    cleanServiceHubDocumentPrompts(locationInfo.locale, locationInfo.englishPath);
    normalizeServiceCopyPhrases(locationInfo.locale, locationInfo.englishPath);
    insertConsultationFlowBands(locationInfo.locale, locationInfo.englishPath);

    await initializeServiceEnhancementSection(locationInfo.locale, locationInfo.englishPath);
    await enhanceHomeServicesShowcase(locationInfo.locale, locationInfo.englishPath);
    await injectHomeBlogPreview(locationInfo.locale, locationInfo.englishPath);
    await initializeServicesCataloguePage(locationInfo.locale, locationInfo.englishPath);
    await initializeServiceStructuredData(locationInfo.locale, locationInfo.englishPath);
    if (!suppressDirectoryEnhancements) {
      await injectRelatedInsightsSection(locationInfo.locale, locationInfo.englishPath);
    }
    initializeFeedbackPage(locationInfo.locale, locationInfo.englishPath);
    if (!suppressDirectoryEnhancements) {
      await initializeGlobalReviewsTicker(locationInfo.locale);
      await initializeClientIndicatorsBar(locationInfo.locale);
    }
    await ensureHubMostRequestedServices(locationInfo.locale, locationInfo.englishPath);
    normalizeLeadGenerationButtons(locationInfo.locale, locationInfo.englishPath);
    await syncKnowledgeHubDates();
    localizeDocumentLinks(locationInfo.locale);

    normalizeHeadingHierarchyStyles();
    enforceHeadingTone();
    replaceYearsExperienceCopy(locationInfo.locale);
    emphasizeHeadingFirstWord();
    highlightMoniqueName();
    removeInstagramBlocks();
    removeNewsletterOpenLinks();
    removeFreshnessPolicyText();
    replaceLegacyGuidePhrases();
    standardizeSimpleContactForms();
    initializeServiceHubForms();
    fixTemplatePlaceholderLinks();
    ensureDocumentRequirementsConsultCta(locationInfo.locale, locationInfo.englishPath);
    removeBlogCoreServicesSection(locationInfo.englishPath);
    ensureBlogFeedExperience(locationInfo.locale, locationInfo.englishPath);
    ensureHeroTrustSignals(locationInfo.locale, locationInfo.englishPath);
    ensureHeroScrollIndicators(locationInfo.locale);
    enrichLogoAltText();
    ensureContextualImageAltText();
    ensureExternalResourcesScript();

    initializeAOS();
    initializeSmoothScroll();
    initializePremiumHeader();
    initializeBackToTop();
    ensureFloatingActionsStack();
    initializeHeroCanvas();
    initializeContactForm(locationInfo.locale);
    removeFloatingNewsletterBar();
    if (!suppressDirectoryEnhancements) {
      injectInlineNewsletterSection(locationInfo.locale);
    }
    initializeNewsletterForms(locationInfo.locale);
    initializeEbookGuideForms(locationInfo.locale);
    initializePremiumForms(locationInfo.locale);
    initializeCountryDirectory(locationInfo.locale, locationInfo.englishPath);
    const refreshPageExperience = () => {
      initializePageProgress(locationInfo.locale);
      initializeSectionDividers();
      initializeInteractiveSurfaces();
      initializePremiumCtas();
      initializePremiumMedia();
      initializeRevealSystem();
    };

    refreshPageExperience();
    window.setTimeout(refreshPageExperience, 1600);
    window.setTimeout(ensureFloatingActionsStack, 120);
    window.setTimeout(ensureFloatingActionsStack, 700);
    window.addEventListener('load', () => window.setTimeout(refreshPageExperience, 260), { once: true });
    window.addEventListener('load', () => window.setTimeout(ensureFloatingActionsStack, 260), { once: true });
    updateFooterYear();
    window.setTimeout(fixTemplatePlaceholderLinks, 700);

    const scrollArrow = document.getElementById('scroll-arrow');
    if (scrollArrow) {
      scrollArrow.addEventListener('click', () => {
        window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
      });
    }
  }

  function ensureExternalResourcesScript() {
    const pageLang = (document.documentElement.lang || '').toLowerCase();
    if (pageLang && !pageLang.startsWith('en')) return;
    if (!document.querySelector('[data-official-resources], [data-external-resources]')) return;
    if (document.querySelector('script[data-external-resources-script="true"], script[src="/js/external-resources.js"]')) return;

    const script = document.createElement('script');
    script.src = '/js/external-resources.js';
    script.defer = true;
    script.setAttribute('data-external-resources-script', 'true');
    document.head.appendChild(script);
  }

  window.addEventListener('DOMContentLoaded', boot);
})();
