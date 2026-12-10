/* ==========================================================================
   footer.js — Pied de page
   - affiche l'année en cours dans le copyright ;
   - signale le lien de la page courante (aria-current).
   ========================================================================== */

(function () {
  'use strict';
  window.Components = window.Components || {};

  window.Components.footer = {
    init: function (root) {
      root.querySelector('.footer__year').textContent = new Date().getFullYear();

      const page = window.Loader.currentPage();
      root.querySelectorAll('.footer__link[data-page]').forEach(function (link) {
        if (link.dataset.page === page) {
          link.setAttribute('aria-current', 'page');
        }
      });
    }
  };
})();
