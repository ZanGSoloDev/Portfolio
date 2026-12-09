/* Portfolio — all content comes from projects/projects.json, public GitHub repos, and each project's README.md. */
const Portfolio = (() => {
  const DATA_URL = 'projects/projects.json';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const year = (d) => (d ? String(d).slice(0, 4) : '');
  const fmtDate = (d) => {
    if (!d) return '';
    const date = new Date(d + 'T00:00:00');
    return isNaN(date) ? esc(d) : date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  };

  const tagList = (tags = [], main) => (tags.length || main)
    ? `<div class="tags">${tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}${main ? `<span class="tag main">${esc(main)}</span>` : ''}</div>` : '';

  // Brand logo picked from the link's domain (icons from Simple Icons)
  const ICONS = [
    [/(^|\.)github\.com$/, 'github'], [/(^|\.)linkedin\.com$/, 'linkedin'], [/(^|\.)itch\.io$/, 'itchdotio'],
    [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'], [/(^|\.)artstation\.com$/, 'artstation'],
    [/(^|\.)(x|twitter)\.com$/, 'x'], [/(^|\.)(discord\.gg|discord\.com)$/, 'discord'],
    [/(^|\.)(steampowered|steamcommunity)\.com$/, 'steam'], [/(^|\.)gitlab\.com$/, 'gitlab'],
  ];
  const iconFor = (url) => {
    try {
      const host = new URL(url).hostname;
      const hit = ICONS.find(([re]) => re.test(host));
      return hit ? `<span class="icon" style="--icon:url('https://cdn.jsdelivr.net/npm/simple-icons@13/icons/${hit[1]}.svg')"></span>` : '';
    } catch { return ''; }
  };

  const linkBtns = (links = [], cls = 'btn-ghost') => links.map((l) =>
    `<a class="btn ${cls}" href="${esc(l.url)}" target="_blank" rel="noopener">${iconFor(l.url)}${esc(l.label)} ↗</a>`).join('');

  // Image path: full URLs are kept as-is, otherwise relative to the project's folder
  const assetUrl = (proj, path) => (/^https?:/i.test(path) ? path : `projects/${proj.slug}/${path}`);

  /* ---------- Public GitHub repos → automatic projects ---------- */
  async function fetchRepos(user) {
    const key = `gh-repos:${user}`;
    try {
      const cached = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (cached && Date.now() - cached.t < 10 * 60 * 1000) return cached.repos; // 10 min cache
    } catch { /* ignore */ }
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed`,
      { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const repos = (await res.json()).map((r) => ({
      name: r.name, owner: r.owner.login, description: r.description, language: r.language,
      topics: r.topics || [], pushed: r.pushed_at, created: r.created_at, url: r.html_url,
      homepage: r.homepage, fork: r.fork, archived: r.archived, stars: r.stargazers_count,
      branch: r.default_branch,
    }));
    try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), repos })); } catch { /* ignore */ }
    return repos;
  }

  // Engine guessed from the repo's topics (GitHub only detects the language)
  const ENGINES = [
    [/^(unreal-engine-5|ue5|unreal5)$/, 'Unreal Engine 5'], [/^(unreal-engine-4|ue4)$/, 'Unreal Engine 4'],
    [/^(unreal|unreal-engine|unrealengine)$/, 'Unreal Engine'], [/^godot-?4$/, 'Godot 4'],
    [/^(godot|godot-engine|godotengine)$/, 'Godot'], [/^unity3d$|^unity$/, 'Unity'],
    [/^gamemaker/, 'GameMaker'], [/^bevy$/, 'Bevy'], [/^love2d$/, 'LÖVE'], [/^pygame$/, 'Pygame'],
  ];
  function engineFromTopics(topics = []) {
    for (const [re, name] of ENGINES) if (topics.some((t) => re.test(t))) return name;
    return '';
  }

  // The template applied to every GitHub repo that has no entry in projects.json
  function repoToProject(r) {
    const title = r.name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const links = [{ label: 'Source code', url: r.url }];
    if (r.homepage) links.unshift({ label: 'View project', url: r.homepage });
    return {
      slug: r.name,
      title,
      description: r.description || 'Project published on GitHub.',
      type: 'GitHub repo',
      engine: engineFromTopics(r.topics),
      language: r.language || '',
      status: r.archived ? 'Archived' : '',
      // Engine topics are already shown as the engine tag, so don't repeat them
      tags: r.topics.filter((t) => t !== 'portfolio' && !ENGINES.some(([re]) => re.test(t))),
      date: (r.pushed || r.created || '').slice(0, 10),
      cover: `https://opengraph.githubassets.com/1/${r.owner}/${r.name}`,
      links,
      stars: r.stars,
      github: { ...r, auto: true },
    };
  }

  async function githubProjects(p, manual) {
    const user = (p.github || '').trim();
    if (!user) return [];
    let repos;
    try { repos = await fetchRepos(user); } catch (e) { console.warn('Could not load GitHub repos:', e); return []; }
    const exclude = new Set([`${user}.github.io`, ...(p.githubExclude || [])].map((s) => s.toLowerCase()));
    const out = [];
    for (const r of repos) {
      if (r.fork && !p.githubIncludeForks) continue;
      if (exclude.has(r.name.toLowerCase())) continue;
      if (p.githubTopic && !r.topics.includes(p.githubTopic)) continue;
      // If a manual entry exists for this repo, fill it in instead of creating a new one
      const m = manual.find((x) => (x.repo || x.slug).toLowerCase() === r.name.toLowerCase());
      if (m) {
        m.github = r;
        m.description ||= r.description;
        m.date ||= (r.pushed || '').slice(0, 10);
        m.language ||= r.language;
        m.engine ||= engineFromTopics(r.topics);
        m.links ||= [];
        if (!m.links.some((l) => l.url === r.url)) m.links.push({ label: 'Source code', url: r.url });
        continue;
      }
      out.push(repoToProject(r));
    }
    return out;
  }

  async function load() {
    const res = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Could not read ${DATA_URL} (${res.status})`);
    const data = await res.json();
    data.profile = data.profile || {};
    const manual = data.projects || [];
    const auto = await githubProjects(data.profile, manual);
    data.projects = [...manual, ...auto].sort((a, b) =>
      (b.pinned === true) - (a.pinned === true) || String(b.date || '').localeCompare(String(a.date || '')));
    return data;
  }

  function common(p) {
    const handle = p.handle || (p.name || 'portfolio').toLowerCase().replace(/\s+/g, '-');
    document.getElementById('brand').textContent = handle;
    const mail = p.email ? `<a class="btn btn-primary" href="mailto:${esc(p.email)}">✉ ${esc(p.email)}</a>` : '';
    document.getElementById('footer').innerHTML = `
      <p class="mono" style="color:var(--accent);font-size:14px;margin-bottom:12px">// 03. contact</p>
      <h2>Let's work together</h2>
      <p>${esc(p.contactText || 'Got a question or a project idea? Get in touch.')}</p>
      <div class="btns">${mail}${linkBtns(p.links)}</div>
      <div class="copy"><span>© ${new Date().getFullYear()} ${esc(p.name)}</span><span>handmade · HTML/CSS/JS</span></div>`;
  }

  function showError(el, err) {
    el.innerHTML = `<div class="error">error: ${esc(err.message)}<br>
      <small>// open the site with serve.ps1 or on GitHub Pages, not by double-clicking the file.</small></div>`;
  }

  /* ---------- Home page ---------- */
  async function renderHome() {
    const grid = document.getElementById('project-grid');
    let data;
    try { data = await load(); } catch (e) { return showError(grid, e); }
    const p = data.profile;
    common(p);
    document.title = p.name ? `${p.name} — Portfolio` : 'Portfolio';

    const stack = p.skills || [];
    const vcs = p.versionControl || [];
    document.getElementById('hero').innerHTML = `
      <div>
        <p class="hello">// hi, I'm</p>
        <h1>${esc(p.name)}</h1>
        ${p.role ? `<p class="role">&gt; ${esc(p.role)}${(p.engines || []).length
          ? `<br><span class="engines">// ${p.engines.map(esc).join(' · ')}</span>` : ''}</p>` : ''}
        <p class="lead">${esc(p.bio)}</p>
        <div class="btns">
          <a class="btn btn-primary" href="#projects">./view_projects.sh</a>
          ${p.cv ? `<a class="btn btn-ghost" href="${esc(p.cv)}" target="_blank" rel="noopener">resume.pdf ↓</a>` : ''}
          ${linkBtns(p.links)}
        </div>
      </div>
      <div class="terminal">
        <div class="terminal-bar"><i></i><i></i><i></i><span>bash — ${esc(p.handle || 'portfolio')}</span></div>
        <div class="terminal-body">
          <div class="cmd">whoami</div>
          ${p.avatar ? `<img class="terminal-avatar" src="${esc(p.avatar)}" alt="">` : ''}
          <div class="out">${esc(p.name)}${p.location ? ` · ${esc(p.location)}` : ''}</div>
          <div class="cmd">cat stack.txt</div>
          <div class="out">${stack.map((s) => `<span class="key">${esc(s)}</span>`).join(' · ')}</div>
          ${vcs.length ? `<div class="cmd">cat version_control.txt</div>
          <div class="out">${vcs.map((s) => `<span class="key">${esc(s)}</span>`).join(' · ')}</div>` : ''}
          <div class="cmd">ls projects/</div>
          <div class="out">${data.projects.slice(0, 5).map((x) => `<span class="str">${esc(x.slug)}/</span>`).join('&nbsp;&nbsp;')}${data.projects.length > 5 ? `&nbsp;&nbsp;<span class="muted">… +${data.projects.length - 5}</span>` : ''}</div>
          <div class="cmd"><span class="cursor">▋</span></div>
        </div>
      </div>`;

    // About
    const about = [].concat(p.about || []).map((t) => `<p>${esc(t)}</p>`).join('');
    const str = (v) => `<span class="str">"${esc(v)}"</span>`;
    // Long stack lists are split over several lines (5 items per line) so everything stays visible
    const chunks = [];
    for (let i = 0; i < stack.length; i += 5) chunks.push(stack.slice(i, i + 5).map(str).join(', '));
    const stackLines = chunks.length > 1 ? `\n    ${chunks.join(',\n    ')},\n  ` : (chunks[0] || '');
    document.getElementById('about-content').innerHTML = `
      <div class="about">
        <div><h2><span class="num">02.</span> About</h2></div>
        <div class="about-text">${about}
          <pre class="code-block"><span class="cm">// me.js</span>
<span class="kw">const</span> me = {
  <span class="key">name</span>: ${str(p.name)},${p.location ? `\n  <span class="key">location</span>: ${str(p.location)},` : ''}
  <span class="key">stack</span>: [${stackLines}],${vcs.length ? `\n  <span class="key">versionControl</span>: [${vcs.map(str).join(', ')}],` : ''}
  <span class="key">available</span>: <span class="kw">${p.available === false ? 'false' : 'true'}</span>,
};</pre>
        </div>
      </div>`;

    // Tag filters
    const tags = [...new Set(data.projects.flatMap((x) => x.tags || []))].sort();
    const filters = document.getElementById('filters');
    let current = '';
    filters.innerHTML = ['', ...tags].map((t) =>
      `<button class="chip${t ? '' : ' active'}" data-tag="${esc(t)}">${t ? esc(t) : '*'}</button>`).join('');
    if (tags.length < 2) filters.hidden = true;
    filters.addEventListener('click', (e) => {
      const b = e.target.closest('.chip');
      if (!b) return;
      current = b.dataset.tag;
      filters.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === b));
      draw();
    });

    const draw = () => {
      const items = data.projects.filter((x) => !current || (x.tags || []).includes(current));
      grid.innerHTML = items.length ? items.map((x, i) => `
        <a class="card" href="project.html?p=${encodeURIComponent(x.slug)}">
          <div class="card-img">
            ${x.cover ? `<img src="${esc(assetUrl(x, x.cover))}" alt="" loading="lazy">` : ''}
            <span class="idx">${String(i + 1).padStart(2, '0')}</span>
            ${(x.engine || x.language) ? `<span class="stack">${esc(x.engine || x.language)} / ${year(x.date)}</span>` : ''}
            <span class="open">↗</span>
          </div>
          <div class="card-body">
            <div class="card-meta"><span>${esc([x.type, x.duration].filter(Boolean).join(' / '))}</span><span>${year(x.date)}</span></div>
            <h3>${esc(x.title)}</h3>
            <p>${esc(x.description)}</p>
            ${tagList(x.tags, x.engine || x.language)}
            ${(x.highlights || []).length ? `<ul class="highlights">${x.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
          </div>
        </a>`).join('') : `<p class="empty">// no projects yet</p>`;
    };
    draw();
  }

  /* ---------- Project page ---------- */
  async function renderProject() {
    const article = document.getElementById('article');
    const slug = new URLSearchParams(location.search).get('p');
    let data;
    try { data = await load(); } catch (e) { return showError(article, e); }
    const p = data.profile;
    common(p);

    const proj = data.projects.find((x) => x.slug === slug);
    if (!proj) {
      article.innerHTML = `<p class="error">error 404: project not found. <a href="index.html#projects">cd ../projects</a></p>`;
      return;
    }
    const base = `projects/${proj.slug}/`;
    document.title = `${proj.title} — ${p.name || 'Portfolio'}`;

    document.getElementById('project-hero').innerHTML = `
      <div class="container">
        <div class="crumbs"><a href="index.html">~</a> / <a href="index.html#projects">projects</a> / ${esc(proj.slug)}</div>
        <h1>${esc(proj.title)}</h1>
        <p class="lead">${esc(proj.description)}</p>
        ${tagList(proj.tags, proj.engine || proj.language)}
        ${proj.cover ? `<div class="project-cover"><img src="${esc(assetUrl(proj, proj.cover))}" alt=""></div>` : ''}
      </div>`;

    // Fact sheet
    const facts = [
      ['Project', proj.title], ['Type', proj.type], ['Engine', proj.engine], ['Language', proj.language], ['Role', proj.role], ['Team', proj.team],
      ['Duration', proj.duration], ['Date', fmtDate(proj.date)], ['Status', proj.status],
      ['Stars', proj.stars ? `★ ${proj.stars}` : ''],
    ].filter(([, v]) => v);
    document.getElementById('sidebar').innerHTML = `
      <dl>${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      ${(proj.links || []).length ? `<div class="btns">${linkBtns(proj.links, 'btn-primary')}</div>` : ''}`;
    if (!facts.length && !(proj.links || []).length) document.getElementById('sidebar').remove();

    const gal = proj.gallery || [];
    if (gal.length) {
      document.getElementById('gallery-section').hidden = false;
      document.getElementById('gallery').innerHTML = gal.map((g) => {
        const src = typeof g === 'string' ? g : g.src;
        const cap = typeof g === 'string' ? '' : g.caption;
        return `<figure><img src="${esc(assetUrl(proj, src))}" alt="${esc(cap)}" loading="lazy">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
      }).join('');
    }

    try {
      // 1) local README (projects/<slug>/README.md)  2) otherwise the GitHub repo's README
      let md = null, imgBase = base, linkBase = base;
      if (!proj.github || !proj.github.auto) {
        const res = await fetch(base + 'README.md', { cache: 'no-cache' });
        if (res.ok) md = await res.text();
      }
      if (md === null && proj.github) {
        const g = proj.github;
        const raw = `https://raw.githubusercontent.com/${g.owner}/${g.name}/${g.branch}/`;
        const res = await fetch(raw + 'README.md');
        md = res.ok ? await res.text() : `*This repo doesn't have a README yet.* [View on GitHub](${g.url})`;
        imgBase = raw;
        linkBase = `${g.url}/blob/${g.branch}/`;
      }
      if (md === null) throw new Error(`README.md not found for "${proj.slug}"`);
      article.innerHTML = marked.parse(md);
      // Relative paths (images/…) point to the project's folder (or the GitHub repo)
      const isRel = (u) => u && !/^([a-z]+:|\/|#|data:)/i.test(u);
      article.querySelectorAll('img, video, source').forEach((el) => {
        const s = el.getAttribute('src');
        if (isRel(s)) el.setAttribute('src', imgBase + s.replace(/^\.\//, ''));
      });
      article.querySelectorAll('a').forEach((a) => {
        const h = a.getAttribute('href');
        if (isRel(h)) a.setAttribute('href', linkBase + h.replace(/^\.\//, ''));
        if (/^https?:/i.test(a.getAttribute('href') || '')) { a.target = '_blank'; a.rel = 'noopener'; }
      });
      // Syntax highlighting (GDScript is highlighted as Python)
      if (window.hljs) {
        if (!hljs.getLanguage('gdscript')) hljs.registerAliases(['gdscript', 'gd'], { languageName: 'python' });
        article.querySelectorAll('pre code').forEach((el) => hljs.highlightElement(el));
      }
    } catch (e) { showError(article, e); }

    setupLightbox();
  }

  function setupLightbox() {
    const lb = document.getElementById('lightbox');
    const lbImg = lb.querySelector('img');
    document.addEventListener('click', (e) => {
      const img = e.target.closest('.gallery img, .article img, .project-cover img');
      if (img && !img.closest('a')) { lbImg.src = img.src; lbImg.alt = img.alt; lb.hidden = false; }
      else if (e.target === lb || e.target.closest('.lb-close')) lb.hidden = true;
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') lb.hidden = true; });
  }

  return { renderHome, renderProject };
})();
