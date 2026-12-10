/* ==========================================================================
   presentation.js — Horaires d'ouverture
   Surligne le jour actuel dans le tableau et indique si la bibliothèque
   est ouverte en ce moment.
   ========================================================================== */

(function () {
  'use strict';
  window.Components = window.Components || {};

  // Heures d'ouverture par jour (0 = dimanche … 6 = samedi), null = fermé
  const HOURS = {
    0: null,
    1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18],
    6: [9, 13]
  };

  window.Components.presentation = {
    init: function (root) {
      const now = new Date();
      const day = now.getDay();
      const hour = now.getHours() + now.getMinutes() / 60;

      // 1. Repérer la ligne du jour
      root.querySelectorAll('.presentation__row').forEach(function (row) {
        const days = row.dataset.days.split(',').map(Number);
        if (days.indexOf(day) !== -1) {
          row.classList.add('presentation__row--today');
          const label = document.createElement('span');
          label.className = 'presentation__today';
          label.textContent = "aujourd'hui";
          row.querySelector('th').appendChild(label);
        }
      });

      // 2. Ouvert ou fermé maintenant ?
      const slot = HOURS[day];
      const isOpen = Boolean(slot) && hour >= slot[0] && hour < slot[1];
      const status = root.querySelector('.presentation__status');
      status.textContent = isOpen
        ? 'Ouvert en ce moment — fermeture à ' + slot[1] + 'h'
        : 'Fermé en ce moment';
      status.classList.add(isOpen ? 'presentation__status--open' : 'presentation__status--closed');
    }
  };
})();
