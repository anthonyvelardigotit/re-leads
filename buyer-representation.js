(() => {
  const form = document.querySelector('[data-buyer-form]');
  if (!form) return;
  const market = form.dataset.market;
  const track = (event, extra = {}) => {
    if (window.avAnalytics) window.avAnalytics.track(event, {buyer_market: market, ...extra});
    else if (typeof window.gtag === 'function') window.gtag('event', event, {buyer_market: market, ...extra});
  };
  document.querySelectorAll('[data-buyer-action]').forEach(link => {
    link.addEventListener('click', () => {
      const request = form.querySelector('#buyer-request');
      const type = link.dataset.requestType;
      if (request && type && ['Consultation', 'Personalized MLS search', 'Specific listing review'].includes(type)) {
        request.value = type;
      }
      track('buyer_cta_click', {cta_type: link.dataset.buyerAction});
    });
  });
  // Submit to the existing Web3Forms account. Never send form values to analytics.
  // Without JS the form still submits natively to the existing thank-you page.
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    if (button.disabled) return;
    const status = document.getElementById('buyer-status');
    button.disabled = true;
    status.textContent = '';
    track('buyer_form_submit_attempt');
    try {
      const response = await fetch(form.action, {method: 'POST', body: new FormData(form), headers: {Accept: 'application/json'}});
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error('Submission not confirmed');
      // Record a conversion only after the provider confirms receipt.
      track('generate_lead', {lead_type: 'buyer_representation'});
      window.location.assign('/thankyou.html?buyer_confirmation=1');
    } catch (_) {
      status.textContent = 'We could not confirm delivery. Please try again, or call (978) 277-3435. Your details are still here.';
      button.disabled = false;
    }
  });
})();
