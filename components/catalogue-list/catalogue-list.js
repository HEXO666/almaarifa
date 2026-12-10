/* ==========================================================================
   catalogue-list.js — Liste complète des livres
   - affiche tous les livres avec le composant book-card ;
   - écoute « books:search » et se redessine à chaque frappe ;
   - émet « books:results » ({ query, count, total }) pour que la
     recherche puisse afficher le nombre de résultats.
   Les deux composants ne se connaissent pas : ils ne partagent que des événements.
   ========================================================================== */

(function () {
  'use strict';
  window.Components = window.Components || {};

  window.Components['catalogue-list'] = {
    init: function (root) {
      const grid = root.querySelector('.catalogue-list__grid');
      const ready = Promise.all([window.Loader.load('book-card'), window.BooksAPI.getAll()]);
      let lastQuery = '';

      function render(books, cardModule) {
        const fragment = document.createDocumentFragment();
        books.forEach(function (book) {
          const item = document.createElement('li');
          item.className = 'catalogue-list__item';
          item.appendChild(cardModule.create(book));
          fragment.appendChild(item);
        });
        grid.replaceChildren(fragment);
        grid.setAttribute('aria-busy', 'false');
      }

      function update(query) {
        lastQuery = query;
        ready.then(function (loaded) {
          return window.BooksAPI.search(query).then(function (books) {
            if (query !== lastQuery) return; // une saisie plus récente a déjà pris la main
            render(books, loaded[0].module);
            document.dispatchEvent(new CustomEvent('books:results', {
              detail: { query: query, count: books.length, total: loaded[1].length }
            }));
          });
        });
      }

      document.addEventListener('books:search', function (event) {
        update(event.detail.query);
      });

      update('');
    }
  };
})();
