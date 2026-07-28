  }

  function normalizeSearchTerm(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  function initializeCountryDirectory(locale, englishPath) {
    if (englishPath !== '/services/immigration-to-brazil/by-country/index.html') return;
    if (document.querySelector('[data-country-tiles]')) return;

    const panel = document.querySelector('.country-landing-panel');
    const chipRow = panel?.querySelector('.d-flex.flex-wrap.gap-2');
    if (!panel || !chipRow || chipRow.dataset.directoryEnhanced === 'true') return;

    const copy = {
      en: {
        label: 'Search countries',
        placeholder: 'Start typing a country name',
        available: (shown, total) => (shown === total ? `${total} countries available.` : `${shown} of ${total} countries shown.`),
        empty: 'No countries match this search.'
      },
      pt: {
        label: 'Pesquisar países',
        placeholder: 'Comece a digitar o nome do país',
        available: (shown, total) => (shown === total ? `${total} países disponíveis.` : `${shown} de ${total} países exibidos.`),
        empty: 'Nenhum país corresponde a esta pesquisa.'
      },
      es: {
        label: 'Buscar países',
        placeholder: 'Empieza a escribir el nombre del país',
        available: (shown, total) => (shown === total ? `${total} países disponibles.` : `${shown} de ${total} países mostrados.`),
        empty: 'Ningún país coincide con esta búsqueda.'
      },
      fr: {
        label: 'Rechercher des pays',
        placeholder: 'Commencez à saisir le nom du pays',
        available: (shown, total) => (shown === total ? `${total} pays disponibles.` : `${shown} pays affichés sur ${total}.`),
        empty: 'Aucun pays ne correspond à cette recherche.'
      }
    }[locale] || {
      label: 'Search countries',
      placeholder: 'Start typing a country name',
      available: (shown, total) => (shown === total ? `${total} countries available.` : `${shown} of ${total} countries shown.`),
      empty: 'No countries match this search.'
    };

    const countries = Array.from(chipRow.querySelectorAll('a.resource-link-chip')).map(link => ({
      href: link.getAttribute('href') || '#',
      label: (link.textContent || '').trim()
    }));

    if (!countries.length) return;

    chipRow.dataset.directoryEnhanced = 'true';

    const controls = document.createElement('div');
    controls.className = 'country-directory-controls';

    const search = document.createElement('div');
    search.className = 'country-directory-search';

    const searchLabel = document.createElement('label');
    searchLabel.className = 'form-field__label';
    searchLabel.textContent = copy.label;
    searchLabel.htmlFor = 'country-directory-search';

    const searchInput = document.createElement('input');
    searchInput.className = 'form-control';
    searchInput.id = 'country-directory-search';
    searchInput.type = 'search';
    searchInput.placeholder = copy.placeholder;
    searchInput.autocomplete = 'off';

    const count = document.createElement('p');
    count.className = 'country-directory-count mb-0';

    search.append(searchLabel, searchInput);
    controls.append(search, count);

    const groups = document.createElement('div');
    groups.className = 'country-directory-groups';

    chipRow.replaceWith(groups);
    panel.insertBefore(controls, groups);

    const collator = new Intl.Collator(locale === 'en' ? 'en' : locale, { sensitivity: 'base' });

    function renderDirectory() {
      const query = normalizeSearchTerm(searchInput.value);
      const visible = countries
        .filter(item => !query || normalizeSearchTerm(item.label).includes(query))
        .sort((a, b) => collator.compare(a.label, b.label));

      count.textContent = copy.available(visible.length, countries.length);
      groups.innerHTML = '';

      if (!visible.length) {
        const empty = document.createElement('div');
        empty.className = 'country-directory-empty';
        empty.textContent = copy.empty;
        groups.appendChild(empty);
        return;
      }

      const byLetter = new Map();
      visible.forEach(item => {
        const letter = normalizeSearchTerm(item.label).charAt(0).toUpperCase() || '#';
        if (!byLetter.has(letter)) byLetter.set(letter, []);
        byLetter.get(letter).push(item);
      });

      Array.from(byLetter.keys())
        .sort(collator.compare)
        .forEach(letter => {
          const section = document.createElement('section');
          section.className = 'country-directory-group';

          const heading = document.createElement('h2');
          heading.className = 'country-directory-group__title';
          heading.textContent = letter;

          const chips = document.createElement('div');
          chips.className = 'd-flex flex-wrap gap-2';

          byLetter.get(letter).forEach(item => {
            const link = document.createElement('a');
            link.className = 'resource-link-chip';
            link.href = item.href;
            link.textContent = item.label;
            chips.appendChild(link);
          });

          section.append(heading, chips);
          groups.appendChild(section);
        });
    }

    searchInput.addEventListener('input', renderDirectory);
    renderDirectory();
  }

  function initializeHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    let t = 0;

    const draw = () => {
      const width = canvas.width;
      const height = canvas.height;

      const styles = getComputedStyle(document.documentElement);
      const wine = styles.getPropertyValue('--wine-900').trim() || '#210910';

      context.clearRect(0, 0, width, height);
      context.fillStyle = wine;
      context.fillRect(0, 0, width, height);

      for (let i = 0; i < 3; i += 1) {
        context.beginPath();
        context.moveTo(0, height * 0.58 + Math.sin(t + i) * 18);

        for (let x = 0; x <= width; x += 10) {
          const y = height * 0.58 + Math.sin(x * 0.011 + t + i) * (14 + i * 4);
          context.lineTo(x, y);
        }

        context.lineTo(width, height);
        context.lineTo(0, height);
        context.closePath();

        context.fillStyle = `${wine}${i === 0 ? 'c8' : i === 1 ? '96' : '62'}`;
        context.fill();
      }

      t += 0.015;
      requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    draw();
  }

  function contactFormCopy(locale) {
    const copy = {
      en: {
        invalid: 'Please fill all required fields.',
        sending: 'Sending...',
        success: 'Message sent successfully.',
        error: 'There was an error while submitting. Please try again.'
      },
      pt: {
        invalid: 'Preencha todos os campos obrigatorios.',
        sending: 'Enviando...',
        success: 'Mensagem enviada com sucesso.',
        error: 'Ocorreu um erro ao enviar. Tente novamente.'
      },
      es: {
        invalid: 'Complete todos los campos obligatorios.',
        sending: 'Enviando...',
        success: 'Mensaje enviado con exito.',
        error: 'Hubo un error al enviar. Intente otra vez.'
      },
      fr: {
        invalid: 'Veuillez remplir tous les champs obligatoires.',
        sending: 'Envoi...',
        success: 'Message envoye avec succes.',
        error: 'Une erreur est survenue pendant lenvoi. Reessayez.'
      }
    };

    return copy[locale] || copy.en;
  }

  function setPremiumFormState(form, state) {
    if (!form) return;

    const nodes = [
      form,
      form.closest('.site-form-shell'),
      form.closest('.service-hub-form-shell')
    ].filter(Boolean);

    nodes.forEach(node => {
      node.classList.remove('is-pending', 'is-success', 'is-error');
      if (state) node.classList.add(`is-${state}`);
    });
  }

  function setStatusTone(status, tone) {
    if (!status) return;
    status.classList.remove('is-loading', 'is-success', 'is-error');
    if (tone) status.classList.add(`is-${tone}`);
  }

  function updatePremiumFieldState(field) {
    if (!field) return;

    const value = typeof field.value === 'string' ? field.value.trim() : field.value;
    const hasValue = Boolean(value);
    field.classList.toggle('is-filled', hasValue);
    field.classList.toggle('is-empty', !hasValue);
  }

  function formValidationCopy(locale) {
    const copy = {
      en: {
        required: 'This field is required.',
        email: 'Enter an email address such as name@example.com.',
        invalid: 'Review this field and correct its value.'
      },
      pt: {
        required: 'Este campo é obrigatório.',
        email: 'Digite um e-mail como nome@exemplo.com.',
        invalid: 'Revise este campo e corrija o valor.'
      },
      es: {
        required: 'Este campo es obligatorio.',
        email: 'Introduzca un correo como nombre@ejemplo.com.',
        invalid: 'Revise este campo y corrija el valor.'
      },
      fr: {
        required: 'Ce champ est obligatoire.',
        email: 'Saisissez une adresse comme nom@exemple.com.',
        invalid: 'Vérifiez ce champ et corrigez sa valeur.'
      }
    };
    return copy[locale] || copy.en;
  }

  function fieldErrorNode(field) {
    if (!field?.id) return null;
    const form = field.closest('form');
    return form?.querySelector(`[data-field-error-for="${field.id}"]`) || null;
  }

  function updateFieldValidity(field, locale, force = false) {
    if (!field || field.disabled) return true;
    const valid = field.checkValidity();
    const error = fieldErrorNode(field);

    if (!valid && force) {
      const copy = formValidationCopy(locale);
      const message = field.validity.valueMissing
        ? copy.required
        : field.validity.typeMismatch && field.type === 'email'
          ? copy.email
          : copy.invalid;
      field.setAttribute('aria-invalid', 'true');
      field.classList.add('is-invalid');
      field.classList.remove('is-valid');
      if (error) {
        error.textContent = message;
        error.hidden = false;
      }
      return false;
    }

    field.removeAttribute('aria-invalid');
    field.classList.remove('is-invalid');
    if (valid && String(field.value || '').trim()) field.classList.add('is-valid');
    else field.classList.remove('is-valid');
    if (error) {
      error.textContent = '';
      error.hidden = true;
    }
    return valid;
  }

  function initializePremiumForms(locale) {
    document.querySelectorAll('form').forEach(form => {
      const fields = [
        ...form.querySelectorAll(
          'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]), textarea, select'
        )
      ];

      if (!fields.length || form.dataset.premiumFormBound === 'true') return;
      form.dataset.premiumFormBound = 'true';
      form.classList.add('premium-form');

      fields.forEach(field => {
        updatePremiumFieldState(field);

        field.addEventListener('focus', () => {
          field.classList.add('is-focused');
        });

        field.addEventListener('blur', () => {
          field.classList.remove('is-focused');
          updateFieldValidity(field, locale, true);
          updatePremiumFieldState(field);
        });

        field.addEventListener('input', () => {
          updateFieldValidity(field, locale, false);
          updatePremiumFieldState(field);
        });

        field.addEventListener('change', () => {
          updateFieldValidity(field, locale, true);
          updatePremiumFieldState(field);
        });

        field.addEventListener('invalid', () => {
          updateFieldValidity(field, locale, true);
        });
      });
    });
  }

  function initializeContactForm(locale) {
    const form = document.getElementById('contact-form');
    if (!form) return;
    if (form.dataset.contactBound === 'true') return;
    form.dataset.contactBound = 'true';

    const copy = contactFormCopy(locale);
    let status = form.querySelector('[data-contact-status]');

    if (!status) {
      status = document.createElement('p');
      status.className = 'form-status mt-3 mb-0';
      status.setAttribute('data-contact-status', 'true');
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      form.appendChild(status);
    }

    form.addEventListener('submit', async event => {
      event.preventDefault();

      const requiredFields = form.querySelectorAll('input[required], textarea[required], select[required]');
      let valid = true;
      let firstInvalidField = null;

      requiredFields.forEach(field => {
        if (!updateFieldValidity(field, locale, true)) {
          valid = false;
          if (!firstInvalidField) firstInvalidField = field;
        }
      });

      if (!valid) {
        setPremiumFormState(form, 'error');
        status.textContent = copy.invalid;
        setStatusTone(status, 'error');
        firstInvalidField?.focus();
        return;
      }

      const submitButton = form.querySelector('button[type="submit"]');
      const original = submitButton ? submitButton.innerHTML : '';
      setPremiumFormState(form, 'pending');
      status.textContent = copy.sending;
      setStatusTone(status, 'loading');

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.innerHTML = `<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>${copy.sending}`;
      }

      try {
        const response = await fetch('https://formspree.io/f/myzlnerw', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Object.fromEntries(new FormData(form)))
        });

        if (!response.ok) throw new Error('Submission failed');

        setPremiumFormState(form, 'success');
        status.textContent = copy.success;
        setStatusTone(status, 'success');
        form.reset();
        form.querySelectorAll('.is-valid, .is-invalid, .is-filled').forEach(field => {
          field.classList.remove('is-valid', 'is-invalid', 'is-filled');
        });
      } catch {
        setPremiumFormState(form, 'error');
        status.textContent = copy.error;
        setStatusTone(status, 'error');
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = original;
        }
      }
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(String(email || '').trim());
  }

  function triggerDownload(path, filename) {
    window.moniqueAnalytics?.trackFileDownload({
      file_url: path,
      file_name: filename,
      download_method: 'scripted_download'
    });

    const link = document.createElement('a');
    link.href = path;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function newsletterCopy(locale) {
    const copy = {
      en: {
        title: 'Get The Newsletter PDF',
        subtitle: 'Insights, travel motivation, Brazil opportunities, and legal updates.',
        placeholder: 'Your email',
        submit: 'Download',
        sending: 'Sending...',
        thanks: 'Thank you. Your download is starting now.',
        invalid: 'Enter a valid email to unlock the PDF.',
        error: 'Could not submit now. Please try again.',
        linkIssue: 'Open newsletter',
        linkWhatsapp: 'Book on WhatsApp',
        badge: 'Newsletter'
      },
      pt: {
        title: 'Baixe A Newsletter Em PDF',
        subtitle: 'Insights, motivacao para viajar, oportunidades no Brasil e atualizacoes legais.',
        placeholder: 'Seu email',
        submit: 'Baixar',
        sending: 'Enviando...',
        thanks: 'Obrigada. O download comecara agora.',
        invalid: 'Informe um email valido para liberar o PDF.',
        error: 'Nao foi possivel enviar agora. Tente novamente.',
        linkIssue: 'Abrir newsletter',
        linkWhatsapp: 'Agendar no WhatsApp',
        badge: 'Newsletter'
      },
      es: {
        title: 'Descargue El Newsletter En PDF',
        subtitle: 'Insights, motivacion para viajar, oportunidades en Brasil y actualizaciones legales.',
        placeholder: 'Su correo',
        submit: 'Descargar',
        sending: 'Enviando...',
        thanks: 'Gracias. Su descarga comenzara ahora.',
        invalid: 'Ingrese un correo valido para desbloquear el PDF.',
        error: 'No se pudo enviar ahora. Intente de nuevo.',
        linkIssue: 'Abrir newsletter',
        linkWhatsapp: 'Reservar por WhatsApp',
        badge: 'Newsletter'
      },
      fr: {
        title: 'Telechargez La Newsletter En PDF',
        subtitle: 'Insights, motivation voyage, opportunites au Bresil et mises a jour juridiques.',
        placeholder: 'Votre email',
        submit: 'Telecharger',
        sending: 'Envoi...',
        thanks: 'Merci. Votre telechargement commence maintenant.',
        invalid: 'Entrez un email valide pour debloquer le PDF.',
        error: 'Envoi impossible pour le moment. Reessayez.',
        linkIssue: 'Ouvrir la newsletter',
        linkWhatsapp: 'Reserver sur WhatsApp',
        badge: 'Newsletter'
      }
    };

    return copy[locale] || copy.en;
  }

  function bindNewsletterDownloadForm(form, locale, sourceLabel = 'newsletter-form') {
    if (!form || form.dataset.newsletterBound === 'true') return;
    form.dataset.newsletterBound = 'true';

    const copy = newsletterCopy(locale);
    const submit = form.querySelector('button[type="submit"]');
    const emailField = form.querySelector('input[type="email"], input[name="email"]');
    let status = form.querySelector('[data-newsletter-status]');

    if (!status) {
      status = document.createElement('p');
      status.className = 'newsletter-status mb-0 mt-2';
      status.setAttribute('data-newsletter-status', 'true');
      form.appendChild(status);
    }

    const originalButton = submit ? submit.innerHTML : '';
    form.setAttribute('action', NEWSLETTER_FORM_ENDPOINT);
    form.addEventListener('submit', async event => {
      event.preventDefault();

      if (!emailField) return;
      const email = emailField.value.trim().toLowerCase();

      if (!isValidEmail(email)) {
        status.textContent = copy.invalid;
        setPremiumFormState(form, 'error');
        setStatusTone(status, 'error');
        emailField.classList.add('is-invalid');
        emailField.classList.remove('is-valid');
        emailField.focus();
        return;
      }

      status.textContent = '';
      setPremiumFormState(form, 'pending');
      setStatusTone(status, 'loading');
      emailField.classList.remove('is-invalid');
      emailField.classList.add('is-valid');

      if (submit) {
        submit.disabled = true;
        submit.innerHTML = `<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>${copy.sending}`;
      }

      const payload = new FormData(form);
      payload.set('email', email);
      payload.set('_subject', 'Newsletter download lead');
      payload.set('source_page', window.location.pathname);
      payload.set('source_form', sourceLabel);
      payload.set('locale', locale);
      payload.set('newsletter_list', 'newsletter');
      payload.set('requested_asset', NEWSLETTER_DOWNLOAD_PATH);
      try {
        const response = await fetch(NEWSLETTER_FORM_ENDPOINT, {
          method: 'POST',
          body: payload,
          headers: { Accept: 'application/json' }
        });

        if (!response.ok) throw new Error('newsletter-submit-failed');

        setPremiumFormState(form, 'success');
        setStatusTone(status, 'success');
        status.innerHTML = `
          ${copy.thanks}
          <a href="${WHATSAPP_CONSULT_URL}" target="_blank" rel="noopener noreferrer">${copy.linkWhatsapp}</a>
        `;

        triggerDownload(NEWSLETTER_DOWNLOAD_PATH, NEWSLETTER_DOWNLOAD_FILENAME);
        form.reset();
        emailField.classList.remove('is-filled');
      } catch {
        setPremiumFormState(form, 'error');
        status.textContent = copy.error;
        setStatusTone(status, 'error');
      } finally {
        if (submit) {
          submit.disabled = false;
          submit.innerHTML = originalButton || copy.submit;
        }
      }
    });
  }

  function initializeNewsletterDownloadBar(locale) {
    if (document.getElementById('newsletter-download-bar')) return;

    const copy = newsletterCopy(locale);
    const issueHref = '/annual-newsletter-2025.html';
    const shell = document.createElement('aside');
    shell.id = 'newsletter-download-bar';
    shell.className = 'newsletter-download-bar';
    shell.setAttribute('aria-label', 'Newsletter download bar');
    shell.innerHTML = `
      <div class="newsletter-download-inner">
        <p class="newsletter-badge mb-0">${copy.badge}</p>
        <div class="newsletter-copy">
          <p class="newsletter-title mb-0">${copy.title}</p>
          <p class="newsletter-subtitle mb-0">${copy.subtitle}</p>
        </div>
        <form class="newsletter-mini-form" action="${NEWSLETTER_FORM_ENDPOINT}" method="POST" data-newsletter-download-form="true">
          <input type="email" name="email" autocomplete="email" placeholder="${copy.placeholder}" required aria-label="${copy.placeholder}">
          <button type="submit" class="btn btn-gold">${copy.submit}</button>
          <input type="hidden" name="topic" value="Newsletter PDF download">
          <input type="hidden" name="target_file" value="${NEWSLETTER_DOWNLOAD_PATH}">
          <p class="newsletter-status mb-0" data-newsletter-status="true"></p>
        </form>
        <div class="newsletter-links">
          <a href="${issueHref}">${copy.linkIssue}</a>
          <a href="${WHATSAPP_CONSULT_URL}" target="_blank" rel="noopener noreferrer">${copy.linkWhatsapp}</a>
        </div>
      </div>
    `;

    document.body.appendChild(shell);
    document.body.classList.add('has-newsletter-bar');
    const form = shell.querySelector('form[data-newsletter-download-form]');
    bindNewsletterDownloadForm(form, locale, 'sticky-bar');
  }

  function initializeNewsletterForms(locale) {
    document.querySelectorAll('form[data-newsletter-download-form]').forEach((form, index) => {
      const source = form.getAttribute('data-newsletter-source') || `inline-${index + 1}`;
      bindNewsletterDownloadForm(form, locale, source);
    });
  }

  function ebookGuideCopy(locale) {
    const copy = {
      en: {
        sending: 'Sending...',
        button: 'Download Now',
        done: 'Download started. Check your downloads folder.',
        invalid: 'Enter a valid email address before downloading.'
      },
      pt: {
        sending: 'Enviando...',
        button: 'Baixar agora',
        done: 'Download iniciado. Confira sua pasta de downloads.',
        invalid: 'Informe um email valido antes de baixar.'
      },
      es: {
        sending: 'Enviando...',
        button: 'Descargar ahora',
        done: 'Descarga iniciada. Revise su carpeta de descargas.',
        invalid: 'Ingrese un correo valido antes de descargar.'
      },
      fr: {
        sending: 'Envoi...',
        button: 'Telecharger',
        done: 'Telechargement demarre. Verifiez votre dossier de telechargements.',
        invalid: 'Entrez un email valide avant le telechargement.'
      }
    };
    return copy[locale] || copy.en;
  }

  function initializeEbookGuideForms(locale) {
    const englishPath = normalizePageHref(window.location.pathname);
    const forms = new Set(
      [...document.querySelectorAll('form#ebookForm, form#ebookFormCTA, form[data-ebook-download-form="true"]')]
    );

    if (englishPath === '/immigrationebook.html') {
      document.querySelectorAll('form[action*="formspree.io/f/myzlnerw"]').forEach(form => forms.add(form));
    }

    [...forms].forEach((form, index) => {
      if (form.dataset.ebookBound === 'true') return;
      form.dataset.ebookBound = 'true';

      const copy = ebookGuideCopy(locale);
      const action = form.getAttribute('action') || 'https://formspree.io/f/myzlnerw';
      const emailField = form.querySelector('input[type="email"], input[name="email"]');
      const submit = form.querySelector('button[type="submit"], #ebookButton');
      const source = form.getAttribute('data-ebook-source') || `ebook-form-${index + 1}`;
      const requestedAsset = form.getAttribute('data-download-path') || EBOOK_GUIDE_DOWNLOAD_PATH;
      const requestedFilename = form.getAttribute('data-download-filename') || EBOOK_GUIDE_DOWNLOAD_FILENAME;
      const requestedSubject = form.getAttribute('data-download-subject') || 'Ebook guide download lead';
      const status = document.createElement('p');
      status.className = 'small mt-2 mb-0';
      status.setAttribute('data-ebook-status', 'true');

      if (submit && !submit.nextElementSibling?.matches?.('[data-ebook-status]')) {
        submit.insertAdjacentElement('afterend', status);
      } else if (!form.querySelector('[data-ebook-status]')) {
        form.appendChild(status);
      }

      const activeStatus = form.querySelector('[data-ebook-status]') || status;
      const originalButton = submit ? submit.innerHTML : '';

      form.addEventListener('submit', async event => {
        event.preventDefault();
        if (!emailField) return;

        const email = (emailField.value || '').trim().toLowerCase();
        if (!isValidEmail(email)) {
          activeStatus.textContent = copy.invalid;
          setPremiumFormState(form, 'error');
          setStatusTone(activeStatus, 'error');
          emailField.classList.add('is-invalid');
          emailField.classList.remove('is-valid');
          emailField.focus();
          return;
        }

        activeStatus.textContent = '';
        setPremiumFormState(form, 'pending');
        setStatusTone(activeStatus, 'loading');
        emailField.classList.remove('is-invalid');
        emailField.classList.add('is-valid');

        if (submit) {
          submit.disabled = true;
          submit.innerHTML = `<span class=\"spinner-border spinner-border-sm me-2\" aria-hidden=\"true\"></span>${copy.sending}`;
        }

        const payload = new FormData(form);
        payload.set('email', email);
        payload.set('_subject', requestedSubject);
        payload.set('source_page', window.location.pathname);
        payload.set('source_form', source);
        payload.set('locale', locale);
        payload.set('requested_asset', requestedAsset);

        try {
          await fetch(action, {
            method: 'POST',
            body: payload,
            headers: { Accept: 'application/json' }
          });
        } catch {
          // Download should not depend on the lead endpoint.
        }

        triggerDownload(requestedAsset, requestedFilename);
        setPremiumFormState(form, 'success');
        setStatusTone(activeStatus, 'success');
        activeStatus.textContent = copy.done;
        if (submit) {
          submit.disabled = false;
          submit.innerHTML = copy.button;
          submit.classList.remove('btn-success');
          submit.classList.add('btn-gold');
        }
      });
    });
  }
