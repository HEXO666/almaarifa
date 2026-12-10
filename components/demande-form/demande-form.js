/* ==========================================================================
   demande-form.js — Formulaire de demande d'emprunt
   1. Vérifie chaque champ (message sous le champ + bordure rouge) ;
      les erreurs disparaissent pendant que l'utilisateur corrige.
   2. Si tout est valide, cherche le livre avec checkBook(reference)
      et affiche UN message : disponible / indisponible / introuvable.
   3. Pré-remplit la référence depuis l'adresse : demande.html?ref=LIV-003
   ========================================================================== */

(function () {
  'use strict';
  window.Components = window.Components || {};

  // --- Expressions régulières de validation ---
  const NAME_PATTERN = /^[\p{L}\s'’-]+$/u;              // lettres (accentuées comprises), espaces, tirets, apostrophes
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/; // texte@texte.domaine
  const REFERENCE_PATTERN = /^LIV-\d{3}$/i;              // LIV- suivi de 3 chiffres

  // Chaque fonction renvoie le message d'erreur, ou '' si la valeur est correcte
  const VALIDATORS = {
    nom: function (value) {
      const v = value.trim();
      if (!v) return 'Veuillez saisir votre nom.';
      if (!NAME_PATTERN.test(v)) return 'Le nom ne peut contenir que des lettres, des espaces, des tirets et des apostrophes.';
      if (v.replace(/\s/g, '').length < 3) return 'Le nom doit contenir au moins 3 caractères.';
      return '';
    },
    email: function (value) {
      const v = value.trim();
      if (!v) return 'Veuillez saisir votre adresse e-mail.';
      if (!EMAIL_PATTERN.test(v)) return 'Adresse e-mail invalide (ex. nom@exemple.ma).';
      return '';
    },
    reference: function (value) {
      const v = value.trim();
      if (!v) return 'Veuillez saisir la référence du livre.';
      if (!REFERENCE_PATTERN.test(v)) return 'Format attendu : LIV- suivi de 3 chiffres (ex. LIV-001).';
      return '';
    }
  };

  /**
   * Vérifie si un livre existe et s'il est disponible.
   * C'est la SEULE fonction à modifier lors du passage au PHP :
   *
   *   return fetch('api/verifier-livre.php?ref=' + encodeURIComponent(reference))
   *     .then(function (r) { return r.json(); });
   *
   * @param {string} reference ex. « LIV-003 »
   * @returns {Promise<{statut: 'disponible'|'indisponible'|'introuvable', reference: string, livre?: object}>}
   */
  function checkBook(reference) {
    return window.BooksAPI.getByReference(reference).then(function (book) {
      if (!book) {
        return { statut: 'introuvable', reference: reference };
      }
      return {
        statut: book.disponible ? 'disponible' : 'indisponible',
        reference: reference,
        livre: book
      };
    });
  }

  // Message à afficher pour chaque résultat de checkBook()
  const MESSAGES = {
    disponible: function (r) {
      return { type: 'success', titre: 'Demande enregistrée.', texte: 'Votre demande pour « ' + r.livre.titre + ' » a bien été reçue.' };
    },
    indisponible: function (r) {
      return { type: 'warning', titre: 'Livre indisponible.', texte: 'Le livre « ' + r.livre.titre + ' » est actuellement indisponible.' };
    },
    introuvable: function (r) {
      return { type: 'error', titre: 'Référence introuvable.', texte: 'Aucun livre ne correspond à la référence ' + r.reference + '.' };
    }
  };

  function init(root) {
    const section = root.querySelector('.demande-form');
    const form = root.querySelector('.demande-form__form');
    const submit = root.querySelector('.demande-form__submit');
    const result = root.querySelector('.demande-form__result');
    const fields = Object.keys(VALIDATORS).map(function (name) { return form.elements[name]; });
    const referenceInput = form.elements.reference;

    // Variante compacte (accueil) : on retire l'introduction
    if ('compact' in root.dataset) {
      section.classList.add('demande-form--compact');
      section.classList.remove('section');
      root.querySelector('.demande-form__intro').remove();
    }

    // --- Affichage des erreurs ---
    function setError(input, message) {
      const errorBox = root.querySelector('#' + input.getAttribute('aria-describedby'));
      errorBox.textContent = message;
      input.classList.toggle('demande-form__input--invalid', Boolean(message));
      if (message) {
        input.setAttribute('aria-invalid', 'true');
      } else {
        input.removeAttribute('aria-invalid');
      }
    }

    function validate(input) {
      const message = VALIDATORS[input.name](input.value);
      setError(input, message);
      return !message;
    }

    function normalizeReference() {
      referenceInput.value = referenceInput.value.trim().toUpperCase();
    }

    // --- Affichage du résultat (construit avec le DOM, sans innerHTML) ---
    function showResult(message) {
      const box = document.createElement('p');
      box.className = 'alert alert--' + message.type;
      const strong = document.createElement('strong');
      strong.textContent = message.titre;
      box.append(strong, ' ' + message.texte);
      result.replaceChildren(box);
    }

    // --- Événements des champs ---
    fields.forEach(function (input) {
      // Pendant la correction : on revérifie un champ déjà signalé en erreur
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true') validate(input);
        result.replaceChildren(); // l'ancien résultat n'est plus d'actualité
      });
      // En quittant un champ rempli : on le vérifie
      input.addEventListener('blur', function () {
        if (input === referenceInput) normalizeReference();
        if (input.value.trim()) validate(input);
      });
    });

    // --- Envoi ---
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      result.replaceChildren();
      normalizeReference();

      // map() (et non every()) pour afficher les erreurs de TOUS les champs
      const valid = fields.map(validate).every(Boolean);
      if (!valid) {
        form.querySelector('[aria-invalid="true"]').focus();
        return;
      }

      submit.disabled = true;
      submit.textContent = 'Vérification…';

      checkBook(referenceInput.value)
        .then(function (response) {
          showResult(MESSAGES[response.statut](response));
        })
        .catch(function () {
          showResult({ type: 'error', titre: 'Erreur.', texte: 'La vérification a échoué. Veuillez réessayer.' });
        })
        .finally(function () {
          submit.disabled = false;
          submit.textContent = 'Envoyer la demande';
        });
    });

    // --- Pré-remplissage : demande.html?ref=LIV-003 ---
    const refFromUrl = new URLSearchParams(window.location.search).get('ref');
    if (refFromUrl) {
      referenceInput.value = refFromUrl.trim().toUpperCase();
      validate(referenceInput);
    }
  }

  window.Components['demande-form'] = {
    init: init,
    checkBook: checkBook // exposée pour pouvoir la tester depuis la console
  };
})();
