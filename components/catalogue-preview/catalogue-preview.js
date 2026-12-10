/* ==========================================================================
   catalogue-preview.js — Aperçu du catalogue (accueil)
   Affiche les premiers livres (nombre réglable avec data-limit sur
   l'emplacement, 4 par défaut) grâce au composant book-card.
   Écoute « books:search » (émis par la barre de recherche du hero) pour
   filtrer l'aperçu pendant la saisie.
   ========================================================================== */

(function () {
  'use strict';
  window.Components = window.Components || {};

  window.Components['catalogue-preview'] = {
    init: function (root) {
      const limit = parseInt(root.dataset.limit, 10) || 4;
      const grid = root.querySelector('.catalogue-preview__grid');
      const count = root.querySelector('.catalogue-preview__count');
      const moreLink = root.querySelector('.catalogue-preview__link');
      const cardReady = window.Loader.load('book-card');
      let lastQuery = '';

      function render(books, query, cardModule) {
        const shown = books.slice(0, limit);
        grid.replaceChildren();
        shown.forEach(function (book) {
          const item = document.createElement('li');
          item.appendChild(cardModule.create(book));
          grid.appendChild(item);
        });

        // Compteur / message vide
        count.classList.toggle('catalogue-preview__count--empty', shown.length === 0);
        if (shown.length === 0) {
          count.textContent = 'Aucun livre trouvé pour « ' + query.trim() + ' ».';
        } else {
          count.textContent = shown.length + (shown.length > 1 ? ' livres affichés' : ' livre affiché');
        }

        // Le lien emmène vers le catalogue avec la même recherche
        if (query.trim()) {
          moreLink.href = 'catalogue.html?q=' + encodeURIComponent(query.trim());
          moreLink.textContent = 'Voir tous les résultats dans le catalogue →';
        } else {
          moreLink.href = 'catalogue.html';
          moreLink.textContent = 'Parcourir tout le catalogue →';
        }
      }

      function update(query) {
        lastQuery = query;
        Promise.all([cardReady, window.BooksAPI.search(query)]).then(function (results) {
          if (query !== lastQuery) return; // une saisie plus récente est arrivée entre-temps
          render(results[1], query, results[0].module);
        });
      }

      document.addEventListener('books:search', function (event) {
        update(event.detail.query);
      });

      update('');
    }
  };
})();
