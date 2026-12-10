/* ==========================================================================
   book-card.js — Fiche réutilisable d'un livre
   Ce composant n'est pas posé directement dans les pages : les listes
   (catalogue-preview, catalogue-list) le demandent avec
   Loader.load('book-card'), puis appellent create(livre) pour chaque livre.
   ========================================================================== */

(function () {
  'use strict';
  window.Components = window.Components || {};

  const SPINE_COLORS = 6;
  let template = null; // modèle HTML préparé une seule fois

  function getTemplate(html) {
    if (!template) {
      const tpl = document.createElement('template');
      tpl.innerHTML = html.trim();
      template = tpl.content.querySelector('.book-card');
    }
    return template;
  }

  window.Components['book-card'] = {
    init: function () { /* rien à initialiser : voir create() */ },

    /**
     * Crée la fiche HTML d'un livre.
     * @param {{reference, titre, auteur, categorie, disponible}} book
     * @returns {HTMLElement}
     */
    create: function (book) {
      const card = getTemplate(this.html).cloneNode(true);

      // Couleur du dos : toujours la même pour un livre donné
      const number = parseInt(book.reference.replace(/\D/g, ''), 10) || 0;
      card.classList.add('book-card--spine-' + (number % SPINE_COLORS + 1));
      card.dataset.reference = book.reference;

      // textContent (et non innerHTML) : aucun risque d'injection de code
      card.querySelector('.book-card__ref').textContent = book.reference;
      card.querySelector('.book-card__title').textContent = book.titre;
      card.querySelector('.book-card__author').textContent = book.auteur;
      card.querySelector('.book-card__category').textContent = book.categorie;

      const badge = card.querySelector('.book-card__badge');
      badge.textContent = book.disponible ? 'Disponible' : 'Indisponible';
      badge.classList.add(book.disponible ? 'badge--available' : 'badge--unavailable');

      // Bouton « Emprunter » seulement pour les livres disponibles
      const action = card.querySelector('.book-card__action');
      if (book.disponible) {
        action.href = 'demande.html?ref=' + encodeURIComponent(book.reference);
        action.setAttribute('aria-label', 'Emprunter « ' + book.titre + ' »');
      } else {
        action.remove();
      }

      return card;
    }
  };
})();
