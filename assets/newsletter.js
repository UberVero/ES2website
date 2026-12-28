/* Newsletter signup ("Stay in the loop") → Loops.
   Every <form data-newsletter> posts its email to the account's Loops
   form endpoint. Paste the endpoint from Loops (Forms → Settings →
   Form Endpoint) below; until then the forms say signup isn't open yet.
   The endpoint is public by design: it only accepts new subscribers. */
(function () {
  'use strict';

  var LOOPS_FORM_ENDPOINT = ''; // e.g. https://app.loops.so/api/newsletter-form/xxxxxxxx
  window.ELDUR_NEWSLETTER_ENDPOINT = LOOPS_FORM_ENDPOINT;

  var MESSAGES = {
    success: 'You’re in. Watch your inbox for new agents and articles.',
    invalid: 'Please enter a valid email address.',
    limited: 'Too many tries from this connection. Please wait a minute and try again.',
    error: 'Something went wrong. Please try again, or email info@eldur.studio.',
    closed: 'Signups open soon. Email info@eldur.studio to be added now.'
  };

  function setStatus(form, kind) {
    var status = form.querySelector('.nl-status');
    if (!status) return;
    status.textContent = MESSAGES[kind];
    status.dataset.state = kind === 'success' ? 'success' : 'error';
  }

  function track(name) {
    if (window.fathom && typeof window.fathom.trackEvent === 'function') window.fathom.trackEvent(name);
  }

  document.addEventListener('submit', function (event) {
    var form = event.target.closest('form[data-newsletter]');
    if (!form) return;
    event.preventDefault();

    var input = form.querySelector('input[type="email"]');
    var button = form.querySelector('button[type="submit"]');
    var email = (input.value || '').trim();
    if (!input.checkValidity() || !email) { setStatus(form, 'invalid'); input.focus(); return; }
    if (!LOOPS_FORM_ENDPOINT) { setStatus(form, 'closed'); return; }

    var body = 'email=' + encodeURIComponent(email) +
      '&source=' + encodeURIComponent(form.dataset.source || 'website') +
      '&userGroup=' + encodeURIComponent('Website newsletter');

    button.disabled = true;
    fetch(LOOPS_FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body
    }).then(function (response) {
      if (response.status === 429) return { success: false, limited: true };
      return response.json().catch(function () { return { success: response.ok }; });
    }).then(function (data) {
      if (data && data.success) {
        form.reset();
        setStatus(form, 'success');
        track('newsletter-signup');
      } else {
        setStatus(form, data && data.limited ? 'limited' : 'error');
      }
    }).catch(function () {
      setStatus(form, 'error');
    }).then(function () {
      button.disabled = false;
    });
  });
})();
