// GitHub projects: public repositories, no token needed
(() => {
  const API = "https://api.github.com/users/Asma-Artan7/repos?type=owner&sort=updated&per_page=100";
  const KEY = "gh-repos";
  const el = id => document.getElementById(id);
  let repos = [], busy = false;

  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const safeUrl = u => !u ? "" : /^https?:\/\//i.test(u) ? u : /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(u) ? "https://" + u : "";

  // Live demo buttons are automatic: fill in "Website" in the repository's About box on GitHub
  const NO_DEMO = ["my-diary", "kayd"];            // never show a demo for these
  const THIS_SITE = "my_portifolio";       // the repository that holds this portfolio

  function demoUrl(r) {
    const name = r.name.toLowerCase();
    if (NO_DEMO.includes(name)) return "";
    return safeUrl(r.homepage) || (name === THIS_SITE ? "index.html" : "");
  }

  async function fetchAll() {
    const all = [];
    for (let page = 1; ; page++) {
      const res = await fetch(`${API}&page=${page}`, { headers: { Accept: "application/vnd.github+json" }, cache: "no-cache" });
      if (!res.ok) throw new Error(res.status === 403 || res.status === 429 ? "GitHub’s hourly request limit was reached. Try again later." : res.status === 404 ? "GitHub account not found." : `GitHub returned error ${res.status}.`);
      const batch = await res.json();
      all.push(...batch);
      if (batch.length < 100) return all.filter(r => !r.fork && !r.archived && !r.private);
    }
  }

  // Keep the person's choice when the option lists are rebuilt
  function fill(select, label, values) {
    const old = select.value;
    select.innerHTML = `<option value="">${label}</option>` + [...new Set(values)].sort().map(v => `<option>${esc(v)}</option>`).join("");
    select.value = values.includes(old) ? old : "";
  }

  function render() {
    const q = el("gh-search").value.trim().toLowerCase(), cat = el("gh-cat").value, lang = el("gh-lang").value;
    const list = repos
      .filter(r => (!q || `${r.name} ${r.description || ""}`.toLowerCase().includes(q)) && (!cat || (r.topics || []).includes(cat)) && (!lang || r.language === lang))
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
    el("gh-list").innerHTML = list.map(r => {
      const demo = demoUrl(r);
      return `<article class="repo"><h4>${esc(r.name)}</h4><p>${esc(r.description || "No description yet.")}</p>
        <p class="meta">Language: ${esc(r.language || "Not specified")}<br>Stars: ${Number(r.stargazers_count) || 0}<br>Updated: ${new Date(r.updated_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
        <div class="row"><a class="btn alt" href="${esc(r.html_url)}" target="_blank" rel="noopener">GitHub</a>${demo ? `<a class="btn" href="${esc(demo)}" target="_blank" rel="noopener">Live demo</a>` : ""}</div></article>`;
    }).join("") || (repos.length ? "<p>No repositories match your search or filters.</p>" : "");
  }

  function show(data) {
    repos = data;
    fill(el("gh-cat"), "All categories", repos.flatMap(r => r.topics || []));
    el("gh-cat").hidden = !repos.some(r => (r.topics || []).length); // categories come from repository topics
    fill(el("gh-lang"), "All languages", repos.map(r => r.language).filter(Boolean));
    render();
  }

  async function load() {
    if (busy) return;
    busy = true; el("gh-refresh").disabled = true;
    el("gh-status").textContent = "Loading projects from GitHub…";
    try {
      const data = await fetchAll();
      show(data);
      el("gh-status").textContent = data.length ? `${data.length} public repositories.` : "No public repositories yet.";
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
    } catch (err) {
      const why = err instanceof TypeError ? "Could not reach GitHub. Check your connection." : err.message;
      el("gh-status").textContent = why + (repos.length ? " Showing the last saved list." : "");
    } finally {
      busy = false; el("gh-refresh").disabled = false;
    }
  }

  ["gh-search", "gh-cat", "gh-lang"].forEach(id => el(id).addEventListener("input", render));
  el("gh-refresh").addEventListener("click", load);
  try { const saved = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(saved)) show(saved); } catch (e) {}
  load();
})();
