/* ==========================================================================
   catalogue-search.js — Recherche en direct dans le catalogue
   - à chaque frappe, émet « books:search » avec le texte saisi ;
   - écoute « books:results » (émis par catalogue-list) pour afficher
     le nombre de résultats ou « Aucun livre trouvé » ;
   - lit la recherche venue de l'accueil (catalogue.html?q=...) et garde
     l'adresse à jour pour pouvoir partager le lien.
   La comparaison ignore majuscules et accents (voir BooksAPI.normalize).
   ========================================================================== */

(function () {
  'use strict';
  window.Components = window.Components || {};

  window.Components['catalogue-search'] = {
    init: function (root) {
      const form = root.querySelector('.catalogue-search__form');
      const input = root.querySelector('.catalogue-search__input');
      const clearButton = root.querySelector('.catalogue-search__clear');
      const status = root.querySelector('.catalogue-search__status');

      function updateUrl(query) {
        const url = new URL(window.location.href);
        if (query) {
          url.searchParams.set('q', query);
        } else {
          url.searchParams.delete('q');
        }
        window.history.replaceState(null, '', url);
      }

      function emitSearch() {
        clearButton.hidden = input.value === '';
        updateUrl(input.value.trim());
        document.dispatchEvent(new CustomEvent('books:search', {
          detail: { query: input.value }
        }));
      }

      input.addEventListener('input', emitSearch);

      // La touche Entrée ne recharge pas la page : la liste est déjà à jour
      form.addEventListener('submit', function (event) {
        event.preventDefault();
      });

      clearButton.addEventListener('click', function () {
        input.value = '';
        emitSearch();
        input.focus();
      });

      // Réponse de la liste : nombre de livres trouvés
      document.addEventListener('books:results', function (event) {
        const count = event.detail.count;
        const total = event.detail.total;
        const query = event.detail.query.trim();

        status.classList.toggle('catalogue-search__status--empty', count === 0);
        if (count === 0) {
          status.textContent = 'Aucun livre trouvé pour « ' + query + ' ». Vérifiez l’orthographe ou essayez un autre auteur.';
        } else if (query) {
          status.textContent = count + (count > 1 ? ' livres trouvés' : ' livre trouvé') + ' sur ' + total + '.';
        } else {
          status.textContent = total + ' livres dans le catalogue.';
        }
      });

      // Quand tous les composants sont prêts : recherche reçue dans l'adresse
      document.addEventListener('components:ready', function () {
        const query = new URLSearchParams(window.location.search).get('q');
        if (query) {
          input.value = query;
          emitSearch();
        }
      }, { once: true });
    }
  };
})();
