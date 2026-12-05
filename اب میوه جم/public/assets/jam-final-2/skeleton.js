(() => {
  const page = document.documentElement;
  const imageSelector = 'img[data-skeleton-image]';
  const finishPage = () => {
    page.classList.remove('is-page-loading');
    page.removeAttribute('aria-busy');
  };
  const settleImage = ({ target }) => {
    if (target instanceof HTMLImageElement && target.matches(imageSelector)) {
      target.toggleAttribute('data-skeleton-settled', true);
    }
  };

  page.classList.add('has-skeleton', 'is-page-loading');
  page.setAttribute('aria-busy', 'true');
  document.addEventListener('load', settleImage, true);
  document.addEventListener('error', settleImage, true);
  document.addEventListener('focusin', finishPage, { once: true });

  // Leave the server-rendered page usable if a deferred script stalls.
  const fallback = setTimeout(finishPage, 3000);
  document.addEventListener('DOMContentLoaded', () => {
    clearTimeout(fallback);
    for (const image of document.querySelectorAll(imageSelector)) {
      image.toggleAttribute('data-skeleton-settled', image.complete && Boolean(image.getAttribute('src')));
    }
    finishPage();
  }, { once: true });

  // Product selectors and the project dialog reuse their image elements.
  new MutationObserver((records) => {
    for (const { target } of records) {
      if (target.matches(imageSelector)) {
        target.toggleAttribute('data-skeleton-settled', target.complete && Boolean(target.getAttribute('src')));
      }
    }
  }).observe(page, { subtree: true, attributes: true, attributeFilter: ['src'] });
})();
