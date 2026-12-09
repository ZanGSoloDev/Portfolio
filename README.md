# Portfolio — Tristan Létourneau

### 🌐 Voir le site : **[zangsolodev.github.io/Portfolio](https://zangsolodev.github.io/Portfolio/)**

Site portfolio statique au style sombre « programmeur » (HTML/CSS/JS, aucune installation requise), hébergé gratuitement sur **GitHub Pages**.
Les couleurs se changent en haut de `assets/style.css`.

## Structure

```
index.html            ← page d'accueil (profil + liste des projets)
projet.html           ← page d'un projet (galerie + article)
assets/               ← style.css et app.js
projets/
  projects.json       ← ton profil + la liste des projets
  mon-projet/
    README.md         ← l'article du projet (Markdown)
    images/           ← les photos du projet
serve.ps1             ← serveur local pour prévisualiser
```

## Projets automatiques depuis GitHub

Mets ton pseudo GitHub dans `projects.json` → `"profile"` → `"github": "ton-pseudo"`.
Ensuite, **chaque repo public que tu crées apparaît automatiquement** sur le site, sans rien modifier :

| Sur le site          | Vient de ton repo GitHub                          |
|----------------------|---------------------------------------------------|
| Titre                | le nom du repo (`mon-super-jeu` → Mon Super Jeu)  |
| Description          | la description du repo                            |
| Tags                 | les *topics* du repo                              |
| Langage              | le langage principal détecté par GitHub           |
| Image                | l'image d'aperçu GitHub du repo                   |
| Article              | le `README.md` du repo (ses images aussi)         |
| Boutons              | lien vers le repo et vers le site web du repo     |

Pour que ça rende bien, écris un bon `README.md` dans tes repos, avec des captures d'écran, et ajoute une description et des topics (sur GitHub, clique la roue ⚙ à côté de *About*).

Options dans `"profile"` :
- `"githubTopic": "portfolio"` : n'affiche que les repos qui ont le topic `portfolio`. Laisse `""` pour tous les afficher.
- `"githubExclude": ["repo-a-cacher"]` : repos à ne pas afficher. Ton repo `ton-pseudo.github.io` est déjà caché automatiquement.
- `"githubIncludeForks": true` : affiche aussi les forks.

**Personnaliser un repo automatique :** ajoute une entrée dans `"projects"` avec `"repo": "nom-du-repo"`. Les champs que tu y mets (titre, cover, highlights…) remplacent ceux de GitHub. Si tu crées aussi `projets/<slug>/README.md`, il remplace le README du repo.

Note : l'API GitHub publique permet 60 requêtes par heure par visiteur. Le site garde les résultats en mémoire 10 minutes, donc c'est largement suffisant.

## Ajouter un projet à la main (sans repo GitHub)

1. Crée un dossier `projets/mon-projet/` (sans espaces ni accents) avec un `README.md` et un dossier `images/`.
2. Dans le README, mets les images avec un chemin relatif : `![légende](images/photo.png)`.
3. Ajoute une entrée dans `projets/projects.json` :

```json
{
  "slug": "mon-projet",
  "title": "Mon projet",
  "description": "Une phrase qui résume le projet.",
  "type": "Jeu 3D",
  "duration": "3 mois",
  "engine": "Godot 4",
  "role": "Programmation",
  "team": "Équipe de 4",
  "status": "En cours",
  "tags": ["Gameplay", "IA"],
  "highlights": ["Point fort 1", "Point fort 2"],
  "date": "2026-12-08",
  "pinned": false,
  "cover": "images/photo.png",
  "gallery": [{ "src": "images/photo.png", "caption": "Légende" }],
  "links": [{ "label": "Jouer", "url": "https://..." }]
}
```

Seuls `slug`, `title` et `description` sont obligatoires : les autres champs n'apparaissent que si tu les remplis.
`slug` doit avoir le même nom que le dossier. Les projets `"pinned": true` s'affichent en premier, puis les autres du plus récent au plus ancien.

Ton nom, ton rôle, ta bio, ta photo (`avatar`), ton CV (`cv`, ex. `"cv.pdf"`), tes compétences (`skills`) et tes liens se modifient dans la section `"profile"`.

## Prévisualiser en local

```powershell
.\serve.ps1
```

Ouvre ensuite http://localhost:8080. Si tu double-cliques simplement sur `index.html`, le site ne marchera pas, parce que le navigateur bloque la lecture des fichiers locaux.

## Mettre en ligne sur GitHub Pages

1. Crée un repo **public** sur GitHub. Si tu le nommes `ton-pseudo.github.io`, le site sera à `https://ton-pseudo.github.io`.
2. Envoie le contenu de ce dossier dans le repo :
   ```powershell
   git init
   git add .
   git commit -m "Premier commit du portfolio"
   git branch -M main
   git remote add origin https://github.com/ZanGSoloDev/Portfolio.git
   git push -u origin main
   ```
3. Sur GitHub, va dans **Settings → Pages**, puis choisis **Deploy from a branch**, la branche `main` et le dossier `/ (root)`.
4. Après une minute environ, le site est en ligne. À chaque `git push`, il se met à jour.
