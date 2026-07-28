/* =======================================================
   main.js - Shared site behaviors
   - Top utility bar (accessibility + language)
   - Shared header/footer loading
   - Accessibility persistence
   - Breadcrumbs
   - Service page enhancement sections
   ======================================================= */
(() => {
  'use strict';

  const SITE_ORIGIN = 'https://monique-fernandes.com';
  const SUPPORTED_LOCALES = ['en', 'pt', 'es', 'fr'];
  const A11Y_STORAGE_KEY = 'monique_a11y_settings_v1';
  const LOCALE_STORAGE_KEY = 'monique_locale_preference_v1';
  const NEWSLETTER_FORM_ENDPOINT = 'https://formspree.io/f/myknwjlq';
  const NEWSLETTER_DOWNLOAD_PATH = '/assets/downloads/marketing/monique-fernandes-newsletter.pdf';
  const NEWSLETTER_DOWNLOAD_FILENAME = 'monique-fernandes-newsletter.pdf';
  const EBOOK_GUIDE_DOWNLOAD_PATH = '/assets/downloads/marketing/brazil-immigration-guide-immigration-attorney-brazil.pdf';
  const EBOOK_GUIDE_DOWNLOAD_FILENAME = 'brazil-immigration-guide-immigration-attorney-brazil.pdf';
  const RESIDENCY_GUIDE_DOWNLOAD_PATH = '/assets/downloads/marketing/taking-care-of-your-brazilian-residency-permit.pdf';
  const RESIDENCY_GUIDE_DOWNLOAD_FILENAME = 'taking-care-of-your-brazilian-residency-permit.pdf';
  const WHATSAPP_CONSULT_URL = 'https://wa.me/554399614034?text=Hello%20Dr.%20Monique,%20I%20downloaded%20your%20newsletter%20and%20would%20like%20to%20book%20a%20consultation.';
  const BLOG_LANDING_PATH = '/insights.html';
  const BLOG_LOCALE_STUB_PATH = '/blog.html';
  const LEGAL_NEWS_LANDING_PATH = '/legal-news-updates.html';
  const LEGAL_INSIGHTS_STUB_PATH = '/legal-insights.html';
  const LOCAL_PREVIEW_HOSTNAMES = new Set(['localhost', '127.0.0.1', '0.0.0.0', '::1', '[::1]']);
  const COUNTRY_LANGUAGE_BADGE_OVERRIDES = {
    iw: 'HE',
    'zh-cn': 'ZH'
  };

  const DEFAULT_A11Y_SETTINGS = {
    theme: 'dark',
    fontScale: 100,
    dyslexia: false,
    autism: false,
    blind: false,
    highContrast: false,
    grayscale: false,
    colorProfile: 'none'
  };

  const I18N = {
    en: {
      'brand.tagline': 'Brazilian Attorney for International Clients',

      'nav.home': 'Home',
      'nav.about': 'About',
      'nav.services': 'Services',
      'nav.services_overview': 'Practice',
      'nav.services_all': 'All',
      'nav.services_civil': 'Civil',
      'nav.services_family': 'Family',
      'nav.services_human_rights': 'Rights',
      'nav.services_brazil': 'Immigrate to Brazil',
      'nav.services_visas': 'Visas',
      'nav.services_residency': 'Residency',
      'nav.services_citizenship': 'Citizenship',
      'nav.services_other': 'Other',
      'nav.resources': 'Resources',
      'nav.resources_hub': 'Hub',
      'nav.knowledge': 'Knowledge',
      'nav.glossary': 'Glossary',
      'nav.faq': 'FAQ',
      'nav.journey': 'Journey',
      'nav.practice': 'Practice',
      'nav.docs': 'Docs',
      'nav.blog': 'Blog',
      'nav.fyi': 'FYI',
      'nav.insights': 'Insights',
      'nav.news': 'News',
      'nav.ebook': 'Ebook',
      'nav.search': 'Search',
      'nav.consultation': 'Book a Consultation',
      'nav.payment': 'Pay',
      'nav.feedback': 'Feedback',
      'nav.contact': 'Contact',
      'nav.book_cta': 'Book a Consultation',

      'footer.tagline': 'Immigration, Civil, Family and Human Rights Law',
      'footer.description':
        'Trusted Brazilian attorney for immigration, civil, family, and human rights legal representation in Brazil-focused matters, with clear strategy and bilingual support.',
      'footer.main': 'Main',
      'footer.core': 'Core',
      'footer.law': 'Law',
      'footer.learn': 'Learn',
      'footer.client': 'Client',
      'footer.contact_social': 'Contact',
      'footer.privacy': 'Privacy',
      'footer.consultation': 'Consultation',
      'footer.newsletter': 'Newsletter',
      'footer.sitemap': 'Sitemap',
      'footer.robots': 'Robots',
      'footer.copyright': '© 2018 - <span id="footer-year"></span> Monique Fernandes. All rights reserved.',

      'utility.accessibility': 'Accessibility',

      'lang.en': 'EN',
      'lang.pt': 'PT',
      'lang.es': 'ES',
      'lang.fr': 'FR',

      'a11y.dyslexia': 'Dyslexia-friendly reading',
      'a11y.autism': 'Autism-friendly low stimulus',
      'a11y.blind': 'Blind/screen reader focus',
      'a11y.contrast': 'High contrast',
      'a11y.grayscale': 'Grayscale mode',
      'a11y.color_profile': 'Color-blind profile',
      'a11y.default': 'Default',
      'a11y.protanopia': 'Protanopia-friendly',
      'a11y.deuteranopia': 'Deuteranopia-friendly',
      'a11y.tritanopia': 'Tritanopia-friendly',
      'a11y.text_size': 'Text size',
      'a11y.theme': 'Theme mode',
      'a11y.theme_dark': 'Dark',
      'a11y.theme_light': 'Light',
      'a11y.reset': 'Reset accessibility settings'
    },

    pt: {
      'brand.tagline': 'Advogada Brasileira para Clientes Internacionais',

      'nav.home': 'Inicio',
      'nav.about': 'Sobre',
      'nav.services': 'Servicos',
      'nav.services_overview': 'Pratica',
      'nav.services_all': 'Todos',
      'nav.services_civil': 'Civil',
      'nav.services_family': 'Familia',
      'nav.services_human_rights': 'Direitos',
      'nav.services_brazil': 'Imigrar para o Brasil',
      'nav.services_visas': 'Vistos',
      'nav.services_residency': 'Residencia',
      'nav.services_citizenship': 'Cidadania',
      'nav.services_other': 'Outros',
      'nav.resources': 'Recursos',
      'nav.resources_hub': 'Hub',
      'nav.knowledge': 'Conhecimento',
      'nav.glossary': 'Glossario',
      'nav.faq': 'FAQ',
      'nav.journey': 'Jornada',
      'nav.practice': 'Pratica',
      'nav.docs': 'Docs',
      'nav.blog': 'Blog',
      'nav.fyi': 'FYI',
      'nav.insights': 'Insights',
      'nav.news': 'Noticias',
      'nav.ebook': 'Ebook',
      'nav.search': 'Busca',
      'nav.consultation': 'Agendar Consulta',
      'nav.payment': 'Pagar',
      'nav.feedback': 'Feedback',
      'nav.contact': 'Contato',
      'nav.book_cta': 'Agendar Consulta',

      'footer.tagline': 'Imigracao, Direito Civil, Familia e Direitos Humanos',
      'footer.description':
        'Representacao juridica confiavel com foco em imigracao, direito civil, familia e direitos humanos em demandas conectadas ao Brasil, com estrategia clara e suporte bilingue.',
      'footer.main': 'Menu',
      'footer.core': 'Base',
      'footer.law': 'Areas',
      'footer.learn': 'Recursos',
      'footer.client': 'Cliente',
      'footer.contact_social': 'Contato',
      'footer.privacy': 'Privacidade',
      'footer.consultation': 'Consulta',
      'footer.newsletter': 'Newsletter',
      'footer.sitemap': 'Mapa do Site',
      'footer.robots': 'Robots',
      'footer.copyright': '© 2018 - <span id="footer-year"></span> Monique Fernandes. Todos os direitos reservados.',

      'utility.accessibility': 'Acessibilidade',

      'lang.en': 'EN',
      'lang.pt': 'PT',
      'lang.es': 'ES',
      'lang.fr': 'FR',

      'a11y.dyslexia': 'Leitura amigavel para dislexia',
      'a11y.autism': 'Modo com baixo estimulo',
      'a11y.blind': 'Foco para leitores de tela',
      'a11y.contrast': 'Alto contraste',
      'a11y.grayscale': 'Modo escala de cinza',
      'a11y.color_profile': 'Perfil para daltonismo',
      'a11y.default': 'Padrao',
      'a11y.protanopia': 'Amigavel para protanopia',
      'a11y.deuteranopia': 'Amigavel para deuteranopia',
      'a11y.tritanopia': 'Amigavel para tritanopia',
      'a11y.text_size': 'Tamanho do texto',
      'a11y.theme': 'Modo de tema',
      'a11y.theme_dark': 'Escuro',
      'a11y.theme_light': 'Claro',
      'a11y.reset': 'Redefinir acessibilidade'
    },

    es: {
      'brand.tagline': 'Abogada Brasileña para Clientes Internacionales',

      'nav.home': 'Inicio',
      'nav.about': 'Sobre',
      'nav.services': 'Servicios',
      'nav.services_overview': 'Practica',
      'nav.services_all': 'Todos',
      'nav.services_civil': 'Civil',
      'nav.services_family': 'Familia',
      'nav.services_human_rights': 'Derechos',
      'nav.services_brazil': 'Inmigrar a Brasil',
      'nav.services_visas': 'Visas',
      'nav.services_residency': 'Residencia',
      'nav.services_citizenship': 'Ciudadania',
      'nav.services_other': 'Otros',
      'nav.resources': 'Recursos',
      'nav.resources_hub': 'Hub',
      'nav.knowledge': 'Conocimiento',
      'nav.glossary': 'Glosario',
      'nav.faq': 'FAQ',
      'nav.journey': 'Ruta',
      'nav.practice': 'Practica',
      'nav.docs': 'Docs',
      'nav.blog': 'Blog',
      'nav.fyi': 'FYI',
      'nav.insights': 'Analisis',
      'nav.news': 'Noticias',
      'nav.ebook': 'Ebook',
      'nav.search': 'Buscar',
      'nav.consultation': 'Reservar Consulta',
      'nav.payment': 'Pagar',
      'nav.feedback': 'Feedback',
      'nav.contact': 'Contacto',
      'nav.book_cta': 'Reservar Consulta',

      'footer.tagline': 'Inmigracion, Derecho Civil, Familia y Derechos Humanos',
      'footer.description':
        'Representacion legal confiable con enfoque en inmigracion, derecho civil, familia y derechos humanos en asuntos conectados a Brasil, con estrategia clara y apoyo bilingue.',
      'footer.main': 'Menu',
      'footer.core': 'Base',
      'footer.law': 'Areas',
      'footer.learn': 'Recursos',
      'footer.client': 'Cliente',
      'footer.contact_social': 'Contacto',
      'footer.privacy': 'Privacidad',
      'footer.consultation': 'Consulta',
      'footer.newsletter': 'Boletin',
      'footer.sitemap': 'Mapa del Sitio',
      'footer.robots': 'Robots',
      'footer.copyright': '© 2018 - <span id="footer-year"></span> Monique Fernandes. Todos los derechos reservados.',

      'utility.accessibility': 'Accesibilidad',

      'lang.en': 'EN',
      'lang.pt': 'PT',
      'lang.es': 'ES',
      'lang.fr': 'FR',

      'a11y.dyslexia': 'Lectura amigable para dislexia',
      'a11y.autism': 'Modo de bajo estimulo',
      'a11y.blind': 'Enfoque para lector de pantalla',
      'a11y.contrast': 'Alto contraste',
      'a11y.grayscale': 'Modo en escala de grises',
      'a11y.color_profile': 'Perfil para daltonismo',
      'a11y.default': 'Predeterminado',
      'a11y.protanopia': 'Compatible con protanopia',
      'a11y.deuteranopia': 'Compatible con deuteranopia',
      'a11y.tritanopia': 'Compatible con tritanopia',
      'a11y.text_size': 'Tamano del texto',
      'a11y.theme': 'Modo de tema',
      'a11y.theme_dark': 'Oscuro',
      'a11y.theme_light': 'Claro',
      'a11y.reset': 'Restablecer accesibilidad'
    },

    fr: {
      'brand.tagline': 'Avocate brésilienne pour les clients internationaux',

      'nav.home': 'Accueil',
      'nav.about': 'Apropos',
      'nav.services': 'Services',
      'nav.services_overview': 'Pratique',
      'nav.services_all': 'Tous',
      'nav.services_civil': 'Civil',
      'nav.services_family': 'Famille',
      'nav.services_human_rights': 'Droits',
      'nav.services_brazil': 'Immigrer au Bresil',
      'nav.services_visas': 'Visas',
      'nav.services_residency': 'Residence',
      'nav.services_citizenship': 'Citoyennete',
      'nav.services_other': 'Autres',
      'nav.resources': 'Ressources',
      'nav.resources_hub': 'Hub',
      'nav.knowledge': 'Savoir',
      'nav.glossary': 'Glossaire',
      'nav.faq': 'FAQ',
      'nav.journey': 'Parcours',
      'nav.practice': 'Pratique',
      'nav.docs': 'Docs',
      'nav.blog': 'Blog',
      'nav.fyi': 'FYI',
      'nav.insights': 'Analyses',
      'nav.news': 'Actualites',
      'nav.ebook': 'Ebook',
      'nav.search': 'Recherche',
      'nav.consultation': 'Reserver Consultation',
      'nav.payment': 'Paiement',
      'nav.feedback': 'Feedback',
      'nav.contact': 'Contact',
      'nav.book_cta': 'Reserver Consultation',

      'footer.tagline': 'Immigration, Droit Civil, Famille et Droits Humains',
      'footer.description':
        'Representation juridique fiable axee sur immigration, droit civil, famille et droits humains pour les dossiers lies au Bresil, avec une strategie claire et un support bilingue.',
      'footer.main': 'Menu',
      'footer.core': 'Base',
      'footer.law': 'Domaines',
      'footer.learn': 'Ressources',
      'footer.client': 'Client',
      'footer.contact_social': 'Contact',
      'footer.privacy': 'Confidentialite',
      'footer.consultation': 'Consultation',
      'footer.newsletter': 'Newsletter',
      'footer.sitemap': 'Plan du Site',
      'footer.robots': 'Robots',
      'footer.copyright': '© 2018 - <span id="footer-year"></span> Monique Fernandes. Tous droits reserves.',

      'utility.accessibility': 'Accessibilite',

      'lang.en': 'EN',
      'lang.pt': 'PT',
      'lang.es': 'ES',
      'lang.fr': 'FR',

      'a11y.dyslexia': 'Lecture adaptee a la dyslexie',
      'a11y.autism': 'Mode faible stimulation',
      'a11y.blind': 'Mode lecteur d ecran',
      'a11y.contrast': 'Contraste eleve',
      'a11y.grayscale': 'Mode niveaux de gris',
      'a11y.color_profile': 'Profil daltonisme',
      'a11y.default': 'Defaut',
      'a11y.protanopia': 'Compatible protanopie',
      'a11y.deuteranopia': 'Compatible deuteranopie',
      'a11y.tritanopia': 'Compatible tritanopie',
      'a11y.text_size': 'Taille du texte',
      'a11y.theme': 'Mode de theme',
      'a11y.theme_dark': 'Sombre',
      'a11y.theme_light': 'Clair',
      'a11y.reset': 'Reinitialiser l accessibilite'
    }
  };

  let a11ySettings = loadA11ySettings();
  let serviceCatalogPromise = null;
  let serviceMediaPromise = null;
  let ninaChatbotPromise = null;

  const CATEGORY_PLAYBOOK = {
    'civil-law': {
      audience: 'Individuals, families, and businesses that need enforceable documentation, civil protection, and compliant legal acts in Brazil.',
      outcomes: 'Lower procedural risk, cleaner evidence, stronger documentation, and clearer legal positioning before negotiation or litigation.',
      documents: [
        'Government-issued ID and CPF or equivalent registry details',
        'Existing contracts, records, notices, or official certificates',
        'Proof of timeline, payments, communications, and losses',
        'Apostille/legalization or translation where cross-border use is needed'
      ],
      process: [
        'Case triage and legal objective definition',
        'Document audit, correction plan, and evidence matrix',
        'Drafting, negotiation, filing, or defensive strategy execution',
        'Authority, registry, or counterparty follow-up and closure steps'
      ]
    },
    'family-law': {
      audience: 'Parents, spouses, children, and guardians handling civil status, protection, custody, support, and family recognition matters.',
      outcomes: 'Structured family rights strategy, validated records, child-centered planning, and stronger cross-border enforceability.',
      documents: [
        'Identity and civil status records (birth, marriage, divorce, guardianship)',
        'Evidence of relationship, support, residence, or parental responsibilities',
        'Court or authority decisions already issued in Brazil or another jurisdiction',
        'Translated and legalized foreign records when applicable'
      ],
      process: [
        'Legal status mapping and urgent-protection screening',
        'Document and evidence alignment to the correct legal route',
        'Filing, negotiation, mediation, or representation actions',
        'Post-decision implementation and compliance guidance'
      ]
    },
    'human-rights': {
      audience: 'People and communities seeking legal protection against abuse, discrimination, exploitation, or status insecurity.',
      outcomes: 'Rights-focused legal strategy, protective measures, and documented pathways for administrative or judicial protection.',
      documents: [
        'Identity and migration status records when available',
        'Incident reports, medical/psychological records, and witness evidence',
        'Authority communications, denials, or procedural notices',
        'Country-condition or risk evidence for protection-based cases'
      ],
      process: [
        'Risk assessment and immediate protection planning',
        'Evidence preservation and rights framing',
        'Petitions, protective requests, or strategic filings',
        'Monitoring, appeals, and long-term legal safeguarding'
      ]
    },
    'brazilian-visas': {
      audience:
        'Foreign nationals planning lawful entry to Brazil for work, family, study, investment, humanitarian, or other legal purposes, with route-specific eligibility checks before filing.',
      outcomes:
        'Better category fit, cleaner documentation flow, stronger pre-filing validation, and lower refusal risk before consular or authority review.',
      documents: [
        'Passport validity and travel-history details',
        'Purpose-specific records (employment, enrollment, investment, family ties)',
        'Criminal background and civil certificates where required',
        'Consultation-based checklist to verify translation, apostille, and consular requirements case by case'
      ],
      process: [
        'Eligibility screening and correct visa-route selection',
        'Document readiness and legalization plan',
        'Application drafting, review, and submission strategy',
        'Pre-arrival compliance and post-entry transition planning'
      ]
    },
    'brazilian-residencies': {
      audience: 'Foreign nationals converting legal grounds into temporary or long-term residence in Brazil.',
      outcomes: 'Residence strategy aligned with legal basis, timeline, and documentary evidence to reduce status risk.',
      documents: [
        'Current immigration status and entry documentation',
        'Ground-specific proof (family, work, study, investment, humanitarian, etc.)',
        'Updated civil records and background documents',
        'Registry and authority forms prepared for local filing'
      ],
      process: [
        'Residency legal-basis confirmation and timing plan',
        'Evidence curation and file-quality control',
        'Application execution with authority follow-up',
        'Renewal, conversion, and long-term compliance strategy'
      ]
    },
    naturalisation: {
      audience: 'Residents and eligible applicants pursuing Brazilian nationality pathways or renunciation procedures.',
      outcomes: 'Eligibility certainty, complete filing package, and procedural continuity through decision and post-decision steps.',
      documents: [
        'Residence history, status continuity, and legal-presence evidence',
        'Civil status records and identity continuity documents',
        'Language, integration, and legal-compliance evidence where required',
        'Prior nationality and consular records for special pathways'
      ],
      process: [
        'Naturalisation route qualification and strategic readiness review',
        'File assembly and legal narrative preparation',
        'Submission, procedural responses, and tracking',
        'Post-decision registration, passport, or nationality next steps'
      ]
    },
    'other-services': {
      audience: 'Clients facing procedural complications, sanctions, appeals, consular demands, or cross-border documentary barriers.',
      outcomes: 'Clear corrective strategy, stronger procedural defense, and better legal continuity across authorities and jurisdictions.',
      documents: [
        'Official notifications, denials, fines, or procedural records',
        'Identity and status history files',
        'Supporting evidence for correction, appeal, or defense',
        'Certified translations and document-authenticity chain'
      ],
      process: [
        'Diagnostic review of procedural bottlenecks',
        'Correction or defense architecture',
        'Targeted administrative/judicial action where needed',
        'Monitoring outcomes and stabilizing legal status'
      ]
    },
    default: {
      audience: 'Clients who need structured legal guidance before filing, negotiating, or responding to authorities.',
      outcomes: 'Clear legal pathway, reduced avoidable errors, and stronger procedural consistency.',
      documents: [
        'Identity, status, and timeline records',
        'Supporting legal and financial documentation',
        'Authority notices or procedural communications',
        'Translated and legalized records where applicable'
      ],
      process: [
        'Legal objective and risk assessment',
        'Document preparation and strategy definition',
        'Execution of filing, drafting, or representation steps',
        'Follow-up, response handling, and next-stage planning'
      ]
    }
  };
