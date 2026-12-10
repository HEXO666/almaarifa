# Bibliothèque Al Maarifa : site web (partie front-end)

Mini-projet scolaire « Site d'une bibliothèque ». Le site aide les lecteurs à **trouver un livre**, à **vérifier sa disponibilité** et à **envoyer une demande d'emprunt**.

Le site est écrit en **HTML, CSS et JavaScript natif** (le JavaScript du navigateur) : aucun framework, aucune bibliothèque, pas de jQuery, aucun outil de compilation. La partie serveur (PHP/MySQL) sera ajoutée plus tard. Tout est organisé pour qu'on puisse la brancher facilement.

## Les 4 pages

| Page | Fichier | Composants |
|------|---------|------------|
| Accueil | `index.html` | navbar, hero, presentation, catalogue-preview, rules-teaser, cta-demande (avec demande-form), footer |
| Catalogue | `catalogue.html` | navbar, catalogue-search, catalogue-list, footer |
| Règles d'emprunt | `regles.html` | navbar, rules, footer |
| Demande d'emprunt | `demande.html` | navbar, demande-form, footer |

## Structure des dossiers

```
bibliotheque/
├── index.html, catalogue.html, regles.html, demande.html
├── assets/
│   ├── css/
│   │   ├── variables.css   → charte graphique (couleurs, polices, espacements, ombres)
│   │   └── base.css        → styles communs (reset, typo, boutons, badges, alertes)
│   ├── js/
│   │   ├── loader.js       → chargeur de composants
│   │   └── data/books.js   → données des livres + BooksAPI (remplacé plus tard par PHP)
│   └── img/favicon.svg
└── components/
    └── <nom>/  <nom>.html  <nom>.css  <nom>.js   (12 composants)
```

Chaque composant a son propre dossier et exactement 3 fichiers. Ses classes CSS commencent par son nom (méthode BEM : `.book-card__title`, `.navbar__link--active`…), ce qui évite tout conflit entre composants.

## Comment fonctionne le chargeur (`assets/js/loader.js`)

Une page ne contient que des **emplacements** :

```html
<div data-component="navbar"></div>
```

Au chargement de la page, `loader.js` :

1. trouve tous les éléments `[data-component]` ;
2. télécharge `components/navbar/navbar.html` et l'insère dans l'emplacement ;
3. ajoute **une seule fois** `components/navbar/navbar.css` dans le `<head>` ;
4. charge **une seule fois** `components/navbar/navbar.js`, qui déclare :
   ```js
   window.Components.navbar = { init(root) { /* ... */ } };
   ```
5. traite les composants **imbriqués** (ex. `demande-form` à l'intérieur de `cta-demande`) ;
6. une fois tout inséré, appelle `init(root)` de chaque composant dans l'ordre de la page, puis émet l'événement `components:ready`.

Un composant peut aussi en demander un autre par code : `Loader.load('book-card')` renvoie `{ html, module }`. Les listes du catalogue l'utilisent ainsi pour créer les fiches avec `module.create(livre)`.

Les attributs de l'emplacement servent de paramètres : `data-limit="8"` (nombre de livres affichés sur l'accueil) ou `data-compact` (formulaire sans introduction).

## Communication entre composants

Les composants ne s'appellent jamais directement. Ils communiquent par **événements** (`CustomEvent`) émis sur `document` :

| Événement | Émis par | Écouté par | Contenu |
|-----------|----------|------------|---------|
| `books:search` | catalogue-search, hero | catalogue-list, catalogue-preview | `{ query }` |
| `books:results` | catalogue-list | catalogue-search | `{ query, count, total }` |
| `components:ready` | loader.js | catalogue-search | (aucun) |

La recherche ne tient compte ni des majuscules ni des accents : « emile zola » trouve « Émile Zola ».

## Lancer le site

Le chargeur utilise `fetch()`. Le navigateur le bloque si on ouvre `index.html` par double-clic (adresse `file://`) : il faut un petit serveur local.

- **Le plus simple** : double-cliquer sur `lancer-site.bat`. Il démarre un serveur avec PHP ou Python et ouvre le site. Fermez la fenêtre noire pour arrêter ;

- **VS Code** : installer l'extension *Live Server*, faire un clic droit sur `index.html`, puis choisir **Open with Live Server** ;
- **PHP** : dans le dossier `bibliotheque/`, lancer `php -S localhost:8000`, puis ouvrir http://localhost:8000 ;
- ou, avec Python : `python -m http.server 8000`.

## Tester rapidement

- **Recherche** : sur le Catalogue, tapez `hugo`, `PRINCE` ou `emile`. La liste se met à jour à chaque frappe. Tapez `xyz` pour voir « Aucun livre trouvé ».
- **Formulaire** (`demande.html`) :
  - `LIV-001` affiche un message de réussite (livre disponible) ;
  - `LIV-003` affiche un avertissement (livre indisponible) ;
  - `LIV-999` affiche une erreur (référence introuvable) ;
  - `liv-001` est accepté et converti en majuscules.
- **Pré-remplissage** : le bouton « Emprunter » d'une fiche ouvre `demande.html?ref=LIV-00X`.

## Où brancher PHP/MySQL plus tard

Seuls deux endroits sont concernés, et les composants n'ont pas à changer :

1. **`assets/js/data/books.js`** : les fonctions de `BooksAPI` (`getAll`, `search`, `getByReference`) renvoient déjà des Promesses. Il suffira de remplacer leur contenu par un `fetch()` vers des fichiers PHP (voir les commentaires « Version PHP »), par exemple `api/livres.php?q=...`, qui exécute un `SELECT ... WHERE titre LIKE ? OR auteur LIKE ?`.
2. **`checkBook(reference)`** dans `components/demande-form/demande-form.js` : remplacer son contenu par
   ```js
   return fetch('api/verifier-livre.php?ref=' + encodeURIComponent(reference)).then(r => r.json());
   ```
   Le PHP doit renvoyer `{ "statut": "disponible" | "indisponible" | "introuvable", "reference": "...", "livre": { "titre": "..." } }`. Il faudra aussi refaire la validation des champs côté serveur, car la validation JavaScript ne suffit pas pour la sécurité.

Table MySQL suggérée : `livres(reference VARCHAR(7) PRIMARY KEY, titre, auteur, categorie, disponible BOOLEAN)` et `demandes(id, nom, email, reference, date_demande)`.

## Accessibilité

- HTML sémantique : `header`, `nav`, `main`, `section`, `footer`, `table` avec `caption`.
- Un `label` pour chaque champ et un lien « Aller au contenu ».
- Focus clavier visible, `aria-current` sur le lien de la page active.
- `aria-live` sur les résultats de recherche et les messages du formulaire.
- `aria-invalid` sur les champs en erreur.
- Contrastes vérifiés : la couleur cuir est assombrie (`--color-accent-deep`) pour le texte des boutons et des liens.
