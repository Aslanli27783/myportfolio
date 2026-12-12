(() => {
  const storageKey = "turkan-portfolio-progress";
  const xpPerLevel = 100;
  const defaultProgress = { xp: 0, actions: [], view: "gamified", themeVersion: 3 };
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
        view: parsed.themeVersion === 3 ? parsed.view : defaultProgress.view,
        themeVersion: 3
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
    if (progress.actions.includes(action)) return false;
    progress.actions.push(action);
    progress.xp += amount;
    saveProgress();
    renderProgress();
    return true;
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
    const modalGallery = modal.querySelector("[data-modal-gallery]");
    const missionImages = {
      "project-1": [
        { src: "assets/images/project1.png", alt: "Breadboard NOT gate circuit with an LED, push button, and transistor" }
      ],
      "hour-of-code": [
        { src: "assets/images/project2.png", alt: "Turkan presenting a Bug Arena activity to a classroom" }
      ],
      robotics: [
        { src: "assets/images/project3.png", alt: "Robot following a rectangular taped track" },
        { src: "assets/images/robotics-course.png", alt: "Robot navigating a taped course" }
      ]
    };

    document.querySelectorAll("[data-inspect]").forEach((button) => {
      button.addEventListener("click", () => {
        modalTitle.textContent = button.dataset.title;
        modalDescription.textContent = button.dataset.description;
        modalStack.textContent = button.dataset.stack;
        modalKicker.textContent = `PROJECT / ${button.dataset.title.toUpperCase()}`;
        modalGallery.replaceChildren();
        (missionImages[button.dataset.inspect] || []).forEach(({ src, alt }) => {
          const image = document.createElement("img");
          image.src = src;
          image.alt = alt;
          modalGallery.appendChild(image);
        });
        modal.showModal();
        awardXP(`mission:${button.dataset.inspect}`, 20);
      });
    });
  }

  const game = document.querySelector("[data-adventure-game]");
  if (game) {
    const stage = game.querySelector("[data-game-stage]");
    const world = game.querySelector("[data-game-world]");
    const playerElement = game.querySelector("[data-game-player]");
    const startScreen = game.querySelector("[data-game-start-screen]");
    const startButton = game.querySelector("[data-game-start]");
    const progressBar = game.querySelector(".game-progress");
    const progressFill = game.querySelector("[data-game-progress]");
    const status = game.querySelector("[data-game-status]");
    const discovery = game.querySelector("[data-game-discovery]");
    const interactButton = game.querySelector("[data-game-interact]");
    const checkpoints = Array.from(game.querySelectorAll("[data-game-landmark]"));
    const crystals = Array.from(game.querySelectorAll("[data-game-crystal]"));
    const keys = new Set();
    const player = { x: 65, y: 0, velocityY: 0 };
    const speed = 285;
    const gravity = 1550;
    const jumpStrength = 590;
    let nearbyCheckpoint = null;
    let gameStarted = false;
    let lastFrameTime = 0;

    function jump() {
      if (!gameStarted || player.y > 0) return;
      player.velocityY = jumpStrength;
      playerElement.classList.add("is-jumping");
    }

    function openCheckpoint(checkpoint) {
      const checkpointId = checkpoint.dataset.gameLandmark;
      const template = document.querySelector(`template[data-game-content="${checkpointId}"]`);
      if (!template) return;

      discovery.replaceChildren(template.content.cloneNode(true));
      discovery.hidden = false;
      const earnedXP = awardXP(`game-checkpoint:${checkpointId}`, 20);
      status.textContent = `${checkpoint.querySelector("strong").textContent} discovered.${earnedXP ? " +20 XP" : " Already explored."}`;
    }

    function interact() {
      if (nearbyCheckpoint) {
        openCheckpoint(nearbyCheckpoint);
      } else {
        status.textContent = "Move closer to a glowing checkpoint to explore it.";
      }
    }

    function updateNearbyCheckpoint() {
      const playerCenter = player.x + playerElement.offsetWidth / 2;
      let closest = null;
      let closestDistance = Infinity;

      checkpoints.forEach((checkpoint) => {
        const checkpointX = Number.parseFloat(getComputedStyle(checkpoint).getPropertyValue("--world-x")) + checkpoint.offsetWidth / 2;
        const distance = Math.abs(playerCenter - checkpointX);
        if (distance < closestDistance) {
          closest = checkpoint;
          closestDistance = distance;
        }
      });

      const nextNearby = closestDistance <= 112 ? closest : null;
      if (nextNearby !== nearbyCheckpoint) {
        if (nearbyCheckpoint) nearbyCheckpoint.classList.remove("is-nearby");
        nearbyCheckpoint = nextNearby;
        interactButton.disabled = !nearbyCheckpoint;
        if (nearbyCheckpoint) {
          nearbyCheckpoint.classList.add("is-nearby");
          const label = nearbyCheckpoint.querySelector(".game-checkpoint strong").textContent;
          game.querySelector("[data-game-title]").textContent = label;
          status.textContent = `${label} is nearby. Press E or tap Explore checkpoint.`;
        } else {
          game.querySelector("[data-game-title]").textContent = "JOURNEY";
          status.textContent = "Keep walking to find the next glowing checkpoint.";
        }
      }
    }

    function updateWorld() {
      const worldWidth = world.offsetWidth;
      const stageWidth = stage.clientWidth;
      const playerWidth = playerElement.offsetWidth;
      player.x = Math.max(0, Math.min(player.x, worldWidth - playerWidth));
      playerElement.style.left = `${player.x}px`;
      playerElement.style.transform = `translateY(${-player.y}px)`;

      const cameraX = Math.max(0, Math.min(player.x - stageWidth * 0.32, worldWidth - stageWidth));
      world.style.transform = `translate3d(${-cameraX}px, 0, 0)`;

      const progress = Math.round((player.x / Math.max(1, worldWidth - playerWidth)) * 100);
      progressFill.style.width = `${progress}%`;
      progressBar.setAttribute("aria-valuenow", String(progress));
      progressBar.setAttribute("aria-valuetext", `${progress}% of the world explored`);
      updateNearbyCheckpoint();
    }

    function updateGame(time) {
      if (!gameStarted) return;
      const delta = Math.min((time - lastFrameTime) / 1000, 0.04);
      lastFrameTime = time;

      let direction = 0;
      if (keys.has("ArrowLeft") || keys.has("a")) direction -= 1;
      if (keys.has("ArrowRight") || keys.has("d")) direction += 1;
      player.x += direction * speed * delta;
      playerElement.classList.toggle("is-moving", direction !== 0);

      if (player.y > 0 || player.velocityY > 0) {
        player.y += player.velocityY * delta;
        player.velocityY -= gravity * delta;
        if (player.y <= 0) {
          player.y = 0;
          player.velocityY = 0;
          playerElement.classList.remove("is-jumping");
        }
      }

      const playerCenter = player.x + playerElement.offsetWidth / 2;
      crystals.forEach((crystal, index) => {
        const crystalX = Number.parseFloat(getComputedStyle(crystal).getPropertyValue("--world-x"));
        if (!crystal.classList.contains("is-collected") && Math.abs(playerCenter - crystalX) < 30) {
          crystal.classList.add("is-collected");
          awardXP(`game-crystal:${index}`, 5);
          status.textContent = "You found a starlight crystal. +5 XP";
        }
      });

      updateWorld();
      requestAnimationFrame(updateGame);
    }

    function startGame() {
      if (gameStarted) return;
      gameStarted = true;
      startScreen.hidden = true;
      status.textContent = "Use the left/right arrows or A/D to move, Space or Up to jump, and E near a checkpoint.";
      stage.focus();
      awardXP("game-start", 10);
      lastFrameTime = performance.now();
      requestAnimationFrame(updateGame);
      updateWorld();
    }

    startButton.addEventListener("click", startGame);
    interactButton.addEventListener("click", interact);
    startScreen.addEventListener("click", (event) => {
      if (event.target === startScreen) startGame();
    });

    game.querySelectorAll("[data-game-move]").forEach((button) => {
      const key = button.dataset.gameMove === "left" ? "ArrowLeft" : "ArrowRight";
      button.addEventListener("pointerdown", (event) => {
        startGame();
        button.dataset.pressStart = String(performance.now());
        keys.add(key);
        if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
      });
      button.addEventListener("pointerup", () => {
        keys.delete(key);
        if (performance.now() - Number(button.dataset.pressStart) < 180) {
          player.x += key === "ArrowLeft" ? -55 : 55;
          updateWorld();
        }
        stage.focus({ preventScroll: true });
      });
      button.addEventListener("pointercancel", () => keys.delete(key));
      button.addEventListener("lostpointercapture", () => keys.delete(key));
      button.addEventListener("click", (event) => {
        if (event.detail === 0) {
          startGame();
          player.x += key === "ArrowLeft" ? -80 : 80;
          updateWorld();
          stage.focus({ preventScroll: true });
        }
      });
    });

    const jumpButton = game.querySelector("[data-game-jump]");
    jumpButton.addEventListener("pointerdown", () => {
      startGame();
      jump();
    });
    jumpButton.addEventListener("pointerup", () => stage.focus({ preventScroll: true }));
    jumpButton.addEventListener("click", (event) => {
      if (event.detail === 0) {
        startGame();
        jump();
        stage.focus({ preventScroll: true });
      }
    });

    checkpoints.forEach((checkpoint) => {
      checkpoint.querySelector("[data-game-checkpoint]").addEventListener("click", () => {
        if (nearbyCheckpoint === checkpoint) openCheckpoint(checkpoint);
        else status.textContent = "Walk closer to this checkpoint, then press E to open it.";
      });
    });

    discovery.addEventListener("click", (event) => {
      if (event.target.closest("[data-game-close]")) {
        discovery.hidden = true;
        discovery.replaceChildren();
        stage.focus();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || (event.target instanceof Element && event.target.closest("a, button, input, textarea, select"))) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (["ArrowLeft", "ArrowRight", "ArrowUp", " ", "a", "d", "w", "e", "Enter", "Escape"].includes(key)) {
        event.preventDefault();
      }
      if (key === "Escape" && !discovery.hidden) {
        discovery.hidden = true;
        discovery.replaceChildren();
        return;
      }
      if (key === "e" || key === "Enter") {
        if (!event.repeat) interact();
        return;
      }
      if (key === " " || key === "ArrowUp" || key === "w") {
        if (!event.repeat) jump();
        return;
      }
      keys.add(key);
    });

    document.addEventListener("keyup", (event) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      keys.delete(key);
    });
    window.addEventListener("blur", () => keys.clear());
    window.addEventListener("resize", updateWorld);

    crystals.forEach((crystal, index) => {
      if (progress.actions.includes(`game-crystal:${index}`)) crystal.classList.add("is-collected");
    });
    updateWorld();
  }

  const memoryGame = document.querySelector("[data-memory-game]");
  if (memoryGame) {
    const board = memoryGame.querySelector("[data-memory-board]");
    const cards = Array.from(memoryGame.querySelectorAll("[data-memory-card]"));
    const movesDisplay = memoryGame.querySelector("[data-memory-moves]");
    const pairsDisplay = memoryGame.querySelector("[data-memory-pairs]");
    const timerDisplay = memoryGame.querySelector("[data-memory-time]");
    const progressBar = memoryGame.querySelector("[data-memory-progress]");
    const progressFill = memoryGame.querySelector("[data-memory-progress-fill]");
    const status = memoryGame.querySelector("[data-memory-status]");
    const winMessage = memoryGame.querySelector("[data-memory-win]");
    const restartButton = memoryGame.querySelector("[data-memory-restart]");
    const totalPairs = cards.length / 2;
    let firstCard = null;
    let locked = false;
    let matchedPairs = 0;
    let moves = 0;
    let elapsedSeconds = 0;
    let startedAt = 0;
    let timerInterval = null;
    let mismatchTimeout = null;

    function formatTime(seconds) {
      const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
      const remainder = (seconds % 60).toString().padStart(2, "0");
      return `${minutes}:${remainder}`;
    }

    function updateProgress() {
      const percentage = totalPairs ? (matchedPairs / totalPairs) * 100 : 0;
      pairsDisplay.textContent = String(matchedPairs);
      movesDisplay.textContent = String(moves);
      progressFill.style.width = `${percentage}%`;
      progressBar.setAttribute("aria-valuenow", String(matchedPairs));
      progressBar.setAttribute("aria-valuetext", `${matchedPairs} of ${totalPairs} pairs matched`);
    }

    function startTimer() {
      if (timerInterval !== null) return;
      startedAt = Date.now() - elapsedSeconds * 1000;
      timerInterval = window.setInterval(() => {
        elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000);
        timerDisplay.textContent = formatTime(elapsedSeconds);
      }, 1000);
    }

    function stopTimer() {
      if (timerInterval !== null) {
        window.clearInterval(timerInterval);
        timerInterval = null;
      }
      if (startedAt) {
        elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000);
        timerDisplay.textContent = formatTime(elapsedSeconds);
      }
    }

    function revealCard(card) {
      card.classList.add("is-revealed");
      card.setAttribute("aria-pressed", "true");
      card.setAttribute("aria-label", card.dataset.memoryLabel);
    }

    function hideCard(card) {
      card.classList.remove("is-revealed");
      card.setAttribute("aria-pressed", "false");
      card.setAttribute("aria-label", `Hidden memory card ${card.dataset.cardNumber}`);
    }

    function completeGame() {
      stopTimer();
      const completionXP = awardXP("memory-game-complete", 25);
      const message = `All pairs matched in ${moves} moves!${completionXP ? " +25 bonus XP." : ""}`;
      status.textContent = message;
      winMessage.textContent = message;
      winMessage.hidden = false;
    }

    function selectCard(card) {
      if (locked || card.disabled || card.classList.contains("is-revealed")) return;
      startTimer();
      revealCard(card);

      if (!firstCard) {
        firstCard = card;
        status.textContent = "Choose one more card.";
        return;
      }

      moves += 1;
      updateProgress();
      const secondCard = card;
      if (firstCard.dataset.pair === secondCard.dataset.pair) {
        const matchedLabel = firstCard.dataset.memoryLabel;
        firstCard.classList.add("is-matched");
        secondCard.classList.add("is-matched");
        firstCard.disabled = true;
        secondCard.disabled = true;
        matchedPairs += 1;
        const pairXP = awardXP(`memory-pair:${firstCard.dataset.pair}`, 5);
        firstCard = null;
        updateProgress();
        status.textContent = `${matchedLabel} pair matched.${pairXP ? " +5 XP." : ""}`;

        if (matchedPairs === totalPairs) completeGame();
        return;
      }

      locked = true;
      status.textContent = "Not a match. Try another pair.";
      mismatchTimeout = window.setTimeout(() => {
        hideCard(firstCard);
        hideCard(secondCard);
        firstCard = null;
        locked = false;
        mismatchTimeout = null;
        status.textContent = "Choose a card to start a pair.";
      }, 850);
    }

    function shuffleCards() {
      const shuffledCards = cards.slice();
      for (let index = shuffledCards.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [shuffledCards[index], shuffledCards[swapIndex]] = [shuffledCards[swapIndex], shuffledCards[index]];
      }
      shuffledCards.forEach((card, index) => {
        card.dataset.cardNumber = String(index + 1);
        card.setAttribute("aria-label", `Hidden memory card ${card.dataset.cardNumber}`);
        board.appendChild(card);
      });
    }

    function restartGame() {
      stopTimer();
      if (mismatchTimeout !== null) {
        window.clearTimeout(mismatchTimeout);
        mismatchTimeout = null;
      }
      firstCard = null;
      locked = false;
      matchedPairs = 0;
      moves = 0;
      elapsedSeconds = 0;
      startedAt = 0;
      timerDisplay.textContent = "00:00";
      winMessage.hidden = true;
      cards.forEach((card) => {
        card.disabled = false;
        card.classList.remove("is-revealed", "is-matched");
        card.setAttribute("aria-pressed", "false");
      });
      updateProgress();
      shuffleCards();
      status.textContent = "Choose a card to start a pair.";
    }

    cards.forEach((card) => card.addEventListener("click", () => selectCard(card)));
    restartButton.addEventListener("click", restartGame);
    restartGame();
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
