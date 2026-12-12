(() => {
  const storageKey = "turkan-portfolio-progress";
  const xpPerLevel = 100;
  const defaultProgress = { xp: 0, actions: [], view: "gamified" };
  let canPersist = true;

  function loadProgress() {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (!saved) return { ...defaultProgress };

      const parsed = JSON.parse(saved);
      if (
        !parsed ||
        typeof parsed !== "object" ||
        !Number.isFinite(parsed.xp) ||
        parsed.xp < 0 ||
        !Array.isArray(parsed.actions) ||
        (parsed.view !== "standard" && parsed.view !== "gamified")
      ) {
        throw new Error("Saved portfolio progress has an invalid format.");
      }

      return {
        xp: Math.floor(parsed.xp),
        actions: [...new Set(parsed.actions.filter((action) => typeof action === "string"))],
        view: parsed.view
      };
    } catch (error) {
      canPersist = false;
      console.warn("Portfolio progress could not be loaded; this visit will use temporary progress.", error);
      return { ...defaultProgress };
    }
  }

  let progress = loadProgress();

  function saveProgress() {
    if (!canPersist) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch (error) {
      canPersist = false;
      console.warn("Portfolio progress could not be saved; changes will last for this visit only.", error);
    }
  }

  function renderProgress() {
    const level = Math.floor(progress.xp / xpPerLevel) + 1;
    const levelProgress = progress.xp % xpPerLevel;

    document.querySelectorAll("[data-xp]").forEach((element) => {
      element.textContent = String(progress.xp);
    });
    document.querySelectorAll("[data-level]").forEach((element) => {
      element.textContent = `Explorer Lv. ${level}`;
    });
    document.querySelectorAll("[data-level-number]").forEach((element) => {
      element.textContent = String(level);
    });
    document.querySelectorAll("[data-xp-fill]").forEach((element) => {
      element.style.width = `${levelProgress}%`;
      element.setAttribute("aria-valuenow", String(levelProgress));
      element.setAttribute("aria-valuetext", `${levelProgress} of ${xpPerLevel} XP to next level`);
    });
  }

  function awardXP(action, amount) {
    if (progress.actions.includes(action)) return;
    progress.actions.push(action);
    progress.xp += amount;
    saveProgress();
    renderProgress();
  }

  function applyView() {
    const standardView = progress.view === "standard";
    document.body.classList.toggle("standard-view", standardView);
    document.querySelectorAll("[data-view-toggle]").forEach((button) => {
      button.textContent = standardView ? "Gamified View" : "Standard View";
      button.setAttribute("aria-pressed", String(standardView));
    });
  }

  renderProgress();
  applyView();

  document.querySelectorAll("[data-view-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      progress.view = progress.view === "standard" ? "gamified" : "standard";
      saveProgress();
      applyView();
    });
  });

  const page = document.body.dataset.page;
  if (page) awardXP(`page:${page}`, 10);

  document.querySelectorAll("[data-stat]").forEach((button) => {
    button.addEventListener("click", () => {
      const isExpanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!isExpanded));
      button.querySelector(".stat-detail").hidden = isExpanded;
      awardXP(`stat:${button.dataset.stat}`, 8);
    });
  });

  document.querySelectorAll("[data-skill]").forEach((button) => {
    button.addEventListener("click", () => {
      const isExpanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!isExpanded));
      button.querySelector(".skill-detail").hidden = isExpanded;
      awardXP(`skill:${button.dataset.skill}`, 15);
    });
  });

  const modal = document.querySelector("[data-mission-modal]");
  if (modal) {
    const modalTitle = modal.querySelector("[data-modal-title]");
    const modalDescription = modal.querySelector("[data-modal-description]");
    const modalStack = modal.querySelector("[data-modal-stack]");
    const modalKicker = modal.querySelector("[data-modal-kicker]");

    document.querySelectorAll("[data-inspect]").forEach((button) => {
      button.addEventListener("click", () => {
        modalTitle.textContent = button.dataset.title;
        modalDescription.textContent = button.dataset.description;
        modalStack.textContent = button.dataset.stack;
        modalKicker.textContent = `MISSION BRIEFING / ${button.dataset.title.toUpperCase()}`;
        modal.showModal();
        awardXP(`mission:${button.dataset.inspect}`, 20);
      });
    });
  }

  const profilePhoto = document.querySelector("[data-profile-photo]");
  if (profilePhoto) {
    const portraitFrame = profilePhoto.closest(".portrait-frame");
    profilePhoto.addEventListener("load", () => portraitFrame.classList.add("has-photo"));
    profilePhoto.addEventListener("error", () => portraitFrame.classList.remove("has-photo"));
    if (profilePhoto.complete && profilePhoto.naturalWidth > 0) {
      portraitFrame.classList.add("has-photo");
    }
  }

  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });
})();
