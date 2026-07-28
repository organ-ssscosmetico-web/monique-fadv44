  function normalizeHeadingHierarchyStyles() {
    document.querySelectorAll('main h2.h5, main h2.h6').forEach(heading => {
      heading.classList.remove('h5', 'h6');
      heading.classList.add('h3', 'text-gold');
    });

    document.querySelectorAll('main h3.h5, main h3.h6').forEach(heading => {
      heading.classList.remove('h5', 'h6');
      heading.classList.add('h4', 'text-gold');
    });
  }

  function emphasizeHeadingFirstWord() {
    const candidates = document.querySelectorAll('main h1, main h2, main h3');
    const wordPattern = /^(\s*)([A-Za-zÀ-ÖØ-öø-ÿ0-9]+(?:['’][A-Za-zÀ-ÖØ-öø-ÿ0-9]+)?)([\s\S]*)$/;

    candidates.forEach(heading => {
      if (heading.querySelector('.heading-first-word')) return;
      if (heading.closest('.accordion-button')) return;

      const firstNode = heading.firstChild;
      if (!firstNode || firstNode.nodeType !== Node.TEXT_NODE) return;

      const raw = firstNode.nodeValue || '';
      const match = raw.match(wordPattern);
      if (!match) return;

      const [, leadingSpace, firstWord, remainder] = match;
      if (!firstWord) return;

      const wrapper = document.createElement('span');
      wrapper.className = 'heading-first-word text-gold';
      wrapper.textContent = firstWord;

      const fragment = document.createDocumentFragment();
      if (leadingSpace) fragment.appendChild(document.createTextNode(leadingSpace));
      fragment.appendChild(wrapper);
      if (remainder) fragment.appendChild(document.createTextNode(remainder));
      heading.replaceChild(fragment, firstNode);
    });
  }

  function highlightMoniqueName() {
    const roots = [
      document.getElementById('top-utility-container'),
      document.getElementById('header-container'),
      document.querySelector('main'),
      document.getElementById('footer-container')
    ].filter(Boolean);

    const regex = /(Dr\.?\s+Monique Fernandes|Monique Fernandes|Monique)/gi;
    const invalidParents = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'OPTION']);

    roots.forEach(root => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const targets = [];

      while (walker.nextNode()) {
        const node = walker.currentNode;
        const parent = node.parentElement;
        if (!parent || invalidParents.has(parent.tagName)) continue;
        const text = node.nodeValue || '';
        regex.lastIndex = 0;
        if (!regex.test(text)) continue;
        targets.push(node);
      }

      targets.forEach(node => {
        const text = node.nodeValue || '';
        regex.lastIndex = 0;
        let cursor = 0;
        const fragment = document.createDocumentFragment();
        let match;

        while ((match = regex.exec(text))) {
          const [value] = match;
          const start = match.index;
          if (start > cursor) {
            fragment.appendChild(document.createTextNode(text.slice(cursor, start)));
          }
          const span = document.createElement('span');
          span.className = 'text-gold monique-name';
          span.textContent = value;
          fragment.appendChild(span);
          cursor = start + value.length;
        }

        if (cursor < text.length) {
          fragment.appendChild(document.createTextNode(text.slice(cursor)));
        }

        if (node.parentNode) {
          node.parentNode.replaceChild(fragment, node);
        }
      });
    });
  }

  function removeInstagramBlocks() {
    document.querySelectorAll('.instagram-section').forEach(section => section.remove());

    document.querySelectorAll('iframe[src*="instagram.com"]').forEach(frame => {
      const wrapper = frame.closest('section, article, .container, .row, .col-12');
      if (wrapper && wrapper.closest('main')) {
        wrapper.remove();
      } else {
        frame.remove();
      }
    });

    document.querySelectorAll('main h1, main h2, main h3, main p, main div').forEach(element => {
      const text = (element.textContent || '').replace(/\s+/g, ' ').trim();
      if (!text) return;
      if (!/live from @moniquefadv/i.test(text)) return;
      const section = element.closest('section');
      if (section) section.remove();
    });
  }

  function removeNewsletterOpenLinks() {
    const newsletterHrefPattern = /\/(?:[a-z]{2}\/)?newsletter\.html(?:[?#].*)?$/i;

    document.querySelectorAll('a[href]').forEach(anchor => {
      const href = (anchor.getAttribute('href') || '').trim();
      if (!newsletterHrefPattern.test(href)) return;
      if (anchor.closest('#newsletter-inline-section')) return;
      anchor.remove();
    });
  }

  function removeFreshnessPolicyText() {
    document.querySelectorAll('p, li, div, small').forEach(node => {
      const text = (node.textContent || '').replace(/\s+/g, ' ').trim();
      if (!text) return;
      if (!/freshness policy/i.test(text)) return;
      if (!/date-sensitive guidance/i.test(text)) return;
      node.remove();
    });
  }

  function replaceLegacyGuidePhrases() {
    const replacements = [
      { pattern: /\bComplete planning guide\b/gi, value: 'General information on' },
      { pattern: /\bComprehensive guide\b/gi, value: 'General information on' }
    ];

    document.querySelectorAll('main h1, main h2, main h3, main p, main a, main span').forEach(node => {
      if (node.children.length > 0) return;
      let text = node.textContent || '';
      let changed = false;
      replacements.forEach(item => {
        const next = text.replace(item.pattern, item.value);
        if (next !== text) {
          text = next;
          changed = true;
        }
      });
      if (changed) node.textContent = text;
    });
  }

  function standardizeSimpleContactForms() {
    document.querySelectorAll('form').forEach(form => {
      const nameInput = form.querySelector('input[name="name"]');
      const emailInput = form.querySelector('input[name="email"]');
      const messageInput = form.querySelector('textarea[name="message"]');
      if (!nameInput || !emailInput || !messageInput) return;

      const hasFullConsultFields = form.querySelector('input[name="phone"], select[name="area"]');
      if (hasFullConsultFields) return;

      form.classList.add('row', 'g-3');
      [nameInput, emailInput, messageInput].forEach(field => {
        field.classList.add('form-control', 'form-control-lg', 'bg-transparent', 'border-gold', 'text-cream');
      });
      if (!messageInput.getAttribute('rows') || Number(messageInput.getAttribute('rows')) < 5) {
        messageInput.setAttribute('rows', '5');
      }

      const submit = form.querySelector('button[type="submit"], input[type="submit"]');
      if (submit) {
        submit.classList.add('btn', 'btn-gold', 'rounded-pill', 'px-4');
      }
    });
  }

  function initializeServiceHubForms() {
    document.querySelectorAll('[data-formspree-subject-form]').forEach(form => {
      const subjectSelect = form.querySelector('[data-formspree-subject-source]');
      const subjectTarget = form.querySelector('input[name="_subject"]');
      const formTitle = form.getAttribute('data-form-title') || document.title || 'New legal inquiry';
      const otherWrap = form.querySelector('[data-other-service-wrap]');
      const otherInput = otherWrap ? otherWrap.querySelector('input, textarea') : null;

      const syncSubject = () => {
        const selectedOption =
          subjectSelect && subjectSelect.selectedIndex >= 0
            ? subjectSelect.options[subjectSelect.selectedIndex]
            : null;
        const selectedLabel = selectedOption ? (selectedOption.textContent || '').trim() : '';
        if (subjectTarget) {
          subjectTarget.value = selectedLabel
            ? `${formTitle}: ${selectedLabel}`
            : `${formTitle}: New inquiry`;
        }

        if (!otherWrap || !otherInput) return;
        const selectedValue = subjectSelect ? String(subjectSelect.value || '').toLowerCase() : '';
        const revealOther =
          selectedValue.includes("don't know") ||
          selectedValue.includes('do not know') ||
          selectedValue.includes("don't see") ||
          selectedValue.includes('not listed') ||
          selectedValue === 'other';

        otherWrap.classList.toggle('d-none', !revealOther);
        otherInput.required = revealOther;
      };

      if (subjectSelect) {
        subjectSelect.addEventListener('change', syncSubject);
      }

      syncSubject();
    });
  }

  function fixTemplatePlaceholderLinks() {
    const replacements = [
      { token: '{{HUB_URL}}', value: '/legal-knowledge-center.html' },
      { token: '{{SERVICE_URL}}', value: '/services.html' },
      { token: '{{PRIMARY_HUB}}', value: 'index' },
      { token: '%7B%7BHUB_URL%7D%7D', value: '/legal-knowledge-center.html' },
      { token: '%7B%7BSERVICE_URL%7D%7D', value: '/services.html' }
    ];

    document.querySelectorAll('a[href]').forEach(anchor => {
      let href = anchor.getAttribute('href') || '';
      replacements.forEach(item => {
        if (href.includes(item.token)) href = item.value;
      });
      href = href.replace(/\/blog\/\{\{PRIMARY_HUB\}\}\.html/gi, '/blog.html');
      anchor.setAttribute('href', href);
    });

    document.querySelectorAll('[data-service-url], [data-hub-url]').forEach(element => {
      const serviceUrl = element.getAttribute('data-service-url') || '';
      if (serviceUrl.includes('{{SERVICE_URL}}')) {
        element.setAttribute('data-service-url', '/services.html');
      }
      const hubUrl = element.getAttribute('data-hub-url') || '';
      if (hubUrl.includes('{{HUB_URL}}')) {
        element.setAttribute('data-hub-url', '/legal-knowledge-center.html');
      }
    });
  }

  function removeFloatingNewsletterBar() {
    const bar = document.getElementById('newsletter-download-bar');
    if (bar) bar.remove();
    document.body.classList.remove('has-newsletter-bar');
  }

  function injectInlineNewsletterSection(locale) {
    if (document.getElementById('newsletter-inline-section')) return;
    if (normalizePageHref(window.location.pathname) === '/newsletter.html') return;

    const copy = newsletterCopy(locale);
    const section = document.createElement('section');
    section.id = 'newsletter-inline-section';
    section.className = 'py-5';
    section.innerHTML = `
      <div class="container-xxl">
        <div class="enhancement-shell">
          <h2 class="h3 text-gold mb-2">${copy.title}</h2>
          <p class="mb-3">${copy.subtitle} Enter your email to unlock the download.</p>
          <form class="newsletter-mini-form" action="${NEWSLETTER_FORM_ENDPOINT}" method="POST" data-newsletter-download-form="true" data-newsletter-source="inline-sitewide">
            <input type="email" name="email" autocomplete="email" placeholder="${copy.placeholder}" required aria-label="${copy.placeholder}">
            <button type="submit" class="btn btn-gold">${copy.submit}</button>
            <input type="hidden" name="topic" value="Newsletter PDF download">
            <input type="hidden" name="target_file" value="${NEWSLETTER_DOWNLOAD_PATH}">
            <p class="newsletter-status mb-0" data-newsletter-status="true"></p>
          </form>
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

  function ensureDocumentRequirementsConsultCta(locale, englishPath) {
    return;
  }

  function removeBlogCoreServicesSection(englishPath) {
    const normalized = normalizePageHref(englishPath || '');
    if (normalized !== '/blog.html' && normalized !== '/insights.html') return;
    const heading = [...document.querySelectorAll('main h2')].find(item =>
      /Explore Core Immigration Services/i.test(item.textContent || '')
    );
    if (!heading) return;
    const section = heading.closest('section');
    if (section) section.remove();
  }

  function feedbackQuestionDefinitions(locale) {
    const copy = {
      en: [
        ['service', 'Service', "How would you rate Monique's service overall?"],
        ['responsiveness', 'Responsiveness', "How would you rate Monique's responsiveness and attentiveness to your questions or requests?"],
        ['expertise', 'Expertise', "How would you rate Monique's legal knowledge and competence in handling your matter?"],
        ['communication', 'Communication', 'How clearly did Monique explain legal procedures, options, and advice?'],
        ['updates', 'Updates', 'How satisfied were you with the frequency and clarity of updates regarding your case?'],
        ['understanding', 'Understanding', 'How well did Monique understand your goals and what you wanted to achieve?'],
        ['respect', 'Respect', 'Did you feel respected and professionally treated throughout the process?'],
        ['transparency', 'Transparency', 'How clear was the information regarding legal fees, estimates, and costs?'],
        ['satisfaction', 'Satisfaction', 'Overall, how satisfied are you with the service provided by Monique?'],
        ['recommendation', 'Recommendation', 'How likely are you to recommend Monique to friends, family, or colleagues?'],
        ['average_score', 'Average Score', 'What overall 0-10 score would you give Monique based on your full experience?']
      ]
    };

    return copy[locale] || copy.en;
  }

  function feedbackScoreColor(score) {
    const palette = [
      '#7b1818',
      '#99211b',
      '#b93a24',
      '#cf5b23',
      '#d8821d',
      '#dca61a',
      '#c5ba1c',
      '#a2c231',
      '#77bb37',
      '#3f9a2c',
      '#1f6f1b'
    ];

    return palette[Math.max(0, Math.min(palette.length - 1, Number(score)))];
  }

  function buildFeedbackQuestionMarkup(metric, label, prompt) {
    const options = Array.from({ length: 11 }, (_, score) => {
      const inputId = `feedback-${metric}-${score}`;
      return `
        <label class="feedback-score-option" style="--score-color:${feedbackScoreColor(score)}" for="${inputId}">
          <input id="${inputId}" name="${escapeHtml(metric)}" required type="radio" value="${score}">
          <span>${score}</span>
        </label>
      `;
    }).join('');

    return `
      <fieldset class="feedback-question">
        <legend>${escapeHtml(label)}</legend>
        <p>${escapeHtml(prompt)}</p>
        <div class="feedback-scale-wrap">
          <div aria-label="${escapeHtml(label)} score options from 0 to 10" class="feedback-scale" role="radiogroup">
            ${options}
          </div>
        </div>
      </fieldset>
    `;
  }
