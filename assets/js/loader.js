/* ==========================================================================
   loader.js — Chargeur de composants (JavaScript natif, sans framework ni bibliothèque)

   Principe :
   1. Il cherche dans la page les emplacements <div data-component="nom">.
   2. Pour chacun, il télécharge components/nom/nom.html et l'insère dedans.
   3. Il ajoute une seule fois components/nom/nom.css dans le <head>.
   4. Il charge une seule fois components/nom/nom.js, qui déclare
      window.Components["nom"] = { init(root) { ... } }.
   5. Quand TOUS les composants sont en place (y compris ceux imbriqués),
      il appelle init(root) de chacun, dans l'ordre de la page, puis émet
      l'événement « components:ready » sur document.

   Un composant peut aussi en demander un autre par code :
   Loader.load('book-card') renvoie une Promesse { html, module }.
   ========================================================================== */

(function () {
  'use strict';

  const COMPONENTS_DIR = 'components/';
  window.Components = window.Components || {};

  const cache = {};          // nom → Promesse { html, module } (chaque composant n'est chargé qu'une fois)
  const loadedCss = {};      // nom → true quand la feuille de style est déjà ajoutée

  function path(name, ext) {
    return COMPONENTS_DIR + name + '/' + name + '.' + ext;
  }

  /** Ajoute la feuille de style du composant dans le <head> (une seule fois). */
  function loadCss(name) {
    if (loadedCss[name]) return;
    loadedCss[name] = true;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = path(name, 'css');
    document.head.appendChild(link);
  }

  /** Charge le fichier JS du composant (une seule fois). */
  function loadScript(name) {
    return new Promise(function (resolve, reject) {
      if (window.Components[name]) return resolve();
      const script = document.createElement('script');
      script.src = path(name, 'js');
      script.onload = resolve;
      script.onerror = function () { reject(new Error('Script introuvable : ' + script.src)); };
      document.head.appendChild(script);
    });
  }

  /** Télécharge le gabarit HTML du composant. */
  function loadHtml(name) {
    return fetch(path(name, 'html')).then(function (response) {
      if (!response.ok) throw new Error('Gabarit introuvable : ' + path(name, 'html'));
      return response.text();
    });
  }

  /** Charge les 3 fichiers d'un composant et renvoie { html, module }. */
  function load(name) {
    if (!cache[name]) {
      loadCss(name);
      cache[name] = Promise.all([loadHtml(name), loadScript(name)]).then(function (results) {
        const module = window.Components[name] || {};
        module.html = results[0]; // le gabarit reste disponible pour le composant (ex. book-card)
        return { html: results[0], module: module };
      });
    }
    return cache[name];
  }

  /** Insère un composant dans son emplacement, puis ses composants imbriqués. */
  function mount(el) {
    const name = el.dataset.component;
    el.dataset.mounted = 'true';
    return load(name)
      .then(function (result) {
        el.innerHTML = result.html;
        return mountAll(el);
      })
      .catch(function (error) {
        console.error(error);
        el.innerHTML = '';
        const message = document.createElement('p');
        message.className = 'loader-error';
        message.textContent = 'Impossible de charger le composant « ' + name + ' ». ' +
          'Ouvrez le site avec un serveur local (Live Server ou php -S localhost:8000).';
        el.appendChild(message);
      });
  }

  /** Insère tous les emplacements « directs » d'une zone (les imbriqués sont traités par leur parent). */
  function mountAll(root) {
    const owner = root === document ? null : root;
    const slots = Array.prototype.filter.call(
      root.querySelectorAll('[data-component]:not([data-mounted])'),
      function (el) { return el.parentElement.closest('[data-component]') === owner; }
    );
    return Promise.all(slots.map(mount));
  }

  /** Nom de la page courante : « index », « catalogue », « regles » ou « demande ». */
  function currentPage() {
    const file = window.location.pathname.split('/').pop() || 'index.html';
    return file.replace(/\.html?$/, '') || 'index';
  }

  /** Message unique quand le site est ouvert sans serveur local. */
  function showFileProtocolHelp() {
    const box = document.createElement('div');
    box.className = 'loader-error loader-error--page';
    box.setAttribute('role', 'alert');

    const title = document.createElement('h1');
    title.textContent = 'Le site doit être ouvert avec un serveur local';

    const intro = document.createElement('p');
    intro.textContent = 'Vous avez ouvert le fichier directement (adresse « file:// »). ' +
      'Par sécurité, le navigateur interdit alors de charger les composants. Choisissez une solution :';

    const list = document.createElement('ol');
    [
      'Double-cliquez sur « lancer-site.bat » dans le dossier bibliotheque (PHP ou Python nécessaire).',
      'VS Code : clic droit sur index.html → « Open with Live Server ».',
      'Terminal dans le dossier bibliotheque : php -S localhost:8000 puis ouvrez http://localhost:8000'
    ].forEach(function (text) {
      const item = document.createElement('li');
      item.textContent = text;
      list.appendChild(item);
    });

    box.append(title, intro, list);
    document.body.replaceChildren(box);
  }

  /** Démarrage : tout insérer, puis initialiser chaque composant dans l'ordre de la page. */
  function start() {
    // Ouvert par double-clic (adresse file://) : le navigateur interdit fetch()
    // sur les fichiers locaux. On affiche une seule explication claire.
    if (window.location.protocol === 'file:') {
      showFileProtocolHelp();
      return Promise.resolve();
    }
    return mountAll(document).then(function () {
      document.querySelectorAll('[data-component]').forEach(function (el) {
        const module = window.Components[el.dataset.component];
        if (module && typeof module.init === 'function' && el.querySelector(':scope > :not(.loader-error)')) {
          try {
            module.init(el);
          } catch (error) {
            console.error('Erreur dans le composant « ' + el.dataset.component + ' » :', error);
          }
        }
      });
      document.dispatchEvent(new CustomEvent('components:ready'));
    });
  }

  window.Loader = { load: load, start: start, currentPage: currentPage };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
