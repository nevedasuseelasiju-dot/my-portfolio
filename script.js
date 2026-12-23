(() => {
  const profile = window.PORTFOLIO_PROFILE;
  if (!profile) return;

  const $ = (id) => document.getElementById(id);

  // Hydrate identity & hero
  document.title = `${profile.name} — Portfolio`;
  $("brand-initials").textContent = profile.initials;
  $("brand-name").textContent = profile.name;
  $("avatar-initials").textContent = profile.initials;
  $("hero-status").textContent = profile.status;
  $("hero-name").textContent = profile.name;
  $("hero-headline").textContent = profile.headline;
  $("hero-bio").textContent = profile.bio;
  $("hero-location").textContent = profile.location;
  $("hero-roll").textContent = profile.rollNumber;
  $("card-role").textContent = profile.role;
  $("card-tagline").textContent = profile.tagline;
  $("footer-name").textContent = profile.name;
  $("year").textContent = new Date().getFullYear();

  const resumeLink = $("resume-link");
  resumeLink.href = profile.resumeUrl || "#contact";
  if (profile.resumeUrl && profile.resumeUrl.startsWith("http")) {
    resumeLink.target = "_blank";
    resumeLink.rel = "noopener noreferrer";
  }

  // Stats
  $("hero-stats").innerHTML = profile.stats
    .map(
      (s) => `<div><div class="stat-value">${escapeHtml(s.value)}</div><div class="stat-label">${escapeHtml(s.label)}</div></div>`
    )
    .join("");

  // About
  $("about-paragraphs").innerHTML = profile.aboutParagraphs
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join("");

  $("about-highlights").innerHTML = profile.highlights
    .map(
      (h) => `
      <div class="mini-card">
        <div class="mini-card-label">${escapeHtml(h.label)}</div>
        <div class="mini-card-value">${escapeHtml(h.value)}</div>
      </div>`
    )
    .join("");

  // Skills
  $("skills-grid").innerHTML = profile.skills
    .map(
      (group) => `
      <article class="skill-group reveal">
        <h3>${escapeHtml(group.group)}</h3>
        <div class="pill-list">
          ${group.items.map((item) => `<span class="pill">${escapeHtml(item)}</span>`).join("")}
        </div>
      </article>`
    )
    .join("");

  // Projects + Filters
  const categories = ["All", ...new Set(profile.projects.map((p) => p.category))];
  const filtersEl = $("project-filters");
  const projectsGrid = $("projects-grid");

  function renderProjects(filter = "All") {
    const items = filter === "All"
      ? profile.projects
      : profile.projects.filter((p) => p.category === filter);

    projectsGrid.innerHTML = items
      .map((p) => {
        const links = [];
        if (p.liveUrl) {
          const isExternal = p.liveUrl.startsWith("http");
          links.push(
            `<a href="${escapeAttr(p.liveUrl)}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ""}>Live Demo ↗</a>`
          );
        }
        if (p.repoUrl) {
          links.push(
            `<a href="${escapeAttr(p.repoUrl)}" target="_blank" rel="noopener noreferrer">Source Code ↗</a>`
          );
        }
        return `
          <article class="project-card">
            <div class="project-top">
              <span class="project-badge">${escapeHtml(p.category)}</span>
              <span class="project-year">${escapeHtml(p.year)}</span>
            </div>
            <h3>${escapeHtml(p.title)}</h3>
            <p>${escapeHtml(p.description)}</p>
            <div class="project-tags">
              ${p.tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
            </div>
            ${links.length ? `<div class="project-links">${links.join("")}</div>` : ""}
          </article>`;
      })
      .join("");
  }

  filtersEl.innerHTML = categories
    .map(
      (cat, idx) => `<button class="filter-btn${idx === 0 ? " active" : ""}" type="button" data-filter="${escapeAttr(cat)}">${escapeHtml(cat)}</button>`
    )
    .join("");

  filtersEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    filtersEl.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderProjects(btn.dataset.filter);
  });

  renderProjects("All");

  // Timeline
  $("timeline").innerHTML = profile.timeline
    .map(
      (item) => `
      <article class="timeline-item reveal">
        <div class="timeline-period">${escapeHtml(item.period)}</div>
        <h3>${escapeHtml(item.title)}</h3>
        <div class="timeline-org">${escapeHtml(item.org)}</div>
        <p>${escapeHtml(item.description)}</p>
      </article>`
    )
    .join("");

  // Contact
  $("email-mailto").href = `mailto:${profile.email}`;
  $("social-links").innerHTML = profile.socials
    .map((s) => `<a href="${escapeAttr(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)}</a>`)
    .join("");

  $("copy-email-btn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      showToast(`Copied ${profile.email}`);
    } catch {
      showToast(`Email: ${profile.email}`);
    }
  });

  $("contact-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const sender = String(form.get("sender") || "").trim();
    const message = String(form.get("message") || "").trim();
    const subject = encodeURIComponent(`Portfolio inquiry from ${sender}`);
    const body = encodeURIComponent(`${message}\n\n— ${sender}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    showToast("Opening email client...");
  });

  // Theme toggle
  const root = document.documentElement;
  const themeBtn = $("theme-toggle");
  const savedTheme = localStorage.getItem("portfolio-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  setTheme(savedTheme || (prefersDark ? "dark" : "light"));

  themeBtn.addEventListener("click", () => {
    setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("portfolio-theme", theme);
    themeBtn.querySelector(".theme-icon").textContent = theme === "dark" ? "☀" : "☾";
  }

  // Mobile nav
  const menuToggle = $("menu-toggle");
  const navLinks = $("nav-links");
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
  navLinks.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });

  // Scroll reveal
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

  // Scroll spy
  const sections = document.querySelectorAll("main section[id]");
  const navAnchors = document.querySelectorAll(".nav-links a");
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        navAnchors.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${id}`));
      });
    },
    { rootMargin: "-40% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));

  let toastTimer;
  function showToast(msg) {
    const toast = $("toast");
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }
})();
