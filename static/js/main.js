(() => {
  const state = {
    category: "all",
    search: "",
    featuredOnly: false,
    projects: [],
    categoriesLoaded: false,
  };

  // DOM refs
  const themeToggle = document.getElementById("theme-toggle");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileNavDrawer = document.getElementById("mobile-nav-drawer");
  const projectsGrid = document.getElementById("projects-grid");
  const categoryFilters = document.getElementById("category-filters");
  const searchInput = document.getElementById("project-search");
  const featuredToggle = document.getElementById("featured-only-toggle");
  const heroProjectCount = document.getElementById("hero-project-count");
  const githubPanel = document.getElementById("github-panel");
  const copyEmailBtn = document.getElementById("copy-email-btn");

  // Project Modal refs
  const modal = document.getElementById("project-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalAccentBar = document.getElementById("modal-accent-bar");
  const modalThumb = document.getElementById("modal-thumb");
  const modalCategory = document.getElementById("modal-category");
  const modalYear = document.getElementById("modal-year");
  const modalFeaturedBadge = document.getElementById("modal-featured-badge");
  const modalTitle = document.getElementById("modal-title");
  const modalTagline = document.getElementById("modal-tagline");
  const modalDescription = document.getElementById("modal-description");
  const modalHighlightsSection = document.getElementById("modal-highlights-section");
  const modalHighlights = document.getElementById("modal-highlights");
  const modalTech = document.getElementById("modal-tech");
  const modalLiveLink = document.getElementById("modal-live-link");
  const modalPlaySnakeBtn = document.getElementById("modal-play-snake-btn");
  const modalRepoLink = document.getElementById("modal-repo-link");

  // Snake Demo Modal refs
  const snakeModal = document.getElementById("snake-modal");
  const snakeCloseBtn = document.getElementById("snake-close-btn");
  const snakeCanvas = document.getElementById("snake-canvas");
  const snakeScoreEl = document.getElementById("snake-score");
  const snakeBestEl = document.getElementById("snake-best");
  const snakePauseBtn = document.getElementById("snake-pause-btn");
  const snakeRestartBtn = document.getElementById("snake-restart-btn");
  const snakeOverlay = document.getElementById("snake-overlay");
  const snakeOverlayText = document.getElementById("snake-overlay-text");
  const snakeRestartOverlayBtn = document.getElementById("snake-restart-overlay-btn");

  // Photo Lightbox refs
  const avatarOpenBtn = document.getElementById("avatar-open-btn");
  const photoModal = document.getElementById("photo-modal");
  const photoModalClose = document.getElementById("photo-modal-close");

  // CV Preview, Command Palette & Brand Decoder refs
  const scrollProgress = document.getElementById("scroll-progress");
  const cvModal = document.getElementById("cv-modal");
  const cvModalClose = document.getElementById("cv-modal-close");
  const cvIframe = document.getElementById("cv-iframe");
  const cmdOpenBtn = document.getElementById("cmd-open-btn");
  const cmdModal = document.getElementById("cmd-modal");
  const cmdInput = document.getElementById("cmd-input");
  const cmdList = document.getElementById("cmd-list");
  const brandModal = document.getElementById("brand-modal");
  const brandModalClose = document.getElementById("brand-modal-close");
  const brandDoneBtn = document.getElementById("brand-done-btn");
  const brandBackTopBtn = document.getElementById("brand-back-top-btn");
  const birthdayCountdown = document.getElementById("birthday-countdown");
  const saLocalTimeEl = document.getElementById("sa-local-time");
  const terminalOpenBtn = document.getElementById("terminal-open-btn");
  const terminalModal = document.getElementById("terminal-modal");
  const terminalCloseBtn = document.getElementById("terminal-close-btn");
  const terminalOutput = document.getElementById("terminal-output");
  const terminalForm = document.getElementById("terminal-form");
  const terminalInput = document.getElementById("terminal-input");

  // Contact refs
  const contactForm = document.getElementById("contact-form");
  const contactBody = document.getElementById("contact-body");
  const charCount = document.getElementById("char-count");
  const contactSubmitBtn = document.getElementById("contact-submit-btn");
  const contactStatus = document.getElementById("contact-form-status");
  const toastContainer = document.getElementById("toast-container");

  // -------------------------------------------------------------------------
  // Utilities
  // -------------------------------------------------------------------------
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3600);
  }

  function debounce(fn, delay = 220) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }

  // -------------------------------------------------------------------------
  // Theme & Secondary Accent Switcher (FaithTrack Palette)
  // -------------------------------------------------------------------------
  function initTheme() {
    const savedTheme = localStorage.getItem("portfolio-theme") || "light";
    applyTheme(savedTheme);
    themeToggle?.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      localStorage.setItem("portfolio-theme", next);
    });

    const defaultAccent = document.documentElement.getAttribute("data-default-accent") || "violet";
    const savedAccent = localStorage.getItem("portfolio-accent") || defaultAccent;
    applyAccent(savedAccent);

    document.querySelectorAll(".accent-swatch").forEach((btn) => {
      btn.addEventListener("click", () => {
        const accent = btn.dataset.accentChoice || "violet";
        applyAccent(accent);
        localStorage.setItem("portfolio-accent", accent);
      });
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const icon = themeToggle?.querySelector(".theme-icon");
    if (icon) icon.textContent = theme === "dark" ? "☀" : "☾";
  }

  function applyAccent(accent) {
    document.documentElement.setAttribute("data-accent", accent);
    document.querySelectorAll(".accent-swatch").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.accentChoice === accent);
    });
  }

  // -------------------------------------------------------------------------
  // Unified Apps & Games Showcase (with Thumbnails & Snake Demo Trigger)
  // -------------------------------------------------------------------------
  async function fetchProjects() {
    const params = new URLSearchParams();
    if (state.category !== "all") params.set("category", state.category);
    if (state.search) params.set("search", state.search);
    if (state.featuredOnly) params.set("featured", "1");

    try {
      const res = await fetch(`/api/projects?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load projects.");
      const data = await res.json();
      state.projects = data.projects || [];

      if (heroProjectCount && typeof data.total === "number") {
        heroProjectCount.textContent = `${data.total}`;
      }

      if (!state.categoriesLoaded && Array.isArray(data.categories)) {
        renderCategoryPills(data.categories);
        state.categoriesLoaded = true;
      }

      renderProjects(state.projects);
    } catch (err) {
      projectsGrid.innerHTML = `<div class="empty-state">Unable to load apps &amp; games right now. Please try again.</div>`;
    }
  }

  function renderCategoryPills(categories) {
    const pills = ["all", ...categories];
    categoryFilters.innerHTML = pills
      .map((cat) => {
        const label = cat === "all" ? "All" : cat;
        const activeClass = state.category.toLowerCase() === cat.toLowerCase() ? "active" : "";
        return `<button type="button" class="filter-pill ${activeClass}" data-category="${escapeHtml(cat)}">${escapeHtml(label)}</button>`;
      })
      .join("");
  }

  function renderProjects(projects) {
    if (!projects.length) {
      projectsGrid.innerHTML = `
        <div class="empty-state">
          No items matched your current filters. Try clearing the search or selecting "All".
        </div>
      `;
      return;
    }

    projectsGrid.innerHTML = projects
      .map((p) => {
        const techTags = (p.tech_stack || [])
          .slice(0, 5)
          .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
          .join("");

        const featuredBadge = p.featured
          ? `<span class="badge badge-featured">★ Featured</span>`
          : "";

        const isUnderConstruction = (p.year || "").toLowerCase().includes("construction");
        const isSnake = (p.slug || "").includes("snake");

        const thumbHtml = p.thumbnail
          ? `<div class="project-thumb-wrap"><img class="project-thumb" src="${escapeHtml(p.thumbnail)}" alt="${escapeHtml(p.title)} preview" loading="lazy" /></div>`
          : `<div class="project-accent" style="background: ${escapeHtml(p.accent_color || "#8063a8")};"></div>`;

        const liveAnchor = p.live_url
          ? `<a href="${escapeHtml(p.live_url)}" target="_blank" rel="noopener noreferrer">Download / Open ↗</a>`
          : isUnderConstruction
            ? `<span class="muted" style="font-size:0.8rem;">In Progress</span>`
            : isSnake
              ? `<button type="button" class="btn btn-primary btn-xs play-snake-trigger">Play Demo ▶</button>`
              : "";

        const repoUrl = isSnake
          ? (p.repo_url || "https://github.com/PK-24316/Classic-Snake-Game")
          : p.repo_url;

        const repoAnchor = repoUrl
          ? `<a href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-xs">Code ↗</a>`
          : "";

        return `
          <article class="project-card" data-project-id="${p.id}">
            ${thumbHtml}
            <div class="project-card-body">
              <div class="project-meta">
                <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                  <span class="badge">${escapeHtml(p.category)}</span>
                  ${featuredBadge}
                </div>
                <span class="muted" style="font-family:var(--font-mono); font-size:0.78rem;">${escapeHtml(p.year)}</span>
              </div>
              <h3 class="project-title">${escapeHtml(p.title)}</h3>
              <p class="project-tagline">${escapeHtml(p.tagline)}</p>
              <div class="tag-row">${techTags}</div>
              <div class="project-card-footer">
                <button type="button" class="btn btn-secondary btn-sm view-details-btn" data-id="${p.id}">
                  View Details
                </button>
                <div class="project-links" style="align-items:center;">
                  ${liveAnchor}
                  ${repoAnchor}
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function openProjectModal(projectId) {
    const project = state.projects.find((p) => p.id === Number(projectId));
    if (!project) return;

    modalAccentBar.style.background = project.accent_color || "#8063a8";
    if (project.thumbnail && modalThumb) {
      modalThumb.src = project.thumbnail;
      modalThumb.alt = `${project.title} preview`;
      modalThumb.classList.remove("hidden");
    } else if (modalThumb) {
      modalThumb.classList.add("hidden");
    }

    modalCategory.textContent = project.category;
    modalYear.textContent = project.year || "";
    modalFeaturedBadge.classList.toggle("hidden", !project.featured);
    modalTitle.textContent = project.title;
    modalTagline.textContent = project.tagline;
    modalDescription.textContent = project.description;

    const highlights = project.highlights || [];
    if (highlights.length) {
      modalHighlightsSection.classList.remove("hidden");
      modalHighlights.innerHTML = highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("");
    } else {
      modalHighlightsSection.classList.add("hidden");
    }

    modalTech.innerHTML = (project.tech_stack || [])
      .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
      .join("");

    if (project.live_url) {
      modalLiveLink.href = project.live_url;
      modalLiveLink.classList.remove("hidden");
    } else {
      modalLiveLink.classList.add("hidden");
    }

    const isSnake = (project.slug || "").includes("snake");
    modalPlaySnakeBtn?.classList.toggle("hidden", !isSnake);

    const modalRepoUrl = isSnake
      ? (project.repo_url || "https://github.com/PK-24316/Classic-Snake-Game")
      : project.repo_url;

    if (modalRepoUrl) {
      modalRepoLink.href = modalRepoUrl;
      modalRepoLink.classList.remove("hidden");
    } else {
      modalRepoLink.classList.add("hidden");
    }

    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeProjectModal() {
    modal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  categoryFilters?.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-pill");
    if (!btn) return;
    state.category = btn.dataset.category || "all";
    categoryFilters.querySelectorAll(".filter-pill").forEach((el) => {
      el.classList.toggle("active", el === btn);
    });
    fetchProjects();
  });

  searchInput?.addEventListener(
    "input",
    debounce((e) => {
      state.search = e.target.value.trim();
      fetchProjects();
    }, 200)
  );

  featuredToggle?.addEventListener("change", (e) => {
    state.featuredOnly = e.target.checked;
    fetchProjects();
  });

  projectsGrid?.addEventListener("click", (e) => {
    const snakeBtn = e.target.closest(".play-snake-trigger");
    if (snakeBtn) {
      openSnakeModal();
      return;
    }
    const detailsBtn = e.target.closest(".view-details-btn");
    if (detailsBtn) {
      openProjectModal(detailsBtn.dataset.id);
    }
  });

  modalPlaySnakeBtn?.addEventListener("click", () => {
    closeProjectModal();
    openSnakeModal();
  });

  modalCloseBtn?.addEventListener("click", closeProjectModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeProjectModal();
  });

  // -------------------------------------------------------------------------
  // Live GitHub Activity (pk-24316) — Flask API with direct browser fallback
  // -------------------------------------------------------------------------
  async function fetchGitHubDirect(username = "pk-24316") {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`),
      fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=10`),
    ]);
    if (!userRes.ok || !reposRes.ok) throw new Error("Direct GitHub fetch failed");
    const user = await userRes.json();
    const reposRaw = await reposRes.json();
    const sourceRepos = reposRaw.filter((r) => !r.fork);
    const list = sourceRepos.length ? sourceRepos : reposRaw;
    const langCounts = {};
    const repos = list.slice(0, 6).map((r) => {
      if (r.language) langCounts[r.language] = (langCounts[r.language] || 0) + 1;
      return {
        name: r.name,
        description: r.description || "No description yet.",
        language: r.language || "Code",
        stars: r.stargazers_count || 0,
        url: r.html_url,
        updated_at: (r.updated_at || "").slice(0, 10),
      };
    });
    const topLanguages = Object.entries(langCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([k]) => k)
      .slice(0, 5);
    return {
      live: true,
      username,
      profile_url: user.html_url || `https://github.com/${username}`,
      public_repos: user.public_repos ?? repos.length,
      followers: user.followers ?? 0,
      top_languages: topLanguages.length ? topLanguages : ["Python", "JavaScript", "C++"],
      repos: repos.slice(0, 4),
    };
  }

  async function fetchGitHub() {
    if (!githubPanel) return;
    try {
      const res = await fetch("/api/github");
      if (res.ok) {
        const data = await res.json();
        if (data.live) {
          renderGitHub(data);
          return;
        }
      }
      const direct = await fetchGitHubDirect("pk-24316");
      renderGitHub(direct);
    } catch (err) {
      githubPanel.innerHTML = `
        <div class="empty-state">
          Visit <a href="https://github.com/pk-24316" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">github.com/pk-24316</a> to explore repositories.
        </div>
      `;
    }
  }

  function renderGitHub(data) {
    const langs = (data.top_languages || [])
      .map((l) => `<span class="tag">${escapeHtml(l)}</span>`)
      .join("");

    const reposHtml = (data.repos || []).length
      ? `<div class="github-repos-grid">
          ${data.repos
            .map(
              (r) => `
            <a class="repo-card" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">
              <div class="repo-card-top">
                <span class="repo-name">${escapeHtml(r.name)}</span>
                <span class="muted" style="font-size:0.78rem;">★ ${Number(r.stars || 0)}</span>
              </div>
              <p class="repo-desc">${escapeHtml(r.description)}</p>
              <div class="repo-meta">
                <span>${escapeHtml(r.language)}</span>
                <span>Updated ${escapeHtml(r.updated_at)}</span>
              </div>
            </a>
          `
            )
            .join("")}
        </div>`
      : `<div class="empty-state">Public repositories for <code>@${escapeHtml(data.username)}</code> will appear here automatically.</div>`;

    githubPanel.innerHTML = `
      <div class="github-summary">
        <div class="github-metrics">
          <div class="github-metric">
            <strong>@${escapeHtml(data.username)}</strong>
            <span>GitHub Handle</span>
          </div>
          <div class="github-metric">
            <strong>${Number(data.public_repos || 0)}</strong>
            <span>Public Repos</span>
          </div>
          <div class="github-metric">
            <strong>${Number(data.followers || 0)}</strong>
            <span>Followers</span>
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.6rem;">
          <div class="tag-row">${langs}</div>
          <a href="${escapeHtml(data.profile_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
            View Profile ↗
          </a>
        </div>
      </div>
      ${reposHtml}
    `;
  }

  // -------------------------------------------------------------------------
  // Playable Browser Snake Demo (Canvas + Keyboard + Touch D-pad)
  // -------------------------------------------------------------------------
  const GRID = 18;
  const CELL = 20; // 18 * 20 = 360px
  let snake = [];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let food = { x: 12, y: 9 };
  let score = 0;
  let bestScore = Number(localStorage.getItem("pk-snake-best") || "0");
  let paused = false;
  let gameOver = false;
  let snakeTimer = null;

  function openSnakeModal() {
    if (!snakeModal || !snakeCanvas) return;
    snakeModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    resetSnakeGame();
  }

  function closeSnakeModal() {
    if (!snakeModal) return;
    snakeModal.classList.add("hidden");
    document.body.style.overflow = "";
    stopSnakeLoop();
  }

  function stopSnakeLoop() {
    if (snakeTimer) {
      clearInterval(snakeTimer);
      snakeTimer = null;
    }
  }

  function spawnFood() {
    while (true) {
      const fx = Math.floor(Math.random() * GRID);
      const fy = Math.floor(Math.random() * GRID);
      if (!snake.some((seg) => seg.x === fx && seg.y === fy)) {
        food = { x: fx, y: fy };
        return;
      }
    }
  }

  function resetSnakeGame() {
    stopSnakeLoop();
    snake = [
      { x: 6, y: 9 },
      { x: 5, y: 9 },
      { x: 4, y: 9 },
    ];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    score = 0;
    paused = false;
    gameOver = false;
    spawnFood();
    if (snakeScoreEl) snakeScoreEl.textContent = "0";
    if (snakeBestEl) snakeBestEl.textContent = String(bestScore);
    if (snakePauseBtn) snakePauseBtn.textContent = "Pause";
    snakeOverlay?.classList.add("hidden");
    drawSnake();
    snakeTimer = setInterval(stepSnake, 125);
  }

  function setSnakeDirection(name) {
    const map = {
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 },
    };
    const candidate = map[name];
    if (!candidate) return;
    if (candidate.x + dir.x === 0 && candidate.y + dir.y === 0) return;
    nextDir = candidate;
  }

  function stepSnake() {
    if (paused || gameOver) return;
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    if (
      head.x < 0 ||
      head.x >= GRID ||
      head.y < 0 ||
      head.y >= GRID ||
      snake.some((seg) => seg.x === head.x && seg.y === head.y)
    ) {
      gameOver = true;
      stopSnakeLoop();
      if (snakeOverlayText) snakeOverlayText.textContent = `Game Over · Score ${score}`;
      snakeOverlay?.classList.remove("hidden");
      return;
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      if (snakeScoreEl) snakeScoreEl.textContent = String(score);
      if (score > bestScore) {
        bestScore = score;
        localStorage.setItem("pk-snake-best", String(bestScore));
        if (snakeBestEl) snakeBestEl.textContent = String(bestScore);
      }
      spawnFood();
    } else {
      snake.pop();
    }
    drawSnake();
  }

  function drawSnake() {
    const ctx = snakeCanvas?.getContext("2d");
    if (!ctx) return;

    const primary = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() || "#8063a8";
    const accent2 = getComputedStyle(document.documentElement).getPropertyValue("--accent2").trim() || "#a58bce";

    ctx.fillStyle = "#141416";
    ctx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);

    // Subtle grid
    ctx.fillStyle = "#262629";
    for (let x = 0; x < GRID; x++) {
      for (let y = 0; y < GRID; y++) {
        ctx.fillRect(x * CELL + CELL / 2 - 1, y * CELL + CELL / 2 - 1, 2, 2);
      }
    }

    // Food
    ctx.fillStyle = "#d8657f";
    ctx.beginPath();
    ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL * 0.36, 0, Math.PI * 2);
    ctx.fill();

    // Snake
    snake.forEach((seg, idx) => {
      ctx.fillStyle = idx === 0 ? accent2 : primary;
      ctx.fillRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4);
    });
  }

  snakeCloseBtn?.addEventListener("click", closeSnakeModal);
  snakeModal?.addEventListener("click", (e) => {
    if (e.target === snakeModal) closeSnakeModal();
  });
  snakeRestartBtn?.addEventListener("click", resetSnakeGame);
  snakeRestartOverlayBtn?.addEventListener("click", resetSnakeGame);
  snakePauseBtn?.addEventListener("click", () => {
    if (gameOver) return;
    paused = !paused;
    snakePauseBtn.textContent = paused ? "Resume" : "Pause";
  });

  document.querySelectorAll(".dpad-btn").forEach((btn) => {
    btn.addEventListener("click", () => setSnakeDirection(btn.dataset.dir));
  });

  function openPhotoModal() {
    if (!photoModal) return;
    photoModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closePhotoModal() {
    if (!photoModal) return;
    photoModal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  avatarOpenBtn?.addEventListener("click", openPhotoModal);
  photoModalClose?.addEventListener("click", closePhotoModal);
  photoModal?.addEventListener("click", (e) => {
    if (e.target === photoModal) closePhotoModal();
  });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdModal && !cmdModal.classList.contains("hidden")) {
        closeCmdModal();
      } else {
        openCmdModal();
      }
      return;
    }

    if (e.key === "Escape") {
      if (!modal.classList.contains("hidden")) closeProjectModal();
      if (snakeModal && !snakeModal.classList.contains("hidden")) closeSnakeModal();
      if (photoModal && !photoModal.classList.contains("hidden")) closePhotoModal();
      if (cvModal && !cvModal.classList.contains("hidden")) closeCvModal();
      if (cmdModal && !cmdModal.classList.contains("hidden")) closeCmdModal();
      if (brandModal && !brandModal.classList.contains("hidden")) closeBrandModal();
      if (terminalModal && !terminalModal.classList.contains("hidden")) closeTerminalModal();
      return;
    }

    if (snakeModal && !snakeModal.classList.contains("hidden")) {
      const keyMap = {
        ArrowUp: "up",
        w: "up",
        W: "up",
        ArrowDown: "down",
        s: "down",
        S: "down",
        ArrowLeft: "left",
        a: "left",
        A: "left",
        ArrowRight: "right",
        d: "right",
        D: "right",
      };
      if (keyMap[e.key]) {
        e.preventDefault();
        setSnakeDirection(keyMap[e.key]);
      }
    }
  });

  // -------------------------------------------------------------------------
  // Working Contact Form + One-Click Copy Email
  // -------------------------------------------------------------------------
  copyEmailBtn?.addEventListener("click", async () => {
    const email = copyEmailBtn.dataset.email || "";
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const tmp = document.createElement("textarea");
      tmp.value = email;
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand("copy");
      tmp.remove();
    }
    const prev = copyEmailBtn.textContent;
    copyEmailBtn.textContent = "Copied ✓";
    showToast(`Copied ${email}`, "success");
    setTimeout(() => {
      copyEmailBtn.textContent = prev;
    }, 1800);
  });

  function clearFormErrors() {
    contactForm.querySelectorAll(".field-error").forEach((el) => {
      el.textContent = "";
    });
    contactStatus.textContent = "";
    contactStatus.className = "form-status";
  }

  function showFieldErrors(fields) {
    Object.entries(fields || {}).forEach(([key, msg]) => {
      const target = contactForm.querySelector(`[data-error-for="${key}"]`);
      if (target) target.textContent = msg;
    });
  }

  contactBody?.addEventListener("input", () => {
    if (charCount) charCount.textContent = `${contactBody.value.length} / 1000`;
  });

  contactForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearFormErrors();

    const payload = {
      name: contactForm.name.value.trim(),
      email: contactForm.email.value.trim(),
      subject: contactForm.subject.value.trim(),
      body: contactForm.body.value.trim(),
      website: contactForm.website ? contactForm.website.value : "",
    };

    contactSubmitBtn.disabled = true;
    contactSubmitBtn.textContent = "Sending...";

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        showFieldErrors(data.fields);
        contactStatus.textContent = data.error || "Please fix the highlighted fields.";
        contactStatus.classList.add("error");
        return;
      }

      contactForm.reset();
      if (charCount) charCount.textContent = "0 / 1000";
      contactStatus.textContent = data.message || "Message sent!";
      contactStatus.classList.add("success");
      showToast(data.message || "Message sent!", "success");
    } catch (err) {
      contactStatus.textContent = "Network error. Please try again.";
      contactStatus.classList.add("error");
      showToast("Could not send message. Check server connection.", "error");
    } finally {
      contactSubmitBtn.disabled = false;
      contactSubmitBtn.textContent = "Send Message";
    }
  });

  // -------------------------------------------------------------------------
  // Scroll Reveal, Active Nav Spy, CV Guard & Mobile Drawer
  // -------------------------------------------------------------------------
  function initScrollMicroInteractions() {
    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const revealObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );
      revealEls.forEach((el) => revealObs.observe(el));

      // Active navbar section highlight
      const navLinks = document.querySelectorAll(".nav-links a[data-nav-section]");
      const sections = Array.from(navLinks)
        .map((a) => document.getElementById(a.dataset.navSection))
        .filter(Boolean);

      const navObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              navLinks.forEach((a) => {
                a.classList.toggle("active", a.dataset.navSection === id);
              });
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      sections.forEach((sec) => navObs.observe(sec));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }
  }

  document.querySelectorAll(".cv-download-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (link.dataset.hasCv !== "true") {
        e.preventDefault();
        showToast("CV will be available for download shortly.", "error");
      }
    });
  });

  mobileMenuBtn?.addEventListener("click", () => {
    const isOpen = !mobileNavDrawer.classList.contains("hidden");
    mobileNavDrawer.classList.toggle("hidden", isOpen);
    mobileMenuBtn.setAttribute("aria-expanded", String(!isOpen));
  });

  mobileNavDrawer?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileNavDrawer.classList.add("hidden");
      mobileMenuBtn?.setAttribute("aria-expanded", "false");
    });
  });

  // -------------------------------------------------------------------------
  // Interactive 3D Background (Perspective Constellation + Wireframe Polyhedron)
  // -------------------------------------------------------------------------
  function init3DBackground() {
    const canvas = document.getElementById("bg-3d-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const isMobile = window.innerWidth < 768;
    const NODE_COUNT = isMobile ? 34 : 62;
    const FOV = 440;
    const DEPTH = 520;

    // Generate 3D point cloud
    const nodes = Array.from({ length: NODE_COUNT }, () => ({
      x: (Math.random() - 0.5) * 900,
      y: (Math.random() - 0.5) * 650,
      z: (Math.random() - 0.5) * DEPTH,
      vx: (Math.random() - 0.5) * 0.24,
      vy: (Math.random() - 0.5) * 0.24,
      vz: (Math.random() - 0.5) * 0.24,
    }));

    // Subtle 3D wireframe icosahedron vertices & edges
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ];
    const icoScale = isMobile ? 95 : 135;
    const icoVerts = rawVerts.map(([x, y, z]) => ({
      x: x * icoScale,
      y: y * icoScale,
      z: z * icoScale,
    }));
    const icoEdges = [];
    for (let i = 0; i < icoVerts.length; i++) {
      for (let j = i + 1; j < icoVerts.length; j++) {
        const dx = rawVerts[i][0] - rawVerts[j][0];
        const dy = rawVerts[i][1] - rawVerts[j][1];
        const dz = rawVerts[i][2] - rawVerts[j][2];
        if (Math.hypot(dx, dy, dz) < 2.1) icoEdges.push([i, j]);
      }
    }

    let mouseX = 0;
    let mouseY = 0;
    let targetRotX = 0;
    let targetRotY = 0;
    let angle = 0;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", (e) => {
      mouseX = (e.clientX / width - 0.5) * 2;
      mouseY = (e.clientY / height - 0.5) * 2;
    });

    function rotate3D(p, rx, ry) {
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.z * cosY + p.x * sinY;

      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const y2 = p.y * cosX - z1 * sinX;
      const z2 = z1 * cosX + p.y * sinX;

      return { x: x1, y: y2, z: z2 };
    }

    function project(p, cx, cy) {
      const scale = FOV / (FOV + p.z + DEPTH * 0.65);
      return {
        x: cx + p.x * scale,
        y: cy + p.y * scale,
        scale,
        z: p.z,
      };
    }

    function renderFrame() {
      ctx.clearRect(0, 0, width, height);

      const styles = getComputedStyle(document.documentElement);
      const primary = styles.getPropertyValue("--primary").trim() || "#8063a8";
      const accent2 = styles.getPropertyValue("--accent2").trim() || "#a58bce";
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";

      targetRotY += (mouseX * 0.35 - targetRotY) * 0.04;
      targetRotX += (mouseY * 0.25 - targetRotX) * 0.04;
      if (!prefersReduced) angle += 0.0022;

      const cx = width * 0.5;
      const cy = height * 0.48;

      // 1. Floating 3D Wireframe Icosahedron (upper-right focal depth)
      const icoCx = isMobile ? width * 0.5 : width * 0.78;
      const icoCy = isMobile ? height * 0.24 : height * 0.32;
      const projectedIco = icoVerts.map((v) =>
        project(rotate3D(v, angle * 0.9 + targetRotX, angle * 1.2 + targetRotY), icoCx, icoCy)
      );

      ctx.strokeStyle = accent2;
      ctx.globalAlpha = isDark ? 0.16 : 0.14;
      ctx.lineWidth = 1;
      ctx.beginPath();
      icoEdges.forEach(([a, b]) => {
        ctx.moveTo(projectedIco[a].x, projectedIco[a].y);
        ctx.lineTo(projectedIco[b].x, projectedIco[b].y);
      });
      ctx.stroke();

      // 2. 3D Particle Constellation
      const projected = [];
      for (const n of nodes) {
        if (!prefersReduced) {
          n.x += n.vx;
          n.y += n.vy;
          n.z += n.vz;
          if (Math.abs(n.x) > 480) n.vx *= -1;
          if (Math.abs(n.y) > 350) n.vy *= -1;
          if (Math.abs(n.z) > DEPTH * 0.5) n.vz *= -1;
        }
        const rot = rotate3D(n, targetRotX * 0.6, angle * 0.35 + targetRotY * 0.8);
        projected.push(project(rot, cx, cy));
      }

      // Connecting edges
      const maxDist = isMobile ? 110 : 145;
      ctx.strokeStyle = primary;
      ctx.lineWidth = 0.8;
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = projected[i].x - projected[j].x;
          const dy = projected[i].y - projected[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const fade = (1 - dist / maxDist) * (isDark ? 0.22 : 0.16);
            ctx.globalAlpha = fade;
            ctx.beginPath();
            ctx.moveTo(projected[i].x, projected[i].y);
            ctx.lineTo(projected[j].x, projected[j].y);
            ctx.stroke();
          }
        }
      }

      // Nodes
      ctx.fillStyle = primary;
      for (const p of projected) {
        if (p.scale <= 0) continue;
        ctx.globalAlpha = Math.min(0.55, Math.max(0.12, p.scale * (isDark ? 0.5 : 0.42)));
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.2, p.scale * 2.5), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      if (!prefersReduced) requestAnimationFrame(renderFrame);
    }

    resize();
    renderFrame();
  }

  // -------------------------------------------------------------------------
  // Top Reading Progress Bar
  // -------------------------------------------------------------------------
  function updateScrollProgress() {
    if (!scrollProgress) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    scrollProgress.style.width = `${pct}%`;
  }
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", updateScrollProgress, { passive: true });

  // -------------------------------------------------------------------------
  // Services "Enquire →" Pre-fill
  // -------------------------------------------------------------------------
  document.querySelectorAll(".service-inquire-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const subject = btn.dataset.prefillSubject || "Project Enquiry";
      const subjectInput = document.getElementById("contact-subject");
      const nameInput = document.getElementById("contact-name");
      if (subjectInput) subjectInput.value = subject;
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => nameInput?.focus(), 420);
      showToast("Subject pre-filled — tell me about your project!", "success");
    });
  });

  // -------------------------------------------------------------------------
  // In-Page CV Preview Modal
  // -------------------------------------------------------------------------
  function openCvModal(hasCv) {
    if (!hasCv) {
      showToast("CV will be available to preview shortly.", "error");
      return;
    }
    if (!cvModal || !cvIframe) return;
    if (!cvIframe.src || !cvIframe.src.includes("/cv/preview")) {
      cvIframe.src = "/cv/preview";
    }
    cvModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeCvModal() {
    if (!cvModal) return;
    cvModal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".cv-preview-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      mobileNavDrawer?.classList.add("hidden");
      openCvModal(btn.dataset.hasCv === "true");
    });
  });
  cvModalClose?.addEventListener("click", closeCvModal);
  cvModal?.addEventListener("click", (e) => {
    if (e.target === cvModal) closeCvModal();
  });

  // -------------------------------------------------------------------------
  // Developer Command Palette (⌘K / Ctrl+K)
  // -------------------------------------------------------------------------
  const hasCvFlag =
    document.querySelector(".cv-download-link")?.dataset.hasCv === "true";

  const commands = [
    { label: "Jump to About & Capabilities", tag: "Section", run: () => jumpTo("#about") },
    { label: "Jump to Services (PK-24/06)", tag: "Section", run: () => jumpTo("#services") },
    { label: "Jump to Education Timeline", tag: "Section", run: () => jumpTo("#education") },
    { label: "Jump to Apps & Games", tag: "Section", run: () => jumpTo("#projects") },
    { label: "Jump to Live GitHub Activity", tag: "Section", run: () => jumpTo("#github") },
    { label: "Jump to FAQ", tag: "Section", run: () => jumpTo("#faq") },
    { label: "Jump to Contact Form", tag: "Section", run: () => jumpTo("#contact") },
    { label: "Open Interactive Terminal (>_)", tag: "Tool", run: () => openTerminalModal() },
    { label: "Play Classic Snake Web Demo", tag: "Game", run: () => openSnakeModal() },
    { label: "What does PK-24/06 mean?", tag: "Brand", run: () => openBrandModal() },
    { label: "Share Portfolio Link", tag: "Action", run: () => sharePortfolio() },
    { label: "Preview CV (PDF)", tag: "CV", run: () => openCvModal(hasCvFlag) },
    {
      label: "Download CV (PDF)",
      tag: "CV",
      run: () => {
        if (hasCvFlag) window.location.href = "/cv/download";
        else showToast("CV will be available for download shortly.", "error");
      },
    },
    { label: "Copy Email (pholosho.k24@icloud.com)", tag: "Action", run: () => copyEmailBtn?.click() },
    { label: "Toggle Light / Dark Theme", tag: "Theme", run: () => themeToggle?.click() },
    { label: "Accent: Violet (FaithTrack)", tag: "Color", run: () => selectAccent("violet") },
    { label: "Accent: Blue", tag: "Color", run: () => selectAccent("blue") },
    { label: "Accent: Sage", tag: "Color", run: () => selectAccent("sage") },
    { label: "Accent: Amber", tag: "Color", run: () => selectAccent("amber") },
    { label: "Accent: Rose", tag: "Color", run: () => selectAccent("rose") },
  ];

  let cmdFiltered = [...commands];
  let cmdSelectedIdx = 0;

  function jumpTo(selector) {
    document.querySelector(selector)?.scrollIntoView({ behavior: "smooth" });
  }

  function selectAccent(accent) {
    applyAccent(accent);
    localStorage.setItem("portfolio-accent", accent);
    showToast(`Accent set to ${accent}`, "success");
  }

  function renderCmdList() {
    if (!cmdList) return;
    if (!cmdFiltered.length) {
      cmdList.innerHTML = `<div class="muted" style="padding:1rem; text-align:center; font-size:0.88rem;">No matching commands</div>`;
      return;
    }
    cmdList.innerHTML = cmdFiltered
      .map(
        (c, idx) => `
      <button type="button" class="cmd-item ${idx === cmdSelectedIdx ? "selected" : ""}" data-cmd-idx="${idx}" role="option">
        <span>${escapeHtml(c.label)}</span>
        <span class="cmd-item-tag">${escapeHtml(c.tag)}</span>
      </button>
    `
      )
      .join("");
  }

  function openCmdModal() {
    if (!cmdModal) return;
    cmdFiltered = [...commands];
    cmdSelectedIdx = 0;
    if (cmdInput) cmdInput.value = "";
    renderCmdList();
    cmdModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    setTimeout(() => cmdInput?.focus(), 30);
  }

  function closeCmdModal() {
    if (!cmdModal) return;
    cmdModal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function runSelectedCmd(idx) {
    const item = cmdFiltered[idx];
    if (!item) return;
    closeCmdModal();
    item.run();
  }

  cmdOpenBtn?.addEventListener("click", openCmdModal);
  cmdModal?.addEventListener("click", (e) => {
    if (e.target === cmdModal) closeCmdModal();
  });

  cmdInput?.addEventListener("input", () => {
    const q = cmdInput.value.trim().toLowerCase();
    cmdFiltered = q
      ? commands.filter((c) => c.label.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q))
      : [...commands];
    cmdSelectedIdx = 0;
    renderCmdList();
  });

  cmdInput?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (cmdFiltered.length) {
        cmdSelectedIdx = (cmdSelectedIdx + 1) % cmdFiltered.length;
        renderCmdList();
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdFiltered.length) {
        cmdSelectedIdx = (cmdSelectedIdx - 1 + cmdFiltered.length) % cmdFiltered.length;
        renderCmdList();
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      runSelectedCmd(cmdSelectedIdx);
    }
  });

  cmdList?.addEventListener("click", (e) => {
    const btn = e.target.closest(".cmd-item");
    if (btn) runSelectedCmd(Number(btn.dataset.cmdIdx));
  });

  // -------------------------------------------------------------------------
  // Brand Story Decoder Modal (PK-24/06 + 24 June Countdown)
  // -------------------------------------------------------------------------
  function updateBirthdayCountdown() {
    if (!birthdayCountdown) return;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let nextBday = new Date(now.getFullYear(), 5, 24); // Month 5 = June (0-indexed)
    if (today.getTime() === nextBday.getTime()) {
      birthdayCountdown.textContent = "🎉 Today is 24 June — Happy Birthday, Pholosho!";
      return;
    }
    if (nextBday < today) {
      nextBday = new Date(now.getFullYear() + 1, 5, 24);
    }
    const diffDays = Math.round((nextBday - today) / (1000 * 60 * 60 * 24));
    birthdayCountdown.textContent = `🎂 ${diffDays} day${diffDays === 1 ? "" : "s"} until 24 June`;
  }

  function openBrandModal() {
    if (!brandModal) return;
    updateBirthdayCountdown();
    brandModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeBrandModal() {
    if (!brandModal) return;
    brandModal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".brand-story-trigger").forEach((el) => {
    el.addEventListener("click", openBrandModal);
  });
  brandModalClose?.addEventListener("click", closeBrandModal);
  brandDoneBtn?.addEventListener("click", closeBrandModal);
  brandBackTopBtn?.addEventListener("click", () => {
    closeBrandModal();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  brandModal?.addEventListener("click", (e) => {
    if (e.target === brandModal) closeBrandModal();
  });

  // -------------------------------------------------------------------------
  // Live South Africa Time (SAST · UTC+2)
  // -------------------------------------------------------------------------
  function initSouthAfricaClock() {
    const clockEls = document.querySelectorAll(".sa-live-clock");
    if (!clockEls.length) return;
    const fmt = new Intl.DateTimeFormat("en-ZA", {
      timeZone: "Africa/Johannesburg",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const tick = () => {
      const str = `${fmt.format(new Date())} SAST`;
      clockEls.forEach((el) => {
        el.textContent = str;
      });
    };
    tick();
    setInterval(tick, 1000);
  }

  // -------------------------------------------------------------------------
  // One-Click Share Portfolio
  // -------------------------------------------------------------------------
  async function sharePortfolio() {
    const shareData = {
      title: "Pholosho Kwetepane (PK-24/06) — Full-Stack Developer",
      text: "Check out Pholosho Kwetepane's full-stack Python & JavaScript portfolio.",
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      const tmp = document.createElement("textarea");
      tmp.value = window.location.href;
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand("copy");
      tmp.remove();
    }
    showToast("Portfolio link copied — ready to share!", "success");
  }

  document.querySelectorAll(".share-portfolio-trigger").forEach((btn) => {
    btn.addEventListener("click", sharePortfolio);
  });

  // -------------------------------------------------------------------------
  // Interactive Mini Terminal Modal (>_ )
  // -------------------------------------------------------------------------
  const termHistory = [];
  let termHistIdx = -1;
  let termBooted = false;

  function appendTermLine(text, cls = "") {
    if (!terminalOutput) return;
    const div = document.createElement("div");
    div.className = `term-line ${cls}`.trim();
    div.textContent = text;
    terminalOutput.appendChild(div);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  function openTerminalModal() {
    if (!terminalModal) return;
    mobileNavDrawer?.classList.add("hidden");
    if (!termBooted) {
      termBooted = true;
      appendTermLine("PK-24/06 Interactive Shell v1.0 — Pholosho Kwetepane", "term-accent");
      appendTermLine("Type 'help' to see available commands.", "term-muted");
    }
    terminalModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    setTimeout(() => terminalInput?.focus(), 30);
  }

  function closeTerminalModal() {
    if (!terminalModal) return;
    terminalModal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function runTerminalCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    appendTermLine(`pholosho@pk-24-06:~$ ${raw}`, "term-cmd");
    if (!cmd) return;

    const responses = {
      help: [
        "Available commands:",
        "  whoami     — About Pholosho Kwetepane",
        "  pk         — Decode PK-24/06",
        "  education  — Degrees (UNISA & UJ)",
        "  skills     — Core tech stack",
        "  projects   — List Apps & Games",
        "  contact    — Email & social links",
        "  cv         — Open in-page CV preview",
        "  snake      — Launch playable Snake demo",
        "  theme      — Toggle Light / Dark mode",
        "  clear      — Clear terminal",
        "  exit       — Close terminal",
      ].join("\n"),
      whoami:
        "Pholosho Kwetepane (PK-24/06) — Full-Stack Python & JavaScript Developer based in South Africa.",
      pk: "PK = Pholosho Kwetepane (Initials) | 24/06 = 24 June (Birthday).",
      education:
        "• BSc in Computing — UNISA (2024 – 2026)\n• BSc in Applied Mathematics & Computer Science — University of Johannesburg (2022 – 2023)",
      skills:
        "Backend: Python 3, Flask, REST APIs, SQLite/PostgreSQL, C++\nFrontend: JavaScript (ES6+), HTML5 Canvas, Responsive CSS, PWA\nTooling: Git, GitHub, Firebase, Vercel, Gunicorn",
      projects:
        "1. FaithTrack (Web App) — https://faith-track.vercel.app\n2. Classic Snake Game (C++17) — https://github.com/PK-24316/Classic-Snake-Game (type 'snake' for web demo)\n3. CodeCampus (Web App) — Currently under construction",
      contact:
        "Email: pholosho.k24@icloud.com\nGitHub: https://github.com/pk-24316\nLinkedIn: https://linkedin.com/in/Pholosho\nInstagram: https://instagram.com/thepk.dude",
    };

    if (cmd === "clear") {
      if (terminalOutput) terminalOutput.innerHTML = "";
      return;
    }
    if (cmd === "exit") {
      closeTerminalModal();
      return;
    }
    if (cmd === "cv") {
      closeTerminalModal();
      openCvModal(hasCvFlag);
      return;
    }
    if (cmd === "snake") {
      closeTerminalModal();
      openSnakeModal();
      return;
    }
    if (cmd === "theme") {
      themeToggle?.click();
      appendTermLine("Toggled theme.", "term-accent");
      return;
    }
    if (responses[cmd]) {
      appendTermLine(responses[cmd]);
      return;
    }
    appendTermLine(`Command not found: '${raw}'. Type 'help' for a list of commands.`, "term-muted");
  }

  terminalOpenBtn?.addEventListener("click", openTerminalModal);
  document.querySelectorAll(".terminal-open-trigger").forEach((el) => {
    el.addEventListener("click", openTerminalModal);
  });
  terminalCloseBtn?.addEventListener("click", closeTerminalModal);
  terminalModal?.addEventListener("click", (e) => {
    if (e.target === terminalModal) {
      closeTerminalModal();
      return;
    }
    if (e.target.closest(".terminal-output") || e.target.closest(".terminal-input-row")) {
      terminalInput?.focus();
    }
  });

  document.querySelectorAll(".term-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const cmd = chip.dataset.termCmd || "";
      if (cmd) {
        termHistory.unshift(cmd);
        termHistIdx = -1;
        runTerminalCommand(cmd);
        terminalInput?.focus();
      }
    });
  });

  terminalForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = terminalInput.value;
    if (val.trim()) {
      termHistory.unshift(val.trim());
      termHistIdx = -1;
    }
    runTerminalCommand(val);
    terminalInput.value = "";
  });

  terminalInput?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && termHistory.length) {
      e.preventDefault();
      termHistIdx = Math.min(termHistory.length - 1, termHistIdx + 1);
      terminalInput.value = termHistory[termHistIdx];
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (termHistIdx > 0) {
        termHistIdx -= 1;
        terminalInput.value = termHistory[termHistIdx];
      } else {
        termHistIdx = -1;
        terminalInput.value = "";
      }
    }
  });

  // Init
  initTheme();
  init3DBackground();
  initScrollMicroInteractions();
  initSouthAfricaClock();
  updateScrollProgress();
  fetchProjects();
  fetchGitHub();
})();
