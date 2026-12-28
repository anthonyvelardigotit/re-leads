/* Keep the existing quick-contact bar available, without covering an inquiry
   form or calculator when the visitor actually starts using it. No analytics
   calls, form interception, or changes to the desktop contact button. */
(() => {
  const bar = document.querySelector('.mobile-contact');
  const forms = Array.from(document.querySelectorAll('form'));
  if (!bar || !forms.length || !window.matchMedia) return;
  const mobile = window.matchMedia('(max-width: 600px)');
  const visible = new Set();
  let observer;

  const sync = () => {
    const active = document.activeElement;
    const editing = forms.some(form => form.contains(active));
    bar.classList.toggle('av-contact-out-of-way', mobile.matches && (visible.size > 0 || editing));
  };

  const reset = () => {
    if (observer) observer.disconnect();
    visible.clear();
    if (mobile.matches && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        });
        sync();
      }, {rootMargin: '0px 0px -72px 0px'});
      forms.forEach(form => observer.observe(form));
    }
    sync();
  };

  document.addEventListener('focusin', sync);
  document.addEventListener('focusout', () => window.requestAnimationFrame(sync));
  if (mobile.addEventListener) mobile.addEventListener('change', reset);
  else mobile.addListener(reset);
  reset();
})();
