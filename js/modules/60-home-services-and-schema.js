  function homeServicesShowcaseCopy(locale) {
    const copy = {
      en: {
        title: 'Detailed Service Catalogue',
        subtitle: 'Browse the full practice inventory across immigration, civil, family, human rights, and international matters.',
        cta: 'View service details'
      },
      pt: {
        title: 'Todos os Servicos Juridicos por Area',
        subtitle: 'Civil, familia, direitos humanos, vistos, residencias, cidadania e imigracao internacional.',
        cta: 'Ver detalhes do servico'
      },
      es: {
        title: 'Todos los Servicios Legales por Area',
        subtitle: 'Civil, familia, derechos humanos, visas, residencias, ciudadania e inmigracion internacional.',
        cta: 'Ver detalles del servicio'
      },
      fr: {
        title: 'Tous les Services Juridiques par Domaine',
        subtitle: 'Civil, famille, droits humains, visas, residences, citoyennete et immigration internationale.',
        cta: 'Voir les details du service'
      }
    };
    return copy[locale] || copy.en;
  }

  const HOME_SERVICE_TAB_CATEGORY = {
    civil: 'civil-law',
    family: 'family-law',
    'human-rights': 'human-rights',
    visas: 'brazilian-visas',
    residencies: 'brazilian-residencies',
    naturalisation: 'naturalisation',
    other: 'other-services',
  };

  const HOME_MISSING_SERVICE_IMAGE_BY_PATH = {
    '/services/civil/damages.html':
      '/assets/img/profile/services/all-legal-services/damages-brazil-civil-law-legal-claims-for-damages.webp',
    '/services/civil/professional-registration.html':
      '/assets/img/profile/services/all-legal-services/professional-registration-brazil-civil-law-legal-registration-for-professions.webp',
    '/services/immigration-to-brazil/residencies/cultural-exchange.html':
      '/assets/img/profile/services/all-legal-services/cultural-exchange-residency-brazil-immigration-law-long-term-legal-status-for-exchange-program-participants.webp',
    '/services/immigration-to-brazil/residencies/scientific-research.html':
      '/assets/img/profile/services/all-legal-services/scientific-research-residency-brazil-immigration-law-residence-permit-for-research-and-innovation.webp',
    '/services/immigration-to-brazil/citizenship/renouncing.html':
      '/assets/img/profile/services/all-legal-services/citizenship-renunciation-brazil-immigration-law-legal-process-to-renounce-brazilian-nationality.webp'
  };

  const SERVICE_CARD_ALIAS_BY_PATH = {
    '/services/immigration-to-brazil/residencies/cultural-exchange.html':
      '/services/immigration-to-brazil/residencies/educational-exchange.html',
    '/services/immigration-to-brazil/residencies/scientific-research.html':
      '/services/immigration-to-brazil/residencies/scientific.html',
    '/services/immigration-to-brazil/citizenship/renouncing.html':
      '/services/immigration-to-brazil/citizenship/renunciation.html'
  };

  const SERVICE_CATALOGUE_CATEGORY_FEATURED_PATH = {
    'civil-law': '/services/civil/apostille.html',
    'family-law': '/services/family/divorce.html',
    'human-rights': '/services/human-rights/refugee.html',
    'brazilian-visas': '/services/immigration-to-brazil/visas/digital-nomad.html',
    'brazilian-residencies': '/services/immigration-to-brazil/residencies/family-reunion.html',
    naturalisation: '/services/immigration-to-brazil/citizenship/ordinary.html',
    'other-services': '/services/immigration-to-brazil/other/consular-services.html',
  };

  const SERVICE_CATALOGUE_MANUAL_FALLBACKS = {
    '/services/civil/damages.html': {
      image: '/assets/img/profile/services/all-legal-services/damages-brazil-civil-law-legal-claims-for-damages.webp',
      names: {
        en: 'Damages',
        pt: 'Danos',
        es: 'Danos',
        fr: 'Dommages'
      },
      summaries: {
        en: 'Claims for material and moral damages.',
        pt: 'Pedidos de indenizacao por danos materiais e morais.',
        es: 'Reclamaciones por danos materiales y morales.',
        fr: 'Demandes d indemnisation pour dommages materiels et moraux.'
      }
    },
    '/services/civil/professional-registration.html': {
      image:
        '/assets/img/profile/services/all-legal-services/professional-registration-brazil-civil-law-legal-registration-for-professions.webp',
      names: {
        en: 'Professional Registration',
        pt: 'Registro Profissional',
        es: 'Registro Profesional',
        fr: 'Enregistrement Professionnel'
      },
      summaries: {
        en: 'Support with CREA, CRM, OAB and other validations.',
        pt: 'Suporte com CREA, CRM, OAB e outras validacoes profissionais.',
        es: 'Apoyo con CREA, CRM, OAB y otras validaciones profesionales.',
        fr: 'Support pour CREA, CRM, OAB et autres validations professionnelles.'
      }
    }
  };

  function inferHomeServiceImage(servicePath) {
    const normalized = normalizePageHref(servicePath);
    if (HOME_MISSING_SERVICE_IMAGE_BY_PATH[normalized]) {
      return HOME_MISSING_SERVICE_IMAGE_BY_PATH[normalized];
    }
    const inferredAsset = inferServiceCardAssetPath(normalized);
    return inferredAsset || '/assets/img/og-image.jpg';
  }

  function serviceCatalogueCategoryImageAlt(categoryName, locale) {
    const altByLocale = {
      en: `Representative image for ${categoryName} legal services in Brazil`,
      pt: `Imagem representativa de ${categoryName} para servicos juridicos no Brasil`,
      es: `Imagen representativa de ${categoryName} para servicios juridicos en Brasil`,
      fr: `Image representative de ${categoryName} pour les services juridiques au Bresil`
    };
    return altByLocale[locale] || altByLocale.en;
  }

  function resolveServiceMediaRecord(serviceMedia, servicePath) {
    const normalizedPath = normalizePageHref(servicePath || '');
    const aliasPath = SERVICE_CARD_ALIAS_BY_PATH[normalizedPath];
    return serviceMedia?.services?.[normalizedPath] || serviceMedia?.services?.[aliasPath] || null;
  }

  function inferServiceCardAssetPath(servicePath) {
    const normalizedPath = normalizePageHref(servicePath || '');
    const resolvedPath = SERVICE_CARD_ALIAS_BY_PATH[normalizedPath] || normalizedPath;
    const pathParts = resolvedPath.split('/').filter(Boolean);
    if (pathParts[0] !== 'services' || pathParts.length < 3) return '';

    const slug = pathParts[pathParts.length - 1].replace(/\.html$/i, '');
    const directory = pathParts.slice(1, -1).join('/');
    if (!slug || !directory) return '';

    return `/assets/img/services/cards/${directory}/${slug}.webp`;
  }

  function getServiceCatalogueCategoryMedia(categoryId, serviceMedia, locale, categoryName) {
    const featuredServicePath = SERVICE_CATALOGUE_CATEGORY_FEATURED_PATH[categoryId];
    const record = resolveServiceMediaRecord(serviceMedia, featuredServicePath);
    const image = record?.image || inferServiceCardAssetPath(featuredServicePath) || '/assets/img/og-image.jpg';
    const alt = record?.alts?.[locale] || record?.alts?.en || serviceCatalogueCategoryImageAlt(categoryName, locale);

    return {
      image,
      alt
    };
  }

  function getServiceCatalogueMedia(serviceMedia, servicePath, locale, serviceName, categoryName, categoryId) {
    const normalizedPath = normalizePageHref(servicePath || '');
    const manualFallback = SERVICE_CATALOGUE_MANUAL_FALLBACKS[normalizedPath];
    const record = resolveServiceMediaRecord(serviceMedia, normalizedPath);
    if (record && record.image) {
      return {
        image: record.image,
        alt: record.alts?.[locale] || record.alts?.en || `${serviceName} legal service in ${categoryName}`,
        name: record.names?.[locale] || record.names?.en || serviceName,
        summary: record.summaries?.[locale] || record.summaries?.en || ''
      };
    }

    const altByLocale = {
      en: `${serviceName} legal service image in ${categoryName}`,
      pt: `Imagem do servico ${serviceName} em ${categoryName}`,
      es: `Imagen del servicio ${serviceName} en ${categoryName}`,
      fr: `Image du service ${serviceName} en ${categoryName}`
    };

    return {
      image:
        manualFallback?.image ||
        inferServiceCardAssetPath(normalizedPath) ||
        getServiceCatalogueCategoryMedia(categoryId, serviceMedia, locale, categoryName).image ||
        '/assets/img/og-image.jpg',
      alt: altByLocale[locale] || altByLocale.en,
      name: manualFallback?.names?.[locale] || manualFallback?.names?.en || serviceName,
      summary: manualFallback?.summaries?.[locale] || manualFallback?.summaries?.en || ''
    };
  }

  function serviceCatalogueCopy(locale) {
    const copy = {
      en: {
        kicker: 'Services',
        title: 'Find the legal service that matches your situation',
        lead:
          'Start with the practice area, open the service page that fits your legal matter, and continue to consultation before advice or representation begins.',
        overviewKicker: 'Service overview',
        overviewTitle: 'Choose a service hub and continue to consultation',
        overviewSummary:
          'Use the catalogue to identify the right legal route, then open the service page that closely matches your situation.',
        indexLabel: 'Jump to a service hub',
        jumpToCluster: 'Open services',
        openCategory: 'Open hub',
        viewDetails: 'Open service page',
        ctaTitle: 'Need help choosing the right service?',
        ctaText:
          'A consultation is the first step before legal advice or representation. Use it to identify the appropriate legal route for your situation.',
        ctaPrimary: 'Book a Consultation',
        ctaSecondary: 'Send a WhatsApp Message',
        serviceUnit: 'service pages',
        stats: {
          categories: 'Service clusters',
          services: 'Service pages',
          support: 'Attorney-led'
        }
      },
      pt: {
        kicker: 'Servicos',
        title: 'Encontre o servico juridico que corresponde a sua situacao',
        lead:
          'Comece pela area, abra a pagina do servico mais adequada ao seu caso e siga para a consulta antes de qualquer orientacao ou representacao.',
        overviewKicker: 'Visao dos servicos',
        overviewTitle: 'Escolha um hub e siga para a consulta',
        overviewSummary:
          'Use o catalogo para identificar a rota juridica correta e abrir a pagina de servico mais adequada para a sua situacao.',
        indexLabel: 'Ir para um hub',
        jumpToCluster: 'Abrir servicos',
        openCategory: 'Abrir hub',
        viewDetails: 'Abrir pagina do servico',
        ctaTitle: 'Precisa identificar o servico certo?',
        ctaText:
          'A consulta e o primeiro passo antes da orientacao ou representacao juridica. Use a consulta para definir a rota mais adequada.',
        ctaPrimary: 'Agendar Consulta',
        ctaSecondary: 'Mensagem no WhatsApp',
        serviceUnit: 'paginas de servico',
        stats: {
          categories: 'Clusters de servico',
          services: 'Paginas de servico',
          support: 'Catalogo com estrategia'
        }
      },
      es: {
        kicker: 'Servicios',
        title: 'Encuentre el servicio legal que corresponde a su situacion',
        lead:
          'Empiece por el area, abra la pagina del servicio que mejor encaja con su asunto y siga a la consulta antes de la orientacion o representacion.',
        overviewKicker: 'Panorama de servicios',
        overviewTitle: 'Elija un hub y siga hacia la consulta',
        overviewSummary:
          'Use el catalogo para identificar la ruta legal correcta y abrir la pagina de servicio mas adecuada para su situacion.',
        indexLabel: 'Ir a un hub',
        jumpToCluster: 'Abrir servicios',
        openCategory: 'Abrir hub',
        viewDetails: 'Abrir pagina del servicio',
        ctaTitle: 'Necesita elegir el servicio correcto?',
        ctaText:
          'La consulta es el primer paso antes de la orientacion o representacion legal. Utilicela para definir la ruta mas adecuada.',
        ctaPrimary: 'Reservar Consulta',
        ctaSecondary: 'Mensaje por WhatsApp',
        serviceUnit: 'paginas de servicio',
        stats: {
          categories: 'Clusters de servicio',
          services: 'Paginas de servicio',
          support: 'Catalogo con estrategia'
        }
      },
      fr: {
        kicker: 'Services',
        title: 'Trouvez le service juridique adapte a votre situation',
        lead:
          'Commencez par le domaine, ouvrez la page de service la plus adaptee a votre dossier, puis passez a la consultation avant tout conseil ou toute representation.',
        overviewKicker: 'Vue des services',
        overviewTitle: 'Choisissez un hub puis passez a la consultation',
        overviewSummary:
          'Utilisez le catalogue pour identifier la bonne voie juridique puis ouvrir la page de service qui correspond a votre situation.',
        indexLabel: 'Aller vers un hub',
        jumpToCluster: 'Ouvrir les services',
        openCategory: 'Ouvrir le hub',
        viewDetails: 'Ouvrir la page de service',
        ctaTitle: 'Besoin de choisir le bon service ?',
        ctaText:
          'La consultation est la premiere etape avant tout conseil ou toute representation juridique. Utilisez-la pour definir une voie adaptee.',
        ctaPrimary: 'Reserver une consultation',
        ctaSecondary: 'Message WhatsApp',
        serviceUnit: 'pages de service',
        stats: {
          categories: 'Clusters de service',
          services: 'Pages de service',
          support: 'Catalogue guide par avocat'
        }
      }
    };
    return copy[locale] || copy.en;
  }

  function serviceCategoryCopy(categoryId, locale) {
    const base = {
      en: {
        'civil-law': {
          name: 'Civil Law',
          summary: 'Documentation, contracts, registrations, property, damages, and formal civil legal acts in Brazil.'
        },
        'family-law': {
          name: 'Family Law',
          summary: 'Marriage, divorce, custody, inheritance, paternity, adoption, and family protection matters.'
        },
        'human-rights': {
          name: 'Human Rights',
          summary: 'Protection-focused legal support where dignity, safety, identity, or status are at stake.'
        },
        'brazilian-visas': {
          name: 'Brazilian Visas',
          summary: 'Entry routes, temporary visas, special permissions, and consular strategy for Brazil.'
        },
        'brazilian-residencies': {
          name: 'Brazilian Residencies',
          summary: 'Residence authorization routes for family, work, study, humanitarian, and long-term status planning.'
        },
        naturalisation: {
          name: 'Brazilian Naturalisation',
          summary: 'Citizenship strategy, eligibility analysis, and naturalisation pathways under Brazilian law.'
        },
        'other-services': {
          name: 'Other Services',
          summary: 'Consular support, fines, appeals, criminal records, deportation defense, and adjacent immigration matters.'
        },
      },
      pt: {
        'civil-law': {
          name: 'Direito Civil',
          summary: 'Documentacao, contratos, registros, propriedade, indenizacao e atos civis formais no Brasil.'
        },
        'family-law': {
          name: 'Direito de Familia',
          summary: 'Casamento, divorcio, guarda, sucessao, paternidade, adocao e protecao familiar.'
        },
        'human-rights': {
          name: 'Direitos Humanos',
          summary: 'Atuacao juridica focada em dignidade, seguranca, identidade e protecao de direitos.'
        },
        'brazilian-visas': {
          name: 'Vistos Brasileiros',
          summary: 'Rotas de entrada, vistos temporarios, permissoes especiais e estrategia consular para o Brasil.'
        },
        'brazilian-residencies': {
          name: 'Residencias Brasileiras',
          summary: 'Autorizacoes de residencia para familia, trabalho, estudo, protecao humanitaria e permanencia.'
        },
        naturalisation: {
          name: 'Naturalizacao Brasileira',
          summary: 'Planejamento de cidadania, analise de elegibilidade e rotas de naturalizacao.'
        },
        'other-services': {
          name: 'Outros Servicos',
          summary: 'Suporte consular, multas, recursos, antecedentes e outras demandas migratorias.'
        },
      },
      es: {
        'civil-law': {
          name: 'Derecho Civil',
          summary: 'Documentacion, contratos, registros, propiedad, danos y actos civiles formales en Brasil.'
        },
        'family-law': {
          name: 'Derecho de Familia',
          summary: 'Matrimonio, divorcio, custodia, herencia, paternidad, adopcion y proteccion familiar.'
        },
        'human-rights': {
          name: 'Derechos Humanos',
          summary: 'Apoyo legal centrado en dignidad, seguridad, identidad y proteccion.'
        },
        'brazilian-visas': {
          name: 'Visas Brasileñas',
          summary: 'Rutas de entrada, visas temporales, permisos especiales y estrategia consular para Brasil.'
        },
        'brazilian-residencies': {
          name: 'Residencias Brasileñas',
          summary: 'Rutas de residencia por familia, trabajo, estudio, proteccion humanitaria y permanencia.'
        },
        naturalisation: {
          name: 'Naturalizacion Brasileña',
          summary: 'Estrategia de ciudadania, elegibilidad y rutas de naturalizacion bajo la ley brasileña.'
        },
        'other-services': {
          name: 'Otros Servicios',
          summary: 'Apoyo consular, multas, apelaciones, antecedentes y asuntos migratorios complementarios.'
        },
      },
      fr: {
        'civil-law': {
          name: 'Droit Civil',
          summary: 'Documents, contrats, enregistrements, propriete, dommages et actes civils formels au Bresil.'
        },
        'family-law': {
          name: 'Droit de la Famille',
          summary: 'Mariage, divorce, garde, succession, paternite, adoption et protection familiale.'
        },
        'human-rights': {
          name: 'Droits Humains',
          summary: 'Accompagnement juridique axe sur la dignite, la securite, l identite et la protection.'
        },
        'brazilian-visas': {
          name: 'Visas Bresiliens',
          summary: 'Routes d entree, visas temporaires, permissions speciales et strategie consulaire pour le Bresil.'
        },
        'brazilian-residencies': {
          name: 'Residences Bresiliennes',
          summary: 'Routes de residence pour famille, travail, etudes, protection humanitaire et sejour durable.'
        },
        naturalisation: {
          name: 'Naturalisation Bresilienne',
          summary: 'Strategie de citoyennete, analyse d eligibilite et voies de naturalisation.'
        },
        'other-services': {
          name: 'Autres Services',
          summary: 'Support consulaire, amendes, recours, antecedents et questions migratoires connexes.'
        },
      }
    };
    return (base[locale] && base[locale][categoryId]) || base.en[categoryId] || { name: 'Legal Services', summary: '' };
  }

  function serviceCategoryIcon(categoryId) {
    const iconByCategory = {
      'civil-law': 'fa-scale-balanced',
      'family-law': 'fa-people-roof',
      'human-rights': 'fa-hand-holding-heart',
      'brazilian-visas': 'fa-passport',
      'brazilian-residencies': 'fa-house-flag',
      naturalisation: 'fa-certificate',
      'other-services': 'fa-briefcase',
    };
    return iconByCategory[categoryId] || 'fa-scale-balanced';
  }

  function serviceSlugFromPath(servicePath) {
    const match = String(servicePath || '').match(/\/([^/]+)\.html$/);
    return match ? match[1] : '';
  }

  function serviceItemIcon(service, categoryId) {
    const slug = serviceSlugFromPath(service?.path);
    const iconBySlug = {
      apostille: 'fa-stamp',
      cnpj: 'fa-building',
      contracts: 'fa-file-signature',
      cpf: 'fa-id-card',
      damages: 'fa-money-bill-wave',
      debt: 'fa-hand-holding-dollar',
      defences: 'fa-shield-halved',
      indemnification: 'fa-sack-dollar',
      leasing: 'fa-key',
      licenses: 'fa-certificate',
      'name-change': 'fa-signature',
      notarization: 'fa-pen-nib',
      property: 'fa-house',
      'power-of-attorney': 'fa-file-signature',
      'professional-registration': 'fa-id-badge',
      adoption: 'fa-children',
      alimony: 'fa-wallet',
      birth: 'fa-baby',
      custody: 'fa-child-reaching',
      divorce: 'fa-heart-crack',
      'domestic-violence': 'fa-shield-heart',
      'foreign-divorce': 'fa-globe',
      guardianship: 'fa-hands-holding-child',
      'hague-convention': 'fa-scale-balanced',
      inheritance: 'fa-scroll',
      marriage: 'fa-ring',
      'marriage-by-proxy': 'fa-link',
      paternity: 'fa-dna',
      prenup: 'fa-file-contract',
      'stable-union': 'fa-house',
      asylum: 'fa-person-shelter',
      children: 'fa-child',
      disability: 'fa-wheelchair',
      discrimination: 'fa-scale-balanced',
      gender: 'fa-venus-mars',
      indigenous: 'fa-tree',
      lgbtq: 'fa-rainbow',
      'lgbtq-plus': 'fa-rainbow',
      privacy: 'fa-user-shield',
      refugee: 'fa-hand-holding-heart',
      trafficking: 'fa-shield-halved',
      workers: 'fa-helmet-safety',
      artistic: 'fa-masks-theater',
      business: 'fa-briefcase',
      'educational-exchange': 'fa-graduation-cap',
      'digital-nomad': 'fa-laptop',
      diplomatic: 'fa-building-columns',
      family: 'fa-people-roof',
      humanitarian: 'fa-hand-holding-heart',
      investor: 'fa-chart-line',
      journalist: 'fa-newspaper',
      medical: 'fa-briefcase-medical',
      religious: 'fa-place-of-worship',
      research: 'fa-microscope',
      retiree: 'fa-umbrella-beach',
      sports: 'fa-futbol',
      startup: 'fa-rocket',
      student: 'fa-graduation-cap',
      tourist: 'fa-camera',
      transit: 'fa-route',
      volunteer: 'fa-handshake-angle',
      work: 'fa-helmet-safety',
      cplp: 'fa-globe',
      'family-reunion': 'fa-people-roof',
      'health-treatment': 'fa-briefcase-medical',
      'scientific-research': 'fa-microscope',
      'skilled-worker': 'fa-helmet-safety',
      study: 'fa-graduation-cap',
      extraordinary: 'fa-certificate',
      ordinary: 'fa-certificate',
      provisional: 'fa-hourglass-half',
      special: 'fa-star',
      renouncing: 'fa-arrow-right-from-bracket',
      reacquisition: 'fa-rotate-left',
      appeals: 'fa-gavel',
      'consular-services': 'fa-building-columns',
      'criminal-records': 'fa-fingerprint',
      deportation: 'fa-plane-departure',
      extradition: 'fa-gavel',
      expulsion: 'fa-plane-departure',
      fines: 'fa-receipt',
      translation: 'fa-language',
      africa: 'fa-earth-africa',
      asia: 'fa-earth-asia',
      europe: 'fa-earth-europe',
      mercosul: 'fa-earth-americas',
      uk: 'fa-landmark',
      usa: 'fa-flag-usa'
    };
    return iconBySlug[slug] || serviceCategoryIcon(categoryId);
  }

  function buildServicesCatalogueMarkup(catalog, locale, serviceMedia) {
    const categories = Array.isArray(catalog?.categories) ? catalog.categories : [];
    const copy = serviceCatalogueCopy(locale);
    const allServices = flattenServiceCatalog(catalog);

    const indexMarkup = categories
      .map(category => {
        const categoryCopy = serviceCategoryCopy(category.id, locale);
        return `<a class="services-catalogue-index__link" href="#catalogue-${escapeHtml(category.id)}">${escapeHtml(categoryCopy.name)}</a>`;
      })
      .join('');

    const overviewCards = categories
      .map(category => {
        const categoryCopy = serviceCategoryCopy(category.id, locale);
        const categoryMedia = getServiceCatalogueCategoryMedia(category.id, serviceMedia, locale, categoryCopy.name);
        const serviceCount = Array.isArray(category.services) ? category.services.length : 0;
        const categoryIcon = serviceCategoryIcon(category.id);

        return `
          <article class="services-category-card">
            <div class="services-category-card__media">
              <img
                src="${escapeHtml(categoryMedia.image)}"
                alt="${escapeHtml(categoryMedia.alt)}"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div class="services-category-card__body">
              <div class="services-category-card__heading">
                <span class="services-category-card__icon" aria-hidden="true"><i class="fas ${categoryIcon}"></i></span>
                <div>
                  <p class="services-category-card__eyebrow mb-2">${escapeHtml(categoryCopy.name)}</p>
                  <h2 class="services-category-card__title h3">${escapeHtml(categoryCopy.name)}</h2>
                </div>
              </div>
              <p class="services-category-card__summary mb-0">${escapeHtml(categoryCopy.summary)}</p>
              <div class="services-category-card__footer">
                <span class="services-category-card__count">${escapeHtml(`${serviceCount} ${copy.serviceUnit}`)}</span>
                <a class="btn btn-outline-gold rounded-pill px-3" href="#catalogue-${escapeHtml(category.id)}">${escapeHtml(copy.jumpToCluster)}</a>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    const sectionsMarkup = categories
      .map(category => {
        const categoryCopy = serviceCategoryCopy(category.id, locale);
        const hubHref = localizeHref(category.hub || '/services.html', locale);
        const servicesMarkup = (category.services || [])
          .map((service, index) => {
            const serviceIcon = serviceItemIcon(service, category.id);
            const serviceCardMedia = getServiceCatalogueMedia(
              serviceMedia,
              service.path,
              locale,
              service.name,
              categoryCopy.name,
              category.id
            );
            const localizedServiceName = serviceCardMedia.name || service.name;
            const localizedServiceSummary =
              serviceCardMedia.summary || service.summary || `${localizedServiceName} legal support in Brazil.`;
            return `
              <article class="services-catalogue-item">
                <div class="services-catalogue-item__media">
                  <img
                    src="${escapeHtml(serviceCardMedia.image)}"
                    alt="${escapeHtml(serviceCardMedia.alt)}"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div class="services-catalogue-item__body">
                  <div class="services-catalogue-item__top">
                    <span class="services-catalogue-item__index">${String(index + 1).padStart(2, '0')}</span>
                    <span class="services-catalogue-item__icon" aria-hidden="true"><i class="fas ${serviceIcon}"></i></span>
                  </div>
                  <h3 class="services-catalogue-item__title h5">${escapeHtml(localizedServiceName)}</h3>
                  <p class="services-catalogue-item__summary mb-2">${escapeHtml(localizedServiceSummary)}</p>
                  <p class="services-catalogue-item__meta mb-0">${escapeHtml(categoryCopy.name)}</p>
                  <a class="services-catalogue-item__link" href="${escapeHtml(localizeHref(service.path, locale))}">
                    ${escapeHtml(copy.viewDetails)} <i aria-hidden="true" class="fas fa-arrow-right"></i>
                  </a>
                </div>
              </article>
            `;
          })
          .join('');

        return `
          <section class="services-catalogue-section" id="catalogue-${escapeHtml(category.id)}">
            <div class="services-catalogue-section__header">
              <div>
                <p class="services-catalogue-section__eyebrow mb-2">${escapeHtml(categoryCopy.name)}</p>
                <h2 class="services-catalogue-section__title h2">${escapeHtml(categoryCopy.name)}</h2>
                <p class="services-catalogue-section__summary mb-0">${escapeHtml(categoryCopy.summary)}</p>
              </div>
              <a class="btn btn-outline-gold rounded-pill px-4" href="${escapeHtml(hubHref)}">${escapeHtml(copy.openCategory)}</a>
            </div>
            <div class="services-catalogue-section__grid">
              ${servicesMarkup}
            </div>
          </section>
        `;
      })
      .join('');

    return `
      <div class="services-catalogue-app">
        <section class="services-catalogue-overview" id="services-catalogue-overview">
          <p class="services-catalogue-section__eyebrow mb-2">${escapeHtml(copy.overviewKicker)}</p>
          <h2 class="h2 mb-3">${escapeHtml(copy.overviewTitle)}</h2>
          <p class="services-catalogue-section__summary mb-0">${escapeHtml(copy.overviewSummary)}</p>
          <div class="services-catalogue-index" aria-label="${escapeHtml(copy.indexLabel)}">
            ${indexMarkup}
          </div>
          <div class="services-category-grid">
            ${overviewCards}
          </div>
        </section>
        ${sectionsMarkup}
        <section class="services-catalogue-cta">
          <div class="services-catalogue-cta__copy">
            <p class="services-catalogue-section__eyebrow mb-2">${escapeHtml(copy.kicker)}</p>
            <h2 class="h2 mb-2">${escapeHtml(copy.ctaTitle)}</h2>
            <p class="services-catalogue-section__summary mb-0">${escapeHtml(copy.ctaText)}</p>
          </div>
          <div class="d-grid d-sm-flex gap-3">
            <a class="btn btn-gold rounded-pill px-4" href="${escapeHtml(localizeHref('/book-consultation.html', locale))}">${escapeHtml(copy.ctaPrimary)}</a>
            <a class="btn btn-success rounded-pill px-4" href="https://wa.me/554399614034" target="_blank" rel="noopener noreferrer">${escapeHtml(copy.ctaSecondary)}</a>
          </div>
        </section>
      </div>
    `;
  }

  function scrollToServicesCatalogueTarget() {
    if (!window.location.hash) return;

    let requestedId = 'services-catalogue-overview';
    try {
      requestedId = decodeURIComponent(window.location.hash.slice(1)) || requestedId;
    } catch {
      requestedId = 'services-catalogue-overview';
    }

    const scrollTarget =
      document.getElementById(requestedId) || document.getElementById('services-catalogue-overview');

    if (!scrollTarget) return;

    const alignTarget = () => {
      scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    window.requestAnimationFrame(() => {
      alignTarget();
      window.setTimeout(alignTarget, 250);
    });
  }

  async function initializeServicesCataloguePage(locale, englishPath) {
    if (englishPath !== '/services.html') return;

    const heroShell = document.querySelector('.services-catalogue-hero-shell');
    const app = document.getElementById('services-catalogue-app');
    if (!heroShell || !app) return;

    const [catalog, serviceMedia] = await Promise.all([loadServiceCatalog(), loadServiceMedia()]);
    if (!catalog || !Array.isArray(catalog.categories)) return;

    const copy = serviceCatalogueCopy(locale);
    const categories = catalog.categories;
    const allServices = flattenServiceCatalog(catalog);

    heroShell.innerHTML = `
      <p class="section-kicker mb-2">${escapeHtml(copy.kicker)}</p>
      <h1 class="display-4 display-lg-3 fw-bold text-gold mb-3">${escapeHtml(copy.title)}</h1>
      <p class="services-catalogue-hero__lead mb-0">${escapeHtml(copy.lead)}</p>
      <div class="services-catalogue-hero__stats" aria-label="Catalogue statistics">
        <article class="services-catalogue-stat">
          <strong>${escapeHtml(String(categories.length))}</strong>
          <span>${escapeHtml(copy.stats.categories)}</span>
        </article>
        <article class="services-catalogue-stat">
          <strong>${escapeHtml(String(allServices.length))}</strong>
          <span>${escapeHtml(copy.stats.services)}</span>
        </article>
        <article class="services-catalogue-stat">
          <strong>All</strong>
          <span>${escapeHtml(copy.stats.support)}</span>
        </article>
      </div>
    `;

    app.innerHTML = buildServicesCatalogueMarkup(catalog, locale, serviceMedia);

    if (window.scrollY <= 24) {
      scrollToServicesCatalogueTarget();
    }
  }

  function buildMissingHomeServiceCard(service, categoryName, locale, ctaText) {
    const imageSrc = inferHomeServiceImage(service.path);
    const altByLocale = {
      en: `${service.name} legal support in ${categoryName}`,
      pt: `${service.name} servico juridico em ${categoryName}`,
      es: `${service.name} servicio legal en ${categoryName}`,
      fr: `${service.name} service juridique en ${categoryName}`
    };
    const summaryByLocale = {
      en: service.summary || `${service.name} legal service support in Brazil.`,
      pt: `${service.name}: suporte juridico especializado para este servico.`,
      es: `${service.name}: apoyo juridico especializado para este servicio.`,
      fr: `${service.name} : accompagnement juridique specialise pour ce service.`
    };
    const imageAlt = altByLocale[locale] || altByLocale.en;
    const summary = summaryByLocale[locale] || summaryByLocale.en;
    const card = document.createElement('div');
    card.className = 'col-md-4 col-lg-3';
    card.innerHTML = `
      <div class="service-card p-4 text-center border border-gold rounded bg-burgundy">
        <img alt="${escapeHtml(imageAlt)}" class="img-fluid mb-3" src="${escapeHtml(imageSrc)}" loading="lazy" decoding="async"/>
        <h3 class="fs-4 text-gold fw-bold mb-3">${escapeHtml(service.name)}</h3>
        <p class="text-light">${escapeHtml(summary)}</p>
        <a class="btn btn-outline-gold btn-lg text-white" href="${escapeHtml(localizeHref(service.path, locale))}">${escapeHtml(ctaText)}</a>
      </div>
    `;
    return card;
  }

  async function enhanceHomeServicesShowcase(locale, englishPath) {
    if (englishPath !== '/index.html') return;

    const tabs = document.getElementById('servicesTab');
    const tabContent = document.getElementById('servicesTabContent');
    if (!tabs || !tabContent) return;

    const section = tabs.closest('section');
    if (section) {
      section.classList.add('home-services-showcase');
      const heading = section.querySelector('h2');
      const copy = homeServicesShowcaseCopy(locale);
      if (heading) heading.textContent = copy.title;
      if (!section.querySelector('.home-services-showcase-intro')) {
        const intro = document.createElement('p');
        intro.className = 'home-services-showcase-intro text-center text-cream mb-4';
        intro.textContent = copy.subtitle;
        if (heading) heading.insertAdjacentElement('afterend', intro);
      }

      const narrativeTarget = document.getElementById('home-practice-catalog-anchor');
      if (narrativeTarget && section.previousElementSibling !== narrativeTarget) {
        narrativeTarget.insertAdjacentElement('afterend', section);
      }
    }

    const catalog = await loadServiceCatalog();
    if (!catalog || !Array.isArray(catalog.categories)) return;
    const categoryById = new Map(catalog.categories.map(category => [category.id, category]));
    const ctaText = homeServicesShowcaseCopy(locale).cta;

    Object.entries(HOME_SERVICE_TAB_CATEGORY).forEach(([paneId, categoryId]) => {
      const pane = tabContent.querySelector(`#${paneId}`);
      const category = categoryById.get(categoryId);
      if (!pane || !category) return;

      const row = pane.querySelector('.row.g-4, .row');
      if (!row) return;

      const existingLinks = new Set(
        [...row.querySelectorAll('a[href]')]
          .map(link => normalizePageHref(link.getAttribute('href') || ''))
          .filter(Boolean)
      );

      (category.services || []).forEach(service => {
        const normalizedPath = normalizePageHref(service.path || '');
        if (!normalizedPath || existingLinks.has(normalizedPath)) return;

        const card = buildMissingHomeServiceCard(service, category.name || 'Legal Services', locale, ctaText);
        row.appendChild(card);
        existingLinks.add(normalizedPath);
      });
    });
  }

  async function injectHomeBlogPreview(locale, englishPath) {
    if (englishPath !== '/index.html') return;
    if (document.getElementById('home-blog-preview')) return;

    let payload = null;
    const feedUrl = locale === 'en' ? '/data/insights-feed.json' : `/data/insights-feed.${locale}.json`;
    try {
      let response = await fetch(feedUrl, { cache: 'no-cache' });
      if (!response.ok && locale !== 'en') {
        response = await fetch('/data/insights-feed.json', { cache: 'no-cache' });
      }
      if (!response.ok) return;
      payload = await response.json();
    } catch {
      return;
    }

    const items = Array.isArray(payload?.items) ? payload.items : [];
    if (!items.length) return;

    const copyByLocale = {
      en: {
        kicker: 'Knowledge and Updates',
        title: 'Browse Legal Insights by Topic',
        subtitle:
          'Show more posts directly on the homepage, switch to the legal topic that matters to you, and keep the newest guidance first.',
        openBlog: 'Open Blog',
        allPosts: 'All Posts',
        sortLabel: 'Order',
        sortNewest: 'Newest first',
        sortOldest: 'Oldest first',
        countSuffix: 'posts',
        showingPrefix: 'Showing',
        loadMore: 'Load More Posts',
        readPost: 'Read post',
        fallbackMeta: 'Legal Insight'
      },
      pt: {
        kicker: 'Conteudo e Atualizacoes',
        title: 'Navegue pelos Insights Juridicos por Tema',
        subtitle:
          'Mostre mais publicacoes na pagina inicial, troque para o tema juridico mais relevante e mantenha o conteudo mais recente primeiro.',
        openBlog: 'Abrir Blog',
        allPosts: 'Todas as Publicacoes',
        sortLabel: 'Ordem',
        sortNewest: 'Mais recentes',
        sortOldest: 'Mais antigas',
        countSuffix: 'publicacoes',
        showingPrefix: 'Mostrando',
        loadMore: 'Carregar mais publicacoes',
        readPost: 'Ler publicacao',
        fallbackMeta: 'Insight Juridico'
      },
      es: {
        kicker: 'Contenido y Actualizaciones',
        title: 'Explore los Insights Legales por Tema',
        subtitle:
          'Muestre muchas mas publicaciones en la pagina inicial, cambie al tema legal que le interese y mantenga primero las mas recientes.',
        openBlog: 'Abrir Blog',
        allPosts: 'Todas las Publicaciones',
        sortLabel: 'Orden',
        sortNewest: 'Mas recientes',
        sortOldest: 'Mas antiguas',
        countSuffix: 'publicaciones',
        showingPrefix: 'Mostrando',
        loadMore: 'Cargar mas publicaciones',
        readPost: 'Leer publicacion',
        fallbackMeta: 'Insight Legal'
      },
      fr: {
        kicker: 'Contenu et Actualites',
        title: 'Parcourir les Insights Juridiques par Theme',
        subtitle:
          'Affichez beaucoup plus de publications sur la page d accueil, basculez vers le theme juridique utile et gardez les plus recentes en premier.',
        openBlog: 'Ouvrir le Blog',
        allPosts: 'Toutes les Publications',
        sortLabel: 'Ordre',
        sortNewest: 'Plus recentes',
        sortOldest: 'Plus anciennes',
        countSuffix: 'publications',
        showingPrefix: 'Affichage',
        loadMore: 'Charger plus de publications',
        readPost: 'Lire la publication',
        fallbackMeta: 'Insight Juridique'
      }
    };
    const copy = copyByLocale[locale] || copyByLocale.en;
    const dateLocaleByLang = {
      en: 'en-US',
      pt: 'pt-BR',
      es: 'es-ES',
      fr: 'fr-FR'
    };
    const categoryOrder = [
      'brazilian-naturalisation',
      'brazilian-residencies',
      'brazilian-visas',
      'civil-law',
      'family-law',
      'human-rights',
      'news',
      'other-immigration-services'
    ];
    const normalizeHomeBlogKey = value =>
      String(value || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
    const homeBlogExcludedFragments = [
      'the british government has announced a significant change to visa rules',
      'mexico confirms resumption of the electronic visa for brazilians'
    ];
    const normalizedItems = items
      .map(item => {
        const normalizedUrl = normalizePageHref(item.url || '');
        return {
          ...item,
          url: normalizedUrl || item.url || '/blog.html',
          hub: item.hub || '',
          hubLabel: item.hubLabel || item.hub || copy.fallbackMeta,
          image: item.image || '/assets/img/og-image.jpg'
        };
      })
      .filter(item => {
        if (!categoryOrder.includes(item.hub)) return false;
        const searchable = normalizeHomeBlogKey(
          `${item.titleShort || ''} ${item.title || ''} ${item.excerptShort || ''} ${item.excerpt || ''} ${item.url || ''}`
        );
        return !homeBlogExcludedFragments.some(fragment => searchable.includes(fragment));
      });
    const deduped = [];
    const seen = new Set();
    normalizedItems.forEach(item => {
      const titleKey = normalizeHomeBlogKey(item.titleShort || item.title || item.excerptShort || item.excerpt || item.url);
      const urlKey = normalizePageHref(item.url || '');
      if (!urlKey || seen.has(urlKey) || seen.has(titleKey)) return;
      seen.add(urlKey);
      seen.add(titleKey);
      deduped.push(item);
    });
    const sortItems = (list, sortMode) =>
      list.slice().sort((a, b) => {
        const aDate = Date.parse(a.date || '1970-01-01');
        const bDate = Date.parse(b.date || '1970-01-01');
        return sortMode === 'oldest' ? aDate - bDate : bDate - aDate;
      });
    const formatDate = value => {
      const parsed = new Date(value || '');
      if (Number.isNaN(parsed.getTime())) return '';
      return parsed.toLocaleDateString(dateLocaleByLang[locale] || 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    };
    const sorted = sortItems(deduped, 'newest');
    const hubs = categoryOrder
      .map(key => {
        const matches = sorted.filter(item => item.hub === key);
        if (!matches.length) return null;
        return {
          key,
          label: matches[0].hubLabel || key,
          count: matches.length
        };
      })
      .filter(Boolean);
    const batchSize = 30;
    let activeHub = 'all';
    let sortMode = 'newest';
    let visibleCount = batchSize;
    const localizePath = path => localizeHref(path, locale);
    const countLabel = count => `${count} ${copy.countSuffix}`;
    const buildCards = list =>
      list
        .map(
        item => `
          <article class="home-blog-card">
            <a class="home-blog-image-link" href="${localizePath(item.url || '/blog.html')}">
              <img src="${escapeHtml(item.image || '/assets/img/og-image.jpg')}" alt="${escapeHtml(item.imageAlt || item.title || 'Legal blog post preview')}" loading="lazy">
            </a>
            <div class="home-blog-card-body">
              <p class="home-blog-meta">
                <span>${escapeHtml(item.hubLabel || copy.fallbackMeta)}</span>
                <span aria-hidden="true">•</span>
                <time datetime="${escapeHtml(item.date || '')}">${escapeHtml(formatDate(item.date))}</time>
              </p>
              <h3><a href="${localizePath(item.url || '/blog.html')}">${escapeHtml(item.titleShort || item.title || 'Legal insight')}</a></h3>
              <p>${escapeHtml(sanitizeInsightExcerptText(item.excerptShort || item.excerpt || ''))}</p>
              <a class="home-blog-read" href="${localizePath(item.url || '/blog.html')}" aria-label="${escapeHtml(`${copy.readPost}: ${item.title || item.titleShort || 'Legal insight'}`)}">${escapeHtml(copy.readPost)}</a>
            </div>
          </article>
        `
        )
        .join('');

    const section = document.createElement('section');
    section.id = 'home-blog-preview';
    section.className = 'home-blog-preview py-6 py-lg-8';
    section.innerHTML = `
      <div class="container-xxl">
        <div class="home-blog-shell">
          <div class="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
            <div class="home-blog-heading">
              <p class="home-blog-kicker mb-1">${escapeHtml(copy.kicker)}</p>
              <h2 class="mb-2">${escapeHtml(copy.title)}</h2>
              <p class="home-blog-intro mb-0">${escapeHtml(copy.subtitle)}</p>
            </div>
            <a class="btn btn-outline-gold rounded-pill px-4" href="${localizePath('/blog.html')}">${escapeHtml(copy.openBlog)}</a>
          </div>
          <div class="home-blog-toolbar">
            <div class="home-blog-tabs" role="group" aria-label="${escapeHtml(copy.title)}">
              <button class="home-blog-tab is-active" type="button" data-hub="all">${escapeHtml(copy.allPosts)} <span>${escapeHtml(countLabel(sorted.length))}</span></button>
              ${hubs
                .map(
                  hub => `<button class="home-blog-tab" type="button" data-hub="${escapeHtml(hub.key)}">${escapeHtml(hub.label)} <span>${escapeHtml(countLabel(hub.count))}</span></button>`
                )
                .join('')}
            </div>
            <div class="home-blog-controls">
              <label class="home-blog-sort-label" for="home-blog-sort">${escapeHtml(copy.sortLabel)}</label>
              <select class="form-select home-blog-sort-select" id="home-blog-sort">
                <option value="newest">${escapeHtml(copy.sortNewest)}</option>
                <option value="oldest">${escapeHtml(copy.sortOldest)}</option>
              </select>
            </div>
          </div>
          <p class="home-blog-results-count mb-3" aria-live="polite"></p>
          <div class="home-blog-grid"></div>
          <div class="home-blog-actions" hidden>
            <button class="btn btn-outline-gold rounded-pill px-4 home-blog-load-more" type="button">${escapeHtml(copy.loadMore)}</button>
          </div>
        </div>
      </div>
    `;

    const grid = section.querySelector('.home-blog-grid');
    const tabs = Array.from(section.querySelectorAll('.home-blog-tab'));
    const resultsCount = section.querySelector('.home-blog-results-count');
    const sortSelect = section.querySelector('#home-blog-sort');
    const loadMoreButton = section.querySelector('.home-blog-load-more');
    const currentList = () => {
      const scoped = activeHub === 'all' ? deduped : deduped.filter(item => item.hub === activeHub);
      return sortItems(scoped, sortMode);
    };
    const renderCards = () => {
      const list = currentList();
      const visibleItems = list.slice(0, visibleCount);
      if (grid) grid.innerHTML = buildCards(visibleItems);
      if (resultsCount) {
        resultsCount.textContent = `${copy.showingPrefix} ${Math.min(visibleCount, list.length)} of ${list.length} ${copy.countSuffix}`;
      }
      if (loadMoreButton) {
        const allVisible = visibleCount >= list.length;
        loadMoreButton.disabled = allVisible;
        loadMoreButton.parentElement.hidden = allVisible;
      }
      tabs.forEach(tab => {
        const selected = (tab.getAttribute('data-hub') || 'all') === activeHub;
        tab.classList.toggle('is-active', selected);
        tab.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
    };

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        activeHub = tab.getAttribute('data-hub') || 'all';
        visibleCount = batchSize;
        renderCards();
      });
    });

    sortSelect?.addEventListener('change', event => {
      sortMode = event.target.value === 'oldest' ? 'oldest' : 'newest';
      visibleCount = batchSize;
      renderCards();
    });

    loadMoreButton?.addEventListener('click', () => {
      const list = currentList();
      visibleCount = Math.min(visibleCount + batchSize, list.length);
      renderCards();
    });

    renderCards();

    const target =
      document.getElementById('home-resource-capture') ||
      document.querySelector('#main-content .home-services-showcase') ||
      document.getElementById('servicesTab')?.closest('section');
    if (target) {
      target.insertAdjacentElement('afterend', section);
      return;
    }

    const main = document.getElementById('main-content');
    if (main) main.appendChild(section);
  }

  function buildBreadcrumbSchema() {
    const items = [];
    const breadcrumbItems = document.querySelectorAll('.auto-breadcrumb .breadcrumb-item');
    if (!breadcrumbItems.length) return null;

    breadcrumbItems.forEach((item, index) => {
      const link = item.querySelector('a');
      const name = link?.textContent?.trim() || item.textContent?.trim();
      if (!name) return;

      const url = link ? absoluteUrl(link.getAttribute('href') || '/') : absoluteUrl(window.location.pathname);
      items.push({
        '@type': 'ListItem',
        position: index + 1,
        name,
        item: url
      });
    });

    if (!items.length) return null;

    return {
      '@type': 'BreadcrumbList',
      itemListElement: items
    };
  }

  function buildLegalServiceProviderSchema() {
    return {
      '@type': 'LegalService',
      '@id': `${SITE_ORIGIN}/#legalservice`,
      name: 'Monique Fernandes Law',
      url: SITE_ORIGIN,
      telephone: '+554399614034',
      areaServed: [
        { '@type': 'Country', name: 'Brazil' },
        { '@type': 'Place', name: 'International' }
      ],
      availableLanguage: ['English', 'Portuguese'],
      sameAs: [
        'https://www.instagram.com/moniquefadv/',
        'https://www.facebook.com/moniquefadv/',
        'https://br.linkedin.com/in/moniquefadv/en'
      ]
    };
  }

  async function initializeServiceStructuredData(locale, englishPath) {
    const normalized = normalizePageHref(englishPath);
    if (normalized !== '/services.html' && !normalized.startsWith('/services/')) return;

    const [catalog, serviceMedia] = await Promise.all([loadServiceCatalog(), loadServiceMedia()]);
    if (!catalog || !Array.isArray(catalog.categories)) return;

    const currentUrl = absoluteUrl(window.location.pathname);
    const provider = buildLegalServiceProviderSchema();
    const breadcrumb = buildBreadcrumbSchema();
    const metaDescription = readMetaContent('meta[name="description"]');
    const ogImage = readMetaContent('meta[property="og:image"]');
    const firstImage = document.querySelector('main img')?.getAttribute('src') || '';
    const pageImage = absoluteUrl(ogImage || firstImage || '/assets/img/og-image.jpg');
    const graph = [provider];
    if (breadcrumb) graph.push(breadcrumb);

    if (normalized === '/services.html') {
      const copy = serviceCatalogueCopy(locale);
      const categories = catalog.categories.map((category, index) => {
        const categoryCopy = serviceCategoryCopy(category.id, locale);
        return {
          '@type': 'ListItem',
          position: index + 1,
          url: absoluteUrl(localizeHref(category.hub || '/services.html', locale)),
          name: categoryCopy.name,
          description: categoryCopy.summary
        };
      });

      graph.push({
        '@type': 'CollectionPage',
        name: copy.title,
        url: currentUrl,
        description: metaDescription || copy.lead,
        image: pageImage,
        isPartOf: SITE_ORIGIN,
        about: { '@id': `${SITE_ORIGIN}/#legalservice` },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: categories
        }
      });
    } else if (isServiceDetailPage(normalized)) {
      const flattenedCatalog = flattenServiceCatalog(catalog);
      const serviceEntry = resolveServiceEntry(normalized, flattenedCatalog);
      const categoryId = serviceEntry?.categoryId || inferCategoryFromPath(normalized);
      const categoryCopy = serviceCategoryCopy(categoryId, locale);
      const localizedService = getServiceCatalogueMedia(
        serviceMedia,
        normalized,
        locale,
        serviceEntry?.name || formatServiceTitleFromPath(normalized),
        categoryCopy.name
      );
      const pageTitle =
        document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() ||
        localizedService.name ||
        serviceEntry?.name ||
        formatServiceTitleFromPath(normalized);
      const description =
        localizedService.summary ||
        serviceEntry?.summary ||
        metaDescription ||
        `Legal support for ${pageTitle.toLowerCase()} with attorney-led preparation, documentation review, and structured case strategy.`;
      const faqEntries = extractAccordionFaqEntries(8);

      graph.push({
        '@type': 'Service',
        name: pageTitle,
        serviceType: categoryCopy.name,
        category: categoryCopy.name,
        description,
        url: currentUrl,
        image: pageImage,
        provider: { '@id': `${SITE_ORIGIN}/#legalservice` },
        areaServed: { '@type': 'Country', name: 'Brazil' },
        availableLanguage: ['English', 'Portuguese']
      });

      if (faqEntries.length) {
        graph.push({
          '@type': 'FAQPage',
          mainEntity: faqEntries.map(item => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a
            }
          }))
        });
      }
    } else {
      const categoryId = inferCategoryFromPath(normalized);
      const categoryCopy = serviceCategoryCopy(categoryId, locale);
      let services = flattenServiceCatalog(catalog).filter(item => item.categoryId === categoryId);
      if (!services.length && normalized.startsWith('/services/immigration-to-brazil/')) {
        const brazilCatalogIds = ['brazilian-visas', 'brazilian-residencies', 'naturalisation', 'other-services'];
        services = flattenServiceCatalog(catalog).filter(item => brazilCatalogIds.includes(item.categoryId));
      }
      const pageTitle =
        document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() ||
        categoryCopy.name ||
        'Legal Services';
      const description =
        metaDescription ||
        categoryCopy.summary ||
        'Browse attorney-led legal services with clear category structure and direct access to detailed service pages.';

      graph.push({
        '@type': 'CollectionPage',
        name: pageTitle,
        url: currentUrl,
        description,
        image: pageImage,
        about: { '@id': `${SITE_ORIGIN}/#legalservice` },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: services.map((service, index) => {
            const serviceCardMedia = getServiceCatalogueMedia(
              serviceMedia,
              service.path,
              locale,
              service.name,
              categoryCopy.name
            );
            return {
              '@type': 'ListItem',
              position: index + 1,
              url: absoluteUrl(localizeHref(service.path, locale)),
              name: serviceCardMedia.name || service.name,
              description: serviceCardMedia.summary || service.summary || ''
            };
          })
        }
      });
    }

    upsertJsonLd('services-structured-data', {
      '@context': 'https://schema.org',
      '@graph': graph
    });
  }

  function breadcrumbLabel(segment, locale) {
    const labels = {
      en: {
        about: 'About',
        blog: 'Blog',
        contact: 'Contact',
        'book-consultation': 'Book a Consultation',
        'legal-knowledge-center': 'Legal Knowledge Center',
        faq: 'FAQ',
        glossary: 'Glossary',
        fyi: 'FYI',
        insights: 'Insights',
        services: getText('en', 'nav.services') || 'Services',
        civil: serviceCategoryCopy('civil-law', 'en').name,
        family: serviceCategoryCopy('family-law', 'en').name,
        'human-rights': serviceCategoryCopy('human-rights', 'en').name,
        'immigration-to-brazil': 'Immigration to Brazil',
        visas: 'Visas',
        residencies: 'Residencies',
        citizenship: 'Citizenship',
        other: serviceCategoryCopy('other-services', 'en').name,
        'all-legal-services': 'All Legal Services'
      },
      pt: {
        about: 'Sobre',
        blog: getText('pt', 'nav.blog') || 'Blog',
        contact: getText('pt', 'nav.contact') || 'Contato',
        'book-consultation': getText('pt', 'nav.book_cta') || 'Agendar Consulta',
        'legal-knowledge-center': 'Centro de Conhecimento Juridico',
        faq: 'Perguntas Frequentes',
        glossary: 'Glossario',
        fyi: getText('pt', 'nav.fyi') || 'FYI',
        insights: getText('pt', 'nav.insights') || 'Insights',
        services: getText('pt', 'nav.services') || 'Servicos',
        civil: serviceCategoryCopy('civil-law', 'pt').name,
        family: serviceCategoryCopy('family-law', 'pt').name,
        'human-rights': serviceCategoryCopy('human-rights', 'pt').name,
        'immigration-to-brazil': 'Imigracao para o Brasil',
        visas: 'Vistos',
        residencies: 'Residencias',
        citizenship: 'Naturalizacao',
        other: serviceCategoryCopy('other-services', 'pt').name,
        'all-legal-services': 'Todos os Servicos Juridicos'
      },
      es: {
        about: 'Sobre',
        blog: getText('es', 'nav.blog') || 'Blog',
        contact: getText('es', 'nav.contact') || 'Contacto',
        'book-consultation': getText('es', 'nav.book_cta') || 'Reservar Consulta',
        'legal-knowledge-center': 'Centro de Conocimiento Juridico',
        faq: 'Preguntas Frecuentes',
        glossary: 'Glosario',
        fyi: getText('es', 'nav.fyi') || 'FYI',
        insights: getText('es', 'nav.insights') || 'Insights',
        services: getText('es', 'nav.services') || 'Servicios',
        civil: serviceCategoryCopy('civil-law', 'es').name,
        family: serviceCategoryCopy('family-law', 'es').name,
        'human-rights': serviceCategoryCopy('human-rights', 'es').name,
        'immigration-to-brazil': 'Inmigracion a Brasil',
        visas: 'Visas',
        residencies: 'Residencias',
        citizenship: 'Naturalizacion',
        other: serviceCategoryCopy('other-services', 'es').name,
        'all-legal-services': 'Todos los Servicios Legales'
      },
      fr: {
        about: 'A propos',
        blog: getText('fr', 'nav.blog') || 'Blog',
        contact: getText('fr', 'nav.contact') || 'Contact',
        'book-consultation': getText('fr', 'nav.book_cta') || 'Reserver une consultation',
        'legal-knowledge-center': 'Centre de connaissances juridiques',
        faq: 'FAQ',
        glossary: 'Glossaire',
        fyi: getText('fr', 'nav.fyi') || 'FYI',
        insights: getText('fr', 'nav.insights') || 'Insights',
        services: getText('fr', 'nav.services') || 'Services',
        civil: serviceCategoryCopy('civil-law', 'fr').name,
        family: serviceCategoryCopy('family-law', 'fr').name,
        'human-rights': serviceCategoryCopy('human-rights', 'fr').name,
        'immigration-to-brazil': 'Immigration au Bresil',
        visas: 'Visas',
        residencies: 'Residences',
        citizenship: 'Naturalisation',
        other: serviceCategoryCopy('other-services', 'fr').name,
        'all-legal-services': 'Tous les Services Juridiques'
      }
    };

    if (labels[locale]?.[segment]) return labels[locale][segment];

    return segment
      .replace('.html', '')
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());
  }

  function currentBreadcrumbLabel(locale, englishPath) {
    if (englishPath === '/services.html') return getText(locale, 'nav.services') || 'Services';

    const heading = document.querySelector('main h1')?.textContent?.replace(/\s+/g, ' ').trim();
    if (heading) return heading;

    const title = document.title.replace(/\s*\|\s*Monique Fernandes Law\s*$/i, '').trim();
    if (title) return title;

    return breadcrumbLabel(serviceSlugFromPath(englishPath), locale);
  }

  function breadcrumbHref(segments, index) {
    const current = `/${segments.slice(0, index + 1).join('/')}`;

    const map = {
      '/services': '/services.html',
      '/services/civil': '/services/civil/all-civil-law-services.html',
      '/services/family': '/services/family/all-family-law-services.html',
      '/services/human-rights': '/services/human-rights/all-human-rights-services.html',
      '/services/immigration-to-brazil': '/services/immigration-to-brazil/all-immigration-to-brazil-services.html',
      '/services/immigration-to-brazil/visas': '/services/immigration-to-brazil/all-brazilian-visa-services.html',
      '/services/immigration-to-brazil/residencies': '/services/immigration-to-brazil/all-brazilian-residencies-services.html',
      '/services/immigration-to-brazil/citizenship': '/services/immigration-to-brazil/all-brazilian-naturalisation-services.html',
      '/services/immigration-to-brazil/other': '/services/immigration-to-brazil/all-brazilian-other-services.html',
    };

    return map[current] || null;
  }

  function initializeBreadcrumbs(locale, englishPath) {
    if (document.querySelector('.auto-breadcrumb')) return;
    if (englishPath === '/index.html') return;

    const pathWithoutExt = englishPath.replace(/\.html$/, '');
    const segments = pathWithoutExt.split('/').filter(Boolean);
    if (!segments.length) return;

    const nav = document.createElement('nav');
    nav.className = 'auto-breadcrumb';
    nav.setAttribute('aria-label', 'Breadcrumb');

    const container = document.createElement('div');
    container.className = 'container-xxl';

    const list = document.createElement('ol');
    list.className = 'breadcrumb mb-0 py-2';

    const home = document.createElement('li');
    home.className = 'breadcrumb-item';
    home.innerHTML = `<a href="${locale === 'en' ? '/index.html' : `/${locale}/index.html`}">${escapeHtml(
      getText(locale, 'nav.home') || 'Home'
    )}</a>`;
    list.appendChild(home);

    segments.forEach((segment, index) => {
      const item = document.createElement('li');
      const isLast = index === segments.length - 1;
      item.className = `breadcrumb-item${isLast ? ' active' : ''}`;

      if (isLast) {
        item.setAttribute('aria-current', 'page');
        item.textContent = currentBreadcrumbLabel(locale, englishPath);
      } else {
        const href = breadcrumbHref(segments, index);
        if (href) {
          const localized = locale === 'en' ? href : `/${locale}${href}`;
          item.innerHTML = `<a href="${localized}">${escapeHtml(breadcrumbLabel(segment, locale))}</a>`;
        } else {
          item.textContent = breadcrumbLabel(segment, locale);
        }
      }

      list.appendChild(item);
    });

    container.appendChild(list);
    nav.appendChild(container);

    const headerContainer = document.getElementById('header-container');
    if (headerContainer) {
      headerContainer.insertAdjacentElement('afterend', nav);
    } else {
      document.body.prepend(nav);
    }
  }

