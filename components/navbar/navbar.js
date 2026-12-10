/* ==========================================================================
   navbar.js — Comportement du menu
   - met en évidence le lien de la page courante (aria-current="page") ;
   - ouvre / ferme le menu mobile (bouton burger, touche Échap, clic sur un lien).
   ========================================================================== */

(function () {
  'use strict';
  window.Components = window.Components || {};

  window.Components.navbar = {
    init: function (root) {
      const header = root.querySelector('.navbar');
      const toggle = root.querySelector('.navbar__toggle');
      const page = window.Loader.currentPage();

      // 1. Lien actif selon la page
      root.querySelectorAll('.navbar__link').forEach(function (link) {
        if (link.dataset.page === page) {
          link.classList.add('navbar__link--active');
          link.setAttribute('aria-current', 'page');
        }
      });

      // 2. Menu mobile
      function setOpen(open) {
        header.classList.toggle('navbar--open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      }

      toggle.addEventListener('click', function () {
        setOpen(toggle.getAttribute('aria-expanded') !== 'true');
      });

      root.querySelectorAll('.navbar__link').forEach(function (link) {
        link.addEventListener('click', function () { setOpen(false); });
      });

      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && header.classList.contains('navbar--open')) {
          setOpen(false);
          toggle.focus();
        }
      });
    }
  };
})();
