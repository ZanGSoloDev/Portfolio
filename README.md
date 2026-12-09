# Portfolio — Tristan Létourneau

### 🌐 Visit the site: **[zangsolodev.github.io/Portfolio](https://zangsolodev.github.io/Portfolio/)**

A static portfolio site with a dark, developer-style look (plain HTML/CSS/JS, nothing to install), hosted for free on **GitHub Pages**.
Colors can be changed at the top of `assets/style.css`.

## Structure

```
index.html            ← home page (profile + project list)
project.html          ← project page (article + gallery)
assets/               ← style.css and app.js
projects/
  projects.json       ← profile + manual projects
  my-project/
    README.md         ← the project's article (Markdown)
    images/           ← the project's pictures
serve.ps1             ← local server for previewing
```

## Automatic projects from GitHub

The GitHub username is set in `projects.json` → `"profile"` → `"github"`.
**Every public repo shows up on the site automatically**, with nothing else to edit:

| On the site    | Comes from the GitHub repo                          |
|----------------|-----------------------------------------------------|
| Title          | the repo name (`my-cool-game` → My Cool Game)       |
| Description    | the repo description                                |
| Tags           | the repo's *topics*                                 |
| Engine         | guessed from topics (`unreal-engine-5`, `godot`, `unity`…) |
| Language       | the main language detected by GitHub                |
| Image          | the repo's GitHub preview image                     |
| Article        | the repo's `README.md` (including its images)       |
| Buttons        | links to the repo and to the repo's website         |

For best results, write a good `README.md` in each repo (with screenshots) and add a description and topics (on GitHub, click ⚙ next to *About*).

Options in `"profile"`:
- `"githubTopic": "portfolio"`: only show repos that have the `portfolio` topic. Leave it as `""` to show all of them.
- `"githubExclude": ["repo-to-hide"]`: repos to hide. A `<username>.github.io` repo is hidden automatically.
- `"githubIncludeForks": true`: show forks too.

**Customizing an automatic repo:** add an entry to `"projects"` with `"repo": "repo-name"`. Any fields you set there (title, cover, highlights…) override GitHub's. If you also create `projects/<slug>/README.md`, it replaces the repo's README.

Note: the public GitHub API allows 60 requests per hour per visitor. The site caches the results for 10 minutes, so that's plenty.

## Adding a project manually (without a GitHub repo)

1. Create a folder `projects/my-project/` (no spaces or accents) with a `README.md` and an `images/` folder.
2. In the README, reference images with a relative path: `![caption](images/photo.png)`.
3. Add an entry to `projects/projects.json`:

```json
{
  "slug": "my-project",
  "title": "My project",
  "description": "One sentence summarizing the project.",
  "type": "3D game",
  "duration": "3 months",
  "engine": "Godot 4",
  "role": "Programming",
  "team": "Team of 4",
  "status": "In progress",
  "tags": ["Gameplay", "AI"],
  "highlights": ["Highlight 1", "Highlight 2"],
  "date": "2026-12-08",
  "pinned": false,
  "cover": "images/photo.png",
  "gallery": [{ "src": "images/photo.png", "caption": "Caption" }],
  "links": [{ "label": "Play", "url": "https://..." }]
}
```

Only `slug`, `title` and `description` are required; other fields only show up when filled in.
`slug` must match the folder name. Projects with `"pinned": true` show first, then the rest from newest to oldest.

Name, role, bio, photo (`avatar`), resume (`cv`, e.g. `"resume.pdf"`), skills (`skills`) and links are edited in the `"profile"` section.

## Removing a project

- **GitHub repo:** add its name to `githubExclude`, make the repo private, or use `githubTopic` to only show repos you've tagged.
- **Manual project:** delete its entry in `projects.json` and its folder in `projects/`.

## Local preview

```powershell
.\serve.ps1
```

Then open http://localhost:8080. Double-clicking `index.html` won't work, because browsers block reading local files.

## Publishing

The site is served by GitHub Pages (**Settings → Pages → Deploy from a branch → `main` / `(root)`**). Every `git push` updates it within a minute or two.
