/* ==========================================================================
   hero.js — Bandeau d'accueil
   - construit l'étagère décorative (toujours la même, grâce à un générateur
     pseudo-aléatoire « à graine ») ;
   - pendant la saisie, émet l'événement « books:search » (l'aperçu du
     catalogue de l'accueil se filtre en direct) ;
   - à la validation, redirige vers catalogue.html?q=...
   ========================================================================== */

(function () {
  'use strict';
  window.Components = window.Components || {};

  const BOOKS_ON_SHELF = 46;

  /** Petit générateur pseudo-aléatoire : même graine → même suite de nombres. */
  function seededRandom(seed) {
    return function () {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
  }

  function pick(random, max) {
    return 1 + Math.floor(random() * max);
  }

  function buildShelf(container) {
    const random = seededRandom(11);
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < BOOKS_ON_SHELF; i++) {
      const book = document.createElement('span');
      book.className = 'hero__book';
      book.classList.add(
        'hero__book--c' + pick(random, 8),
        'hero__book--h' + pick(random, 5),
        'hero__book--w' + pick(random, 3)
      );
      if (random() < 0.45) book.classList.add('hero__book--banded');
      if (random() < 0.05) book.classList.add('hero__book--lean');
      fragment.appendChild(book);
    }
    container.appendChild(fragment);
  }

  window.Components.hero = {
    init: function (root) {
      const form = root.querySelector('.hero__search');
      const input = root.querySelector('.hero__input');

      buildShelf(root.querySelector('.hero__books'));

      // Recherche en direct : on prévient les autres composants
      input.addEventListener('input', function () {
        document.dispatchEvent(new CustomEvent('books:search', {
          detail: { query: input.value }
        }));
      });

      // Validation : direction le catalogue complet
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const query = input.value.trim();
        window.location.href = query
          ? 'catalogue.html?q=' + encodeURIComponent(query)
          : 'catalogue.html';
      });
    }
  };
})();
