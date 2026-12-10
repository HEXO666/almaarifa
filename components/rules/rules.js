/* ==========================================================================
   rules.js — Règlement
   Calcule, à partir de la date du jour, la date de retour d'un livre
   emprunté aujourd'hui (14 jours) et la date limite après renouvellement
   (+7 jours), pour rendre les règles concrètes.
   ========================================================================== */

(function () {
  'use strict';
  window.Components = window.Components || {};

  const LOAN_DAYS = 14;
  const RENEWAL_DAYS = 7;

  function addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  function formatDate(date) {
    return date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  window.Components.rules = {
    init: function (root) {
      const today = new Date();
      const due = addDays(today, LOAN_DAYS);
      const renewed = addDays(due, RENEWAL_DAYS);

      root.querySelector('.rules__today').textContent =
        'Exemple : un livre emprunté aujourd’hui est à rendre au plus tard le ' + formatDate(due) +
        ', ou le ' + formatDate(renewed) + ' s’il est renouvelé.';
    }
  };
})();
