  function isServiceDetailPage(pathname) {
    if (!pathname.includes('/services/')) return false;

    const file = pathname.split('/').pop() || '';
    if (!file.endsWith('.html')) return false;
    if (file.startsWith('all-') || file.endsWith('-services.html')) return false;

    return true;
  }

  function isServiceHubPage(pathname) {
    if (!pathname.includes('/services/')) return false;

    const file = pathname.split('/').pop() || '';
    if (!file.endsWith('.html')) return false;

    return file.startsWith('all-') || file.endsWith('-services.html');
  }

  function formatServiceTitleFromPath(pathname) {
    const file = pathname.split('/').pop() || '';

    return file
      .replace('.html', '')
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());
  }

  function normalizeRelatedServiceMatch(pathname) {
    const publicPath = toPublicPath(normalizePageHref(pathname || '/'));
    if (!publicPath || publicPath === '/') return '/';
    return publicPath.replace(/\/+$/, '');
  }

  function resolveRelatedServices(pathname, mapData) {
    if (!mapData) return [];

    const normalizedPath = normalizeRelatedServiceMatch(pathname);
    const sanitize = paths =>
      [...new Set((paths || []).filter(Boolean))].filter(path => normalizeRelatedServiceMatch(path) !== normalizedPath);

    const overrides = mapData.overrides || {};
    const overrideEntry = Object.entries(overrides).find(([key]) => normalizeRelatedServiceMatch(key) === normalizedPath);
    if (overrideEntry) {
      return sanitize(overrideEntry[1]);
    }

    const rules = mapData.rules || [];
    const rule = rules.find(item => normalizedPath.startsWith(normalizeRelatedServiceMatch(item.prefix)));
    if (rule && rule.related) {
      return sanitize(rule.related);
    }

    return sanitize(mapData.fallback || []);
  }

  function relatedLabel(pathname) {
    const file = pathname.split('/').pop() || pathname;

    return file
      .replace('.html', '')
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());
  }

  function serviceAuthorityCopy(locale) {
    const copy = {
      en: {
        attorneyEyebrow: 'About Monique',
        attorneyTitle: 'Legal guidance from Monique Fernandes',
        attorneyItems: [
          'Monique Fernandes is a Brazilian attorney serving clients since 2018.',
          'She is registered under OAB/PR 108.616 and focuses on immigration, civil, family, and human-rights matters connected to Brazil.',
          'Clients can work with her in English or Portuguese and receive remote Brazil-focused support when appropriate.'
        ],
        expectationsEyebrow: 'What you can expect',
        expectationsTitle: 'How Monique approaches this type of matter',
        expectationsItems: [
          'Careful review of the facts, timing, and likely authority expectations before major steps are taken.',
          'Clear communication about risks, route fit, and practical next steps.',
          'Confidential handling of sensitive facts and realistic legal guidance without promises about results.'
        ],
        note:
          'If you need legal advice for your specific situation, begin with a confidential consultation based on the facts, timing, and legal objective involved.'
      },
      pt: {
        attorneyEyebrow: 'Autoridade profissional',
        attorneyTitle: 'Quem conduz este servico',
        attorneyItems: [
          'Advogada Monique Fernandes, advogada brasileira atendendo clientes desde 2018.',
          'OAB/PR 108.616, com foco em imigracao, direito civil, familia e direitos humanos ligados ao Brasil.',
          'Atendimento em ingles e portugues, com suporte remoto para clientes no Brasil e no exterior.'
        ],
        expectationsEyebrow: 'Confianca e expectativas',
        expectationsTitle: 'O que o cliente pode esperar',
        expectationsItems: [
          'Orientacao clara sobre fatos, prazos e exigencias provaveis da autoridade.',
          'Tratamento confidencial de historicos privados e fatos sensiveis compartilhados na analise.',
          'Sem garantia de resultado: a orientacao juridica depende dos fatos e da analise da autoridade.'
        ],
        note:
          'Se voce precisa de orientacao juridica para o seu caso, o primeiro passo e a consulta confidencial.'
      },
      es: {
        attorneyEyebrow: 'Autoridad profesional',
        attorneyTitle: 'Quien presta este servicio',
        attorneyItems: [
          'Abogada Monique Fernandes, abogada brasilena que atiende clientes desde 2018.',
          'OAB/PR 108.616, con enfoque en inmigracion, derecho civil, familia y derechos humanos vinculados con Brasil.',
          'Atencion en ingles y portugues, con soporte remoto para clientes en Brasil y en el extranjero.'
        ],
        expectationsEyebrow: 'Confianza y expectativas',
        expectationsTitle: 'Lo que el cliente puede esperar',
        expectationsItems: [
          'Orientacion clara sobre hechos, tiempos y exigencias probables de la autoridad.',
          'Manejo confidencial de historias privadas y hechos sensibles compartidos en la revision legal.',
          'Sin garantia de resultado: la orientacion legal depende de los hechos y de la revision de la autoridad.'
        ],
        note:
          'Si necesita orientacion legal para su caso, el primer paso es la consulta confidencial.'
      },
      fr: {
        attorneyEyebrow: 'Autorite professionnelle',
        attorneyTitle: 'Qui assure ce service',
        attorneyItems: [
          'Avocate Monique Fernandes, avocate bresilienne au service des clients depuis 2018.',
          'OAB/PR 108.616, avec une pratique axee sur immigration, droit civil, famille et droits humains lies au Bresil.',
          'Communication en anglais et portugais, avec accompagnement a distance pour les clients au Bresil et a l etranger.'
        ],
        expectationsEyebrow: 'Confiance et attentes',
        expectationsTitle: 'Ce que les clients peuvent attendre',
        expectationsItems: [
          'Des conseils clairs sur les faits, les delais et les attentes probables des autorites.',
          'Un traitement confidentiel des histoires privees et faits sensibles partages pendant l analyse.',
          'Aucun resultat n est garanti: l orientation juridique depend des faits et de l examen de l autorite.'
        ],
        note:
          'Si vous avez besoin dun conseil juridique pour votre situation, commencez par une consultation confidentielle.'
      }
    };

    return copy[locale] || copy.en;
  }

  function consultationFlowCopy(locale) {
    const copy = {
      en: {
        navLinks: [
          { href: '/index.html', label: 'Home' },
          { href: '/services.html', label: 'Services' },
          { href: '/about.html', label: 'About' },
          { href: '/contact.html', label: 'Contact' },
          { href: '/book-consultation.html', label: 'Book a Consultation' }
        ],
        book: 'Book a Consultation',
        startWithConsultation: 'Start with Consultation',
        requestConsultation: 'Request Consultation',
        whatsapp: 'Send a WhatsApp Message',
        openServicePage: 'Open service page',
        startKicker: 'Consultation comes first',
        startTitleDetail: 'Legal advice for {service} starts with consultation',
        startTitleHub: 'Consultation is the first step before choosing the legal route',
        startTextDetail:
          'Before Monique Fernandes can provide legal advice or representation for {service}, consultation is required. The consultation allows the facts, timing, and strategy to be reviewed responsibly.',
        startTextHub:
          'Service hubs help you understand the available routes. Legal advice and representation still begin with consultation, because the facts and timing have to be reviewed individually.',
        analogy:
          'A doctor does not begin treatment before an appointment. A lawyer does not begin legal advice before consultation.',
        points: [
          'Understand the situation and the objective involved',
          'Review the legal route, risks, and timing',
          'Define the appropriate next legal step'
        ],
        midKicker: 'Why consultation matters',
        midTitle: 'Each legal matter needs individual review',
        midText:
          'Even matters that look similar at first may require different legal strategies. Consultation is how the route is defined carefully and responsibly.',
        endKicker: 'Next step',
        endTitle: 'Consultation before the next legal move',
        endText:
          'General information helps explain the service. Consultation is the step that turns that information into guidance for your specific situation.',
        whoTitle: 'Who usually uses this service',
        whyTitle: 'Why consultation helps',
        whyText:
          'Consultation reduces avoidable mistakes by clarifying the route, the main risks, and what should happen next before filings or commitments are made.',
        roadmapTitle: 'How legal work usually begins',
        roadmapSteps: [
          'Review the facts, timing, and legal objective',
          'Define the appropriate route and the main legal risks',
          'Prepare the next action, filing, or representation step',
          'Follow the matter with clear communication and next-step guidance'
        ],
        faqTitle: 'Questions people often ask before consultation',
        relatedTitle: 'Related services',
        allServices: 'All legal services',
        categoryHubSuffix: 'hub',
        formKicker: 'Consultation request',
        formTitle: 'Request consultation about {service}',
        formText:
          'Consultation is the first step before legal advice or representation. Explain your objective, timing, and the result you are trying to achieve.',
        formNote:
          'If you are unsure which route fits, say that directly. The consultation can clarify the correct service from the facts.'
      },
      pt: {
        navLinks: [
          { href: '/index.html', label: 'Inicio' },
          { href: '/services.html', label: 'Servicos' },
          { href: '/about.html', label: 'Sobre' },
          { href: '/contact.html', label: 'Contato' },
          { href: '/book-consultation.html', label: 'Agendar Consulta' }
        ],
        book: 'Agendar Consulta',
        startWithConsultation: 'Comecar com Consulta',
        requestConsultation: 'Solicitar Consulta',
        whatsapp: 'Mensagem no WhatsApp',
        openServicePage: 'Abrir pagina do servico',
        startKicker: 'A consulta vem primeiro',
        startTitleDetail: 'A orientacao juridica em {service} comeca com consulta',
        startTitleHub: 'A consulta e o primeiro passo antes de definir a rota juridica',
        startTextDetail:
          'Antes que Monique Fernandes possa orientar ou representar em {service}, a consulta e necessaria. A consulta permite revisar fatos, prazo e estrategia com responsabilidade.',
        startTextHub:
          'Os hubs ajudam a entender as rotas disponiveis. A orientacao juridica e a representacao ainda comecam pela consulta, porque fatos e prazo precisam de analise individual.',
        analogy:
          'Um medico nao inicia o tratamento antes da consulta. Uma advogada nao inicia a orientacao juridica antes da consulta.',
        points: [
          'Entender a situacao e o objetivo envolvido',
          'Revisar a rota juridica, os riscos e o prazo',
          'Definir o proximo passo juridico mais forte'
        ],
        midKicker: 'Por que a consulta importa',
        midTitle: 'Cada caso precisa de analise individual',
        midText:
          'Mesmo situacoes parecidas podem exigir estrategias diferentes. E na consulta que a rota e definida com cuidado e responsabilidade.',
        endKicker: 'Proximo passo',
        endTitle: 'Consulta antes do proximo movimento juridico',
        endText:
          'A informacao geral ajuda a explicar o servico. A consulta transforma essa informacao em orientacao para a sua situacao especifica.',
        whoTitle: 'Quem costuma usar este servico',
        whyTitle: 'Por que a consulta ajuda',
        whyText:
          'A consulta reduz erros evitaveis ao esclarecer a rota, os principais riscos e o que deve acontecer antes de protocolo ou decisao importante.',
        roadmapTitle: 'Como o trabalho juridico normalmente comeca',
        roadmapSteps: [
          'Revisar fatos, prazo e objetivo juridico',
          'Definir a rota mais forte e os riscos principais',
          'Preparar a proxima acao, protocolo ou representacao',
          'Acompanhar o caso com comunicacao clara e orientacao'
        ],
        faqTitle: 'Perguntas comuns antes da consulta',
        relatedTitle: 'Servicos relacionados',
        allServices: 'Todos os servicos juridicos',
        categoryHubSuffix: 'hub',
        formKicker: 'Pedido de consulta',
        formTitle: 'Solicitar consulta sobre {service}',
        formText:
          'A consulta e o primeiro passo antes da orientacao ou representacao juridica. Explique seu objetivo, o prazo e o resultado que voce busca.',
        formNote:
          'Se voce ainda nao souber qual rota se encaixa melhor, diga isso diretamente. A consulta pode identificar o servico correto pelos fatos.'
      },
      es: {
        navLinks: [
          { href: '/index.html', label: 'Inicio' },
          { href: '/services.html', label: 'Servicios' },
          { href: '/about.html', label: 'Sobre' },
          { href: '/contact.html', label: 'Contacto' },
          { href: '/book-consultation.html', label: 'Reservar Consulta' }
        ],
        book: 'Reservar Consulta',
        startWithConsultation: 'Comenzar con Consulta',
        requestConsultation: 'Solicitar Consulta',
        whatsapp: 'Mensaje por WhatsApp',
        openServicePage: 'Abrir pagina del servicio',
        startKicker: 'La consulta va primero',
        startTitleDetail: 'La orientacion legal en {service} comienza con consulta',
        startTitleHub: 'La consulta es el primer paso antes de definir la ruta legal',
        startTextDetail:
          'Antes de que Monique Fernandes pueda orientar o representar en {service}, la consulta es necesaria. La consulta permite revisar hechos, plazo y estrategia con responsabilidad.',
        startTextHub:
          'Los hubs ayudan a entender las rutas disponibles. La orientacion legal y la representacion siguen comenzando con consulta, porque los hechos y los plazos deben revisarse individualmente.',
        analogy:
          'Un medico no inicia el tratamiento antes de una cita. Una abogada no inicia la orientacion legal antes de la consulta.',
        points: [
          'Entender la situacion y el objetivo involucrado',
          'Revisar la ruta legal, los riesgos y el plazo',
          'Definir el siguiente paso legal mas fuerte'
        ],
        midKicker: 'Por que importa la consulta',
        midTitle: 'Cada asunto necesita revision individual',
        midText:
          'Incluso asuntos que parecen parecidos pueden exigir estrategias distintas. La consulta es donde la ruta se define con cuidado y responsabilidad.',
        endKicker: 'Siguiente paso',
        endTitle: 'Consulta antes del siguiente movimiento legal',
        endText:
          'La informacion general ayuda a explicar el servicio. La consulta convierte esa informacion en orientacion para su situacion especifica.',
        whoTitle: 'Quien suele usar este servicio',
        whyTitle: 'Por que ayuda la consulta',
        whyText:
          'La consulta reduce errores evitables al aclarar la ruta, los riesgos principales y lo que debe ocurrir antes de presentar o tomar una decision importante.',
        roadmapTitle: 'Como suele comenzar el trabajo legal',
        roadmapSteps: [
          'Revisar hechos, plazos y objetivo legal',
          'Definir la ruta mas fuerte y los riesgos principales',
          'Preparar la siguiente accion, presentacion o representacion',
          'Acompanar el asunto con comunicacion clara y orientacion'
        ],
        faqTitle: 'Preguntas comunes antes de la consulta',
        relatedTitle: 'Servicios relacionados',
        allServices: 'Todos los servicios legales',
        categoryHubSuffix: 'hub',
        formKicker: 'Solicitud de consulta',
        formTitle: 'Solicitar consulta sobre {service}',
        formText:
          'La consulta es el primer paso antes de la orientacion o representacion legal. Explique su objetivo, el plazo y el resultado que intenta alcanzar.',
        formNote:
          'Si aun no sabe que ruta encaja mejor, digalo directamente. La consulta puede identificar el servicio correcto a partir de los hechos.'
      },
      fr: {
        navLinks: [
          { href: '/index.html', label: 'Accueil' },
          { href: '/services.html', label: 'Services' },
          { href: '/about.html', label: 'A propos' },
          { href: '/contact.html', label: 'Contact' },
          { href: '/book-consultation.html', label: 'Reserver une consultation' }
        ],
        book: 'Reserver une consultation',
        startWithConsultation: 'Commencer par une consultation',
        requestConsultation: 'Demander une consultation',
        whatsapp: 'Message WhatsApp',
        openServicePage: 'Ouvrir la page de service',
        startKicker: 'La consultation vient dabord',
        startTitleDetail: 'Le conseil juridique en {service} commence par une consultation',
        startTitleHub: 'La consultation est la premiere etape avant de definir la voie juridique',
        startTextDetail:
          'Avant que Monique Fernandes puisse conseiller ou representer en {service}, la consultation est necessaire. Elle permet de revoir les faits, les delais et la strategie de maniere responsable.',
        startTextHub:
          'Les hubs aident a comprendre les voies disponibles. Le conseil juridique et la representation commencent quand meme par une consultation, car les faits et les delais doivent etre analyses individuellement.',
        analogy:
          'Un medecin ne commence pas un traitement avant un rendez-vous. Une avocate ne commence pas le conseil juridique avant la consultation.',
        points: [
          'Comprendre la situation et l objectif',
          'Revoir la voie juridique, les risques et le calendrier',
          'Definir le prochain pas juridique le plus solide'
        ],
        midKicker: 'Pourquoi la consultation compte',
        midTitle: 'Chaque dossier demande une analyse individuelle',
        midText:
          'Meme des situations apparemment proches peuvent exiger des strategies differentes. La consultation est lendroit ou la voie est definie avec prudence.',
        endKicker: 'Prochaine etape',
        endTitle: 'Consultation avant le prochain mouvement juridique',
        endText:
          'Les informations generales aident a expliquer le service. La consultation transforme ces informations en orientation pour votre situation particuliere.',
        whoTitle: 'Qui utilise generalement ce service',
        whyTitle: 'Pourquoi la consultation aide',
        whyText:
          'La consultation reduit les erreurs evitables en clarifiant la voie, les risques principaux et ce qui doit se passer avant tout depot ou engagement important.',
        roadmapTitle: 'Comment le travail juridique commence en general',
        roadmapSteps: [
          'Revoir les faits, les delais et l objectif juridique',
          'Definir la voie la plus solide et les principaux risques',
          'Preparer la prochaine action, le depot ou la representation',
          'Suivre le dossier avec une communication claire et des prochaines etapes'
        ],
        faqTitle: 'Questions frequentes avant la consultation',
        relatedTitle: 'Services lies',
        allServices: 'Tous les services juridiques',
        categoryHubSuffix: 'hub',
        formKicker: 'Demande de consultation',
        formTitle: 'Demander une consultation sur {service}',
        formText:
          'La consultation est la premiere etape avant tout conseil ou toute representation juridique. Expliquez votre objectif, le delai et le resultat recherche.',
        formNote:
          'Si vous ne savez pas encore quelle voie convient le mieux, dites-le directement. La consultation peut identifier le bon service a partir des faits.'
      }
    };

    return copy[locale] || copy.en;
  }

  function formatTemplate(template, replacements) {
    return String(template || '').replace(/\{(\w+)\}/g, (_, key) => replacements?.[key] || '');
  }

  function normalizeSeoCoreNavigation(locale) {
    const copy = consultationFlowCopy(locale);

    document.querySelectorAll('.seo-core-nav').forEach(nav => {
      nav.innerHTML = copy.navLinks
        .map(link => `<a href="${escapeHtml(localizeHref(link.href, locale))}">${escapeHtml(link.label)}</a>`)
        .join(' · ');
      nav.classList.add('seo-core-nav--minimal');
    });
  }

  function normalizeLeadGenerationButtons(locale, englishPath) {
    const copy = consultationFlowCopy(locale);
    const consultationHref = localizeHref('/book-consultation.html', locale);

    document.querySelectorAll('a.btn, button.btn, .service-card a.btn').forEach(button => {
      const text = (button.textContent || '').replace(/\s+/g, ' ').trim();
      if (!text) return;

      if (/^WhatsApp(?:\s+Now)?$/i.test(text)) {
        button.textContent = copy.whatsapp;
        return;
      }

      if (
        /^Contact Us$/i.test(text) ||
        /^Consult the Attorney\b/i.test(text) ||
        /^Schedule a consultation/i.test(text) ||
        /^Book a Consultation\b/i.test(text) ||
        /^Start your .*inquiry$/i.test(text)
      ) {
        button.textContent = copy.book;
        if (button.tagName === 'A') button.setAttribute('href', consultationHref);
        return;
      }

      if (button.closest('.service-card')) {
        button.textContent = copy.openServicePage;
      }
    });

    if (isServiceDetailPage(englishPath) || isServiceHubPage(englishPath)) {
      document
        .querySelectorAll(
          '.hero-section a[href="/contact"], .hero-section a[href="/contact.html"], .service-hub-actions a[href="/contact"], .service-hub-actions a[href="/contact.html"]'
        )
        .forEach(anchor => {
          anchor.setAttribute('href', consultationHref);
          anchor.textContent = copy.book;
        });
    }
  }

  function cleanServiceHubDocumentPrompts(locale, englishPath) {
    return;
  }

  function normalizeServiceCopyPhrases(locale, englishPath) {
    if (!isServiceDetailPage(englishPath) && !isServiceHubPage(englishPath)) return;

    const main = document.getElementById('main-content') || document.querySelector('main');
    if (!main) return;

    const nodes = main.querySelectorAll('h2, h3, h4, p, li, a, span');
    nodes.forEach(node => {
      const original = (node.textContent || '').replace(/\s+/g, ' ').trim();
      if (!original) return;

      let next = original
        .replace(/^Who this page is for$/i, 'Who this service is for')
        .replace(/^Use this page when you need$/i, 'Use this service when you need')
        .replace(/^Use this page if you need help with$/i, 'Use this service if you need help with')
        .replace(/^What this page covers$/i, 'What this service covers')
        .replace(/^Typical situations for this page$/i, 'Typical situations for this service')
        .replace(/^Why this page matters$/i, 'Why this legal planning matters')
        .replace(/^Can this page be used for cross-border family cases\?$/i, 'Can this service help with cross-border family cases?')
        .replace(/instead of this page\./gi, 'instead of that route.')
        .replace(/^Review document requirements$/i, 'Start with consultation')
        .replace(/^See document requirements$/i, 'Start with consultation')
        .replace(/^Open document requirements$/i, 'Book a Consultation')
        .replace(
          /See the broader document guide page if you need a faster sense of which records are usually material before filing\./gi,
          'Consultation helps clarify the route, the main risks, and the appropriate next legal step before filing.'
        )
        .replace(
          /If you are still organizing records, use the broader document guide before sending the intake form\./gi,
          'If the route is still unclear, mention that directly in the message so the consultation can identify an appropriate next legal step.'
        )
        .replace(/Ignoring legalization and translation standards required outside Brazil\./gi, 'Ignoring important cross-border formalities and timing standards required by another jurisdiction.')
        .replace(/Missing post-arrival deadlines for registration or renewal\./gi, 'Missing important deadlines connected to the legal route.')
        .replace(/Document checklist with legalization and sequencing priorities\./gi, 'Case-planning roadmap with sequencing priorities.')
        .replace(/Execution roadmap for pre-travel and post-arrival compliance\./gi, 'Execution roadmap for the legal route and its timing.')
        .replace(
          /Country choice, objective, legal route, civil records, background checks, translations, apostilles, timing, and post-arrival expectations\./gi,
          'Country choice, objective, legal route, timing, practical requirements, and the next legal stages connected to the move.'
        )
        .replace(
          /The timing of filing, travel, family movement, and post-arrival obligations should be viewed as one strategy, not isolated steps\./gi,
          'The timing of filing, travel, family movement, and the main legal stages should be viewed as one strategy, not isolated steps.'
        )
        .replace(
          /Compilation of required documents according to official specifications and authentication requirements\./gi,
          'Organization of the supporting records and information needed for the legal route and official review.'
        )
        .replace(/^Prepare required documents and forms \(online where available\)\.$/i, 'Prepare the supporting records and forms needed for the legal route involved.')
        .replace(/Preparing required documents/gi, 'Preparing the supporting records')
        .replace(/Submitting required documents/gi, 'Submitting the supporting records')
        .replace(
          /Assisting in compiling and organizing required documents, handling apostilles and translations, and preparing evidence of persecution for submission\./gi,
          'Assisting with the legal presentation of the case, organizing the supporting records, and preparing the evidence needed for submission.'
        )
        .replace(
          /Applications are submitted to the immigration authorities with required documents by law, including proof of prior family reunification, residence period, etc\./gi,
          'Applications are submitted to the immigration authorities with the supporting information required by law, including proof of prior family reunification and residence period.'
        )
        .replace(
          /^Incomplete documentation or failure to provide the required documents\.$/i,
          'Incomplete information or failure to provide the supporting records relevant to the case.'
        )
        .replace(
          /Dr\. Monique Fernandes compiles and organizes all required documents, handles apostilles and sworn translations(?: if needed)?, and prepares /gi,
          'Monique Fernandes reviews and organizes the supporting records relevant to the case and prepares '
        )
        .replace(
          /The process involves filling out the online visa application form, gathering required documents such as papers from the religious institution, and submitting them at a Brazilian consulate\. The consulate may request additional documents or an interview\./gi,
          'The process involves the visa application, the supporting information related to the religious route, and consular review. The consulate may request additional information or an interview.'
        )
        .replace(
          /The process involves filling out the visa application form online, gathering required documents such as passport, proof of income \(retirement or pension statements\), health insurance valid in Brazil, police clearance certificate, and submitting them at a Brazilian consulate\./gi,
          'The process involves the visa application, the supporting information related to the retiree route, and consular review.'
        )
        .replace(/\brequired documents\b/gi, 'supporting records and information')
        .replace(/\bdocument requirements\b/gi, 'pre-consultation guidance');

      if (next !== original) {
        node.textContent = next;
      }
    });
  }

  function reframeServiceHubForms(locale, englishPath) {
    if (!isServiceHubPage(englishPath)) return;

    const copy = consultationFlowCopy(locale);
    const serviceHeading = document.querySelector('h1')?.textContent?.trim() || 'Legal service';
    const formattedTitle = formatTemplate(copy.formTitle, { service: serviceHeading });

    document.querySelectorAll('.service-hub-form-shell form').forEach(form => {
      form.setAttribute('data-form-title', formattedTitle);
      const subject = form.querySelector('input[name="_subject"]');
      if (subject) subject.value = `${formattedTitle}: New inquiry`;

      const submit = form.querySelector('button[type="submit"], input[type="submit"]');
      if (submit) submit.textContent = copy.requestConsultation;
    });

    const kicker = document.querySelector('#service-inquiry-form .service-hub-section-head .section-kicker');
    const heading = document.querySelector('#service-inquiry-form .service-hub-section-head h2');
    const text = document.querySelector('#service-inquiry-form .service-hub-section-head p');
    const note = document.querySelector('.service-hub-form-note p');

    if (kicker) kicker.textContent = copy.formKicker;
    if (heading) heading.textContent = formattedTitle;
    if (text) text.textContent = copy.formText;
    if (note) note.textContent = copy.formNote;
  }

  function buildConsultationIntroMarkup(copy, serviceHeading, isHub, locale) {
    const consultationHref = localizeHref('/book-consultation.html', locale);
    const whatsappHref = 'https://wa.me/554399614034';
    const title = isHub
      ? copy.startTitleHub
      : formatTemplate(copy.startTitleDetail, {
          service: serviceHeading
        });
    const text = isHub
      ? copy.startTextHub
      : formatTemplate(copy.startTextDetail, {
          service: serviceHeading
        });

    return `
      <div class="container-xxl">
        <div class="enhancement-shell consultation-flow-band__shell">
          <div class="consultation-flow-grid">
            <div>
              <p class="section-kicker mb-2">${escapeHtml(copy.startKicker)}</p>
              <h2 class="h3 text-gold mb-3">${escapeHtml(title)}</h2>
              <p class="mb-3">${escapeHtml(text)}</p>
              <p class="mb-0 consultation-flow-band__analogy">${escapeHtml(copy.analogy)}</p>
            </div>
            <div class="consultation-flow-points">
              ${copy.points
                .map(
                  point => `
                    <article class="consultation-flow-point">
                      <i aria-hidden="true" class="fas fa-check-circle"></i>
                      <p class="mb-0">${escapeHtml(point)}</p>
                    </article>
                  `
                )
                .join('')}
            </div>
          </div>
          <div class="d-flex flex-wrap gap-3 mt-4">
            <a class="btn btn-gold rounded-pill px-4" href="${escapeHtml(consultationHref)}">${escapeHtml(copy.book)}</a>
            <a class="btn btn-success rounded-pill px-4" href="${escapeHtml(whatsappHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(copy.whatsapp)}</a>
          </div>
        </div>
      </div>
    `;
  }

  function insertConsultationFlowBands(locale, englishPath) {
    const detailPage = isServiceDetailPage(englishPath);
    const hubPage = isServiceHubPage(englishPath);
    if (!detailPage && !hubPage) return;

    const main = document.getElementById('main-content');
    if (!main) return;

    const copy = consultationFlowCopy(locale);
    const serviceHeading =
      document.querySelector('h1')?.textContent?.trim() ||
      document.querySelector('.service-hub-title')?.textContent?.trim() ||
      formatServiceTitleFromPath(englishPath);
    const hero = main.querySelector(hubPage ? '.service-hub-hero' : '.hero-section');

    if (hero && !document.getElementById('consultation-entry-intro')) {
      const startBand = document.createElement('section');
      startBand.id = 'consultation-entry-intro';
      startBand.className = 'consultation-flow-band consultation-flow-band--start py-5';
      startBand.innerHTML = buildConsultationIntroMarkup(copy, serviceHeading, hubPage, locale);
      hero.insertAdjacentElement('afterend', startBand);
    }

    if (!document.getElementById('consultation-entry-mid')) {
      const sections = Array.from(main.querySelectorAll(':scope > section')).filter(section => {
        if (section.id === 'consultation-entry-intro' || section.id === 'consultation-entry-mid') return false;
        return !section.matches('[data-official-resources]');
      });
      const candidate =
        sections.find(section => /process|pathway|solution|how/i.test(section.querySelector('h2, h3')?.textContent || '')) ||
        sections[Math.min(4, Math.max(sections.length - 2, 0))];

      if (candidate) {
        const midBand = document.createElement('section');
        midBand.id = 'consultation-entry-mid';
        midBand.className = 'consultation-flow-band consultation-flow-band--mid py-5';
        midBand.innerHTML = `
          <div class="container-xxl">
            <div class="consultation-flow-inline">
              <div>
                <p class="section-kicker mb-2">${escapeHtml(copy.midKicker)}</p>
                <h2 class="h4 text-gold mb-2">${escapeHtml(copy.midTitle)}</h2>
                <p class="mb-0">${escapeHtml(copy.midText)}</p>
              </div>
              <a class="btn btn-gold rounded-pill px-4" href="${escapeHtml(localizeHref('/book-consultation.html', locale))}">${escapeHtml(copy.book)}</a>
            </div>
          </div>
        `;
        candidate.insertAdjacentElement('afterend', midBand);
      }
    }
  }

  async function initializeServiceEnhancementSection(locale, englishPath) {
    if (!isServiceDetailPage(englishPath)) return;
    if (document.getElementById('service-enhancement')) return;

    let mapData = null;

    try {
      const response = await fetch('/data/related-services.json', { cache: 'no-cache' });
      if (response.ok) mapData = await response.json();
    } catch {
      mapData = null;
    }

    const catalog = await loadServiceCatalog();
    const flattenedCatalog = flattenServiceCatalog(catalog);
    const serviceEntry = resolveServiceEntry(englishPath, flattenedCatalog);
    const serviceHeading = document.querySelector('h1')?.textContent?.trim() || serviceEntry?.name || formatServiceTitleFromPath(englishPath);
    const serviceSummary =
      serviceEntry?.summary || `General information on ${serviceHeading.toLowerCase()} and how consultation helps define the right legal route.`;
    const categoryId = serviceEntry?.categoryId || inferCategoryFromPath(englishPath);
    const categoryName = serviceEntry?.categoryName || 'Legal Services';
    const categoryHubPath = serviceEntry?.categoryHub || '/services.html';
    let playbook = CATEGORY_PLAYBOOK[categoryId] || CATEGORY_PLAYBOOK.default;
    const isDigitalNomadVisa =
      englishPath === '/services/immigration-to-brazil/visas/digital-nomad.html' ||
      englishPath === '/services/immigration-to-brazil/residencies/digital-nomad.html';

    if (isDigitalNomadVisa) {
      playbook = {
        ...playbook,
        audience:
          'Remote workers, freelancers, founders, and digital professionals earning outside Brazil who need lawful entry and stay planning under the Digital Nomad route.',
        outcomes:
          'Correct route qualification for remote work in Brazil, clearer strategy, and lower avoidable risk through case-specific planning.'
      };
    }
    const related = resolveRelatedServices(englishPath, mapData).slice(0, 6);
    const faqPairs = serviceFaqPairs(serviceHeading, categoryName, locale);
    const flowCopy = consultationFlowCopy(locale);
    const trustCopy = serviceAuthorityCopy(locale);

    const section = document.createElement('section');
    section.id = 'service-enhancement';
    section.className = 'service-enhancement py-5';

    const relatedCards = related.length
      ? related
          .map(path => {
            const href = locale === 'en' ? path : `/${locale}${path}`;
            return `
              <div class="col-12 col-md-6 col-lg-4">
                <a href="${href}" class="service-related-card d-block h-100">
                  <h3 class="h6 mb-0">${relatedLabel(path)}</h3>
                </a>
              </div>
            `;
          })
          .join('')
      : `
          <div class="col-12">
            <p class="mb-0">${escapeHtml(flowCopy.relatedTitle)} will appear here shortly.</p>
          </div>
        `;

    const processMarkup = flowCopy.roadmapSteps
      .map(
        (step, index) => `
          <div class="service-enhancement-step mb-3">
            <h4>${index + 1}. ${escapeHtml(step)}</h4>
            <p class="small mb-0">${escapeHtml(step)}</p>
          </div>
        `
      )
      .join('');

    const faqMarkup = faqPairs
      .map(
        (item, index) => `
          <div class="accordion-item border border-gold rounded-3 overflow-hidden mb-2">
            <h3 class="accordion-header" id="serviceFaqHeading${index}">
              <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#serviceFaqCollapse${index}" aria-expanded="false" aria-controls="serviceFaqCollapse${index}">
                ${escapeHtml(item.q)}
              </button>
            </h3>
            <div id="serviceFaqCollapse${index}" class="accordion-collapse collapse" data-bs-parent="#serviceEnhancementFaq" aria-labelledby="serviceFaqHeading${index}">
              <div class="accordion-body">${escapeHtml(item.a)}</div>
            </div>
          </div>
        `
      )
      .join('');

    const consultationHref = localizeHref('/book-consultation.html', locale);
    const contactHref = localizeHref('/contact.html', locale);
    const servicesHref = localizeHref('/services.html', locale);
    const categoryHubHref = localizeHref(categoryHubPath, locale);
    const contactLabel = getText(locale, 'nav.contact') || 'Contact';

    section.innerHTML = `
      <div class="container-xxl">
        <div class="enhancement-shell">
          <p class="service-enhancement-kicker mb-1">${escapeHtml(categoryName)}</p>
          <h2 class="display-6 mb-3">${escapeHtml(flowCopy.endTitle)}</h2>
          <p class="lead mb-4">${escapeHtml(flowCopy.endText)}</p>

          <div class="row g-4 mb-4">
            <div class="col-12 col-md-6 col-lg-3">
              <article class="enhancement-card h-100">
                <h3 class="h6">${escapeHtml(flowCopy.whoTitle)}</h3>
                <p class="small mb-0">${escapeHtml(playbook.audience)}</p>
              </article>
            </div>
            <div class="col-12 col-md-6 col-lg-3">
              <article class="enhancement-card h-100">
                <h3 class="h6">${escapeHtml(flowCopy.whyTitle)}</h3>
                <p class="small mb-0">${escapeHtml(flowCopy.whyText)}</p>
              </article>
            </div>
            <div class="col-12 col-md-6 col-lg-3">
              <article class="enhancement-card h-100">
                <h3 class="h6">${escapeHtml(trustCopy.expectationsTitle)}</h3>
                <p class="small mb-0">${escapeHtml(trustCopy.expectationsItems[0] || serviceSummary)}</p>
              </article>
            </div>
            <div class="col-12 col-md-6 col-lg-3">
              <article class="enhancement-card h-100">
                <h3 class="h6">${escapeHtml(flowCopy.startKicker)}</h3>
                <p class="small mb-0">${escapeHtml(flowCopy.analogy)}</p>
              </article>
            </div>
          </div>

          <div class="row g-4 mb-4">
            <div class="col-12 col-lg-6">
              <article class="authority-card h-100">
                <p class="authority-card__eyebrow mb-2">${escapeHtml(trustCopy.attorneyEyebrow)}</p>
                <h3 class="h4 text-gold mb-3">${escapeHtml(trustCopy.attorneyTitle)}</h3>
                <ul class="authority-list mb-0">
                  ${trustCopy.attorneyItems.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
                </ul>
              </article>
            </div>
            <div class="col-12 col-lg-6">
              <article class="authority-card h-100">
                <p class="authority-card__eyebrow mb-2">${escapeHtml(trustCopy.expectationsEyebrow)}</p>
                <h3 class="h4 text-gold mb-3">${escapeHtml(trustCopy.expectationsTitle)}</h3>
                <ul class="authority-list mb-0">
                  ${trustCopy.expectationsItems.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
                </ul>
              </article>
            </div>
            <div class="col-12">
              <article class="authority-card authority-card--soft service-authority-note">
                <p class="mb-0">${escapeHtml(trustCopy.note)}</p>
              </article>
            </div>
          </div>

          <div class="row g-4 mb-4">
            <div class="col-12 col-lg-7">
              <div class="service-enhancement-playbook h-100">
                <h3 class="h5 mb-3">${escapeHtml(flowCopy.roadmapTitle)}</h3>
                ${processMarkup}
              </div>
            </div>
            <div class="col-12 col-lg-5">
              <div class="service-enhancement-playbook h-100">
                <h3 class="h5 mb-3">${escapeHtml(flowCopy.endKicker)}</h3>
                <p class="small mb-3">${escapeHtml(serviceSummary)}</p>
                <p class="small mb-0">${escapeHtml(trustCopy.note)}</p>
              </div>
            </div>
          </div>

          <h3 class="h5 mb-3">${escapeHtml(flowCopy.faqTitle)}</h3>
          <div class="accordion mb-4" id="serviceEnhancementFaq">
            ${faqMarkup}
          </div>

          <h3 class="h5 mb-3">${escapeHtml(flowCopy.relatedTitle)}</h3>
          <div class="row g-3 mb-4">
            ${relatedCards}
          </div>

          <h3 class="h5 mb-3">${escapeHtml(flowCopy.startWithConsultation)}</h3>
          <div class="d-flex flex-wrap gap-2 mb-4">
            <a href="${categoryHubHref}" class="service-resource-chip">${escapeHtml(categoryName)} ${escapeHtml(flowCopy.categoryHubSuffix)}</a>
            <a href="${servicesHref}" class="service-resource-chip">${escapeHtml(flowCopy.allServices)}</a>
          </div>

          <div class="d-flex flex-wrap gap-3">
            <a href="${consultationHref}" class="btn btn-gold rounded-pill px-4">${escapeHtml(flowCopy.book)}</a>
            <a href="https://wa.me/554399614034" class="btn btn-success rounded-pill px-4" target="_blank" rel="noopener noreferrer">${escapeHtml(flowCopy.whatsapp)}</a>
            <a href="${contactHref}" class="btn btn-outline-gold rounded-pill px-4">${escapeHtml(contactLabel)}</a>
          </div>
        </div>
      </div>
    `;

    const footerContainer = document.getElementById('footer-container');
    if (footerContainer) {
      footerContainer.insertAdjacentElement('beforebegin', section);
    } else {
      document.body.appendChild(section);
    }
  }

