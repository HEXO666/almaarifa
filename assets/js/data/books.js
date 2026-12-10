/* ==========================================================================
   books.js — Données du catalogue (provisoires)
   Pour l'instant, les livres sont écrits dans un tableau JavaScript.
   Plus tard, ils viendront de la base MySQL via des fichiers PHP.

   Les composants n'accèdent JAMAIS directement au tableau : ils passent par
   l'objet BooksAPI. Toutes ses fonctions renvoient une Promesse, comme le
   ferait fetch(). Le jour où le PHP sera prêt, on ne modifiera que ce
   fichier (voir les commentaires « Version PHP ») : les composants ne
   changeront pas.
   ========================================================================== */

(function () {
  'use strict';

  // Liste des livres : { reference, titre, auteur, categorie, disponible }
  const BOOKS = [
    { reference: 'LIV-001', titre: 'Les Misérables', auteur: 'Victor Hugo', categorie: 'Roman classique', disponible: true },
    { reference: 'LIV-002', titre: "L'Étranger", auteur: 'Albert Camus', categorie: 'Roman', disponible: true },
    { reference: 'LIV-003', titre: 'Le Petit Prince', auteur: 'Antoine de Saint-Exupéry', categorie: 'Jeunesse', disponible: false },
    { reference: 'LIV-004', titre: 'Madame Bovary', auteur: 'Gustave Flaubert', categorie: 'Roman classique', disponible: true },
    { reference: 'LIV-005', titre: 'Le Rouge et le Noir', auteur: 'Stendhal', categorie: 'Roman classique', disponible: false },
    { reference: 'LIV-006', titre: 'Germinal', auteur: 'Émile Zola', categorie: 'Roman naturaliste', disponible: true },
    { reference: 'LIV-007', titre: 'Les Fleurs du mal', auteur: 'Charles Baudelaire', categorie: 'Poésie', disponible: true },
    { reference: 'LIV-008', titre: 'Candide', auteur: 'Voltaire', categorie: 'Conte philosophique', disponible: false },
    { reference: 'LIV-009', titre: 'La Boîte à merveilles', auteur: 'Ahmed Sefrioui', categorie: 'Littérature marocaine', disponible: true },
    { reference: 'LIV-010', titre: 'Le Fils du pauvre', auteur: 'Mouloud Feraoun', categorie: 'Littérature maghrébine', disponible: false },
    { reference: 'LIV-011', titre: 'Une brève histoire du temps', auteur: 'Stephen Hawking', categorie: 'Sciences', disponible: true },
    { reference: 'LIV-012', titre: 'La Muqaddima', auteur: 'Ibn Khaldoun', categorie: 'Histoire', disponible: true },
    { reference: 'LIV-013', titre: "L'Origine des espèces", auteur: 'Charles Darwin', categorie: 'Sciences', disponible: true },
    { reference: 'LIV-014', titre: 'Contes du chat perché', auteur: 'Marcel Aymé', categorie: 'Jeunesse', disponible: true }
  ];

  /**
   * Met un texte « à plat » pour comparer sans tenir compte
   * des majuscules ni des accents : « Émile » → « emile ».
   */
  function normalize(text) {
    return String(text)
      .normalize('NFD')                  // sépare les lettres de leurs accents
      .replace(/[̀-ͯ]/g, '')   // supprime les accents
      .replace(/[’`]/g, "'")             // apostrophe typographique → simple
      .toLowerCase()
      .trim();
  }

  window.BooksAPI = {
    normalize: normalize,

    /** Tous les livres.
     *  Version PHP : return fetch('api/livres.php').then(r => r.json()); */
    getAll: function () {
      return Promise.resolve(BOOKS.slice());
    },

    /** Livres dont le titre OU l'auteur contient la recherche.
     *  Version PHP : return fetch('api/livres.php?q=' + encodeURIComponent(query)).then(r => r.json()); */
    search: function (query) {
      const q = normalize(query || '');
      if (!q) {
        return this.getAll();
      }
      return Promise.resolve(BOOKS.filter(function (book) {
        return normalize(book.titre).includes(q) || normalize(book.auteur).includes(q);
      }));
    },

    /** Un livre par sa référence (ex. « LIV-003 »), ou null s'il n'existe pas.
     *  Version PHP : return fetch('api/livre.php?ref=' + encodeURIComponent(ref)).then(r => r.json()); */
    getByReference: function (reference) {
      const ref = String(reference).trim().toUpperCase();
      const book = BOOKS.find(function (b) { return b.reference === ref; });
      return Promise.resolve(book || null);
    }
  };
})();
