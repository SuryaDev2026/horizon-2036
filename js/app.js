(function () {
  const Data = window.HorizonData;
  const Store = window.HorizonStorage;
  const AudioFX = window.HorizonAudio;

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(text) {
    return String(text)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function showToast(message) {
    const container = $("toast-container");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    window.setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  /* -------------------------------------------------------------
     HUD, GREETING, COUNTDOWN & PILLARS
  ------------------------------------------------------------- */
  function updateGreeting() {
    const hour = new Date().getHours();
    let part = "Good evening";
    if (hour < 12) part = "Good morning";
    else if (hour < 17) part = "Good afternoon";
    $("hero-greeting").textContent = `${part}, Surya • Your 2036 Gateway is open`;
  }

  function updateCountdown() {
    const target = new Date("2036-12-13T12:30:00+05:30").getTime();
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    $("cd-days").textContent = String(days);
    $("cd-hours").textContent = String(hours).padStart(2, "0");
    $("cd-minutes").textContent = String(minutes).padStart(2, "0");
    $("cd-seconds").textContent = String(seconds).padStart(2, "0");
  }

  function setText(id, val) {
    const el = $(id);
    if (el) el.textContent = val;
  }

  function refreshHUD() {
    const state = Store.getState();
    const rank = Store.getRank();
    const stampsCount = state.stampedCountries.length;
    const totalCountries = Data.destinations.length;

    setText("nav-rank", rank);
    setText("nav-xp", `${state.xp} XP`);
    setText("nav-stamps", `${stampsCount}/${totalCountries}`);

    setText("streak-count", String(state.streak));
    setText("gym-rank", rank);
    setText("gym-xp", String(state.xp));
    setText("gym-solved", String(state.solvedPuzzles.length));
    setText("gym-memory-best", String(state.bestMemoryLevel));
    setText("gym-sprint-best", String(state.bestSprintScore));
    setText("discoveries-viewed", String(state.discoveriesViewed));
    setText("passport-progress", `${stampsCount} / ${totalCountries} Stamped`);
    setText("focus-sessions-count", String(state.focusSessions));

    document.querySelectorAll(".pillar-card").forEach((card) => {
      const key = card.dataset.pillar;
      card.classList.toggle("done", Boolean(state.pillars[key]));
    });
  }

  function initPillarsAndSpark() {
    document.querySelectorAll(".pillar-card").forEach((card) => {
      card.addEventListener("click", () => {
        const key = card.dataset.pillar;
        const done = Store.togglePillar(key);
        refreshHUD();
        if (done) {
          AudioFX.playChime();
          showToast("Daily Pillar completed! +15 Mind XP");
        }
      });
    });

    let quoteIdx = Math.floor(Math.random() * Data.quotes.length);
    const renderSpark = () => {
      const q = Data.quotes[quoteIdx];
      $("spark-quote").textContent = `"${q.text}" — ${q.author}`;
    };
    renderSpark();

    $("shuffle-spark-btn").addEventListener("click", () => {
      quoteIdx = (quoteIdx + 1) % Data.quotes.length;
      renderSpark();
    });
  }

  /* -------------------------------------------------------------
     WORLD TOUR ATLAS, DISCOVERY DECK, PASSPORT & DOSSIER MODAL
  ------------------------------------------------------------- */
  let currentAtlasFilter = "all";
  let activeModalCountryId = null;

  function renderAtlas() {
    const state = Store.getState();
    const grid = $("atlas-grid");
    const items = Data.destinations.filter((dest) => {
      if (currentAtlasFilter === "all") return true;
      if (currentAtlasFilter === "bucket") return state.bucketList.includes(dest.id);
      return dest.category === currentAtlasFilter;
    });

    if (items.length === 0) {
      grid.innerHTML =
        '<div class="glass-panel" style="grid-column: 1 / -1; padding: 1.5rem; text-align: center;">No destinations in your Bucket List yet. Open any country dossier to save one!</div>';
      return;
    }

    grid.innerHTML = items
      .map((dest) => {
        const isStamped = state.stampedCountries.includes(dest.id);
        const mediaHtml = dest.image
          ? `<img src="${escapeHtml(dest.image)}" alt="${escapeHtml(dest.country)}" loading="lazy" />`
          : "";
        return `
          <article class="country-card" data-country-id="${escapeHtml(dest.id)}">
            <div class="country-visual" style="background: ${dest.gradient};">
              ${mediaHtml}
              <div class="country-visual-labels">
                <div class="country-name-row">
                  <span>${dest.flag}</span>
                  <span>${escapeHtml(dest.country)}</span>
                </div>
                ${isStamped ? '<span class="stamp-chip">✓ STAMPED</span>' : ""}
              </div>
            </div>
            <div class="country-card-body">
              <p>${escapeHtml(dest.tagline)}</p>
              <div class="country-tags">
                <span class="mini-tag">${escapeHtml(dest.region)}</span>
                ${
                  dest.camperFriendly
                    ? '<span class="mini-tag mini-tag-camper">Camper Van Ready</span>'
                    : ""
                }
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll(".country-card").forEach((card) => {
      card.addEventListener("click", () => openCountryModal(card.dataset.countryId));
    });
  }

  function renderPassport() {
    const state = Store.getState();
    const grid = $("passport-grid");
    grid.innerHTML = Data.destinations
      .map((dest) => {
        const stamped = state.stampedCountries.includes(dest.id);
        return `
          <button type="button" class="passport-stamp ${stamped ? "stamped" : ""}" data-country-id="${escapeHtml(dest.id)}">
            <span class="flag">${dest.flag}</span>
            <span>${escapeHtml(dest.country)}</span>
          </button>
        `;
      })
      .join("");

    grid.querySelectorAll(".passport-stamp").forEach((btn) => {
      btn.addEventListener("click", () => openCountryModal(btn.dataset.countryId));
    });
  }

  function updateModalButtons(destId) {
    const state = Store.getState();
    const stamped = state.stampedCountries.includes(destId);
    const bucketed = state.bucketList.includes(destId);

    const stampBtn = $("modal-stamp-btn");
    stampBtn.textContent = stamped
      ? "✓ Passport Stamped (Click to Unstamp)"
      : "Stamp My Passport (+25 XP)";

    const bucketBtn = $("modal-bucket-btn");
    bucketBtn.textContent = bucketed ? "★ Saved in Bucket List" : "☆ Save to Bucket List";
  }

  function openCountryModal(countryId) {
    const dest = Data.destinations.find((d) => d.id === countryId);
    if (!dest) return;
    activeModalCountryId = dest.id;

    const banner = $("modal-banner");
    if (dest.image) {
      banner.style.backgroundImage = `linear-gradient(180deg, rgba(7,11,20,0.12), rgba(13,20,36,0.92)), url('${dest.image}')`;
    } else {
      banner.style.backgroundImage = dest.gradient;
    }

    $("modal-coords").textContent = dest.coordinates;
    $("modal-season").textContent = `Best Season: ${dest.bestSeason}`;
    $("modal-country-title").textContent = `${dest.flag} ${dest.country}`;
    $("modal-tagline").textContent = dest.tagline;
    $("modal-camper-guide").textContent = dest.camperGuide;
    $("modal-dream-note").textContent = `2036 Vision: ${dest.dreamNote}`;

    $("modal-cities").innerHTML = dest.cities
      .map((city) => `<span class="city-chip">${escapeHtml(city)}</span>`)
      .join("");

    $("modal-facts").innerHTML = dest.facts
      .map((fact) => `<li>${escapeHtml(fact)}</li>`)
      .join("");

    $("modal-itinerary").innerHTML = dest.itinerary
      .map((step) => `<li>${escapeHtml(step)}</li>`)
      .join("");

    updateModalButtons(dest.id);
    $("country-modal").classList.remove("hidden");
  }

  function closeCountryModal() {
    $("country-modal").classList.add("hidden");
    activeModalCountryId = null;
  }

  function initWorldTour() {
    document.querySelectorAll("[data-open-country]").forEach((card) => {
      card.addEventListener("click", () => openCountryModal(card.dataset.openCountry));
    });

    $("atlas-filters").querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        $("atlas-filters")
          .querySelectorAll(".filter-btn")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentAtlasFilter = btn.dataset.filter;
        renderAtlas();
      });
    });

    $("modal-close-btn").addEventListener("click", closeCountryModal);
    $("country-modal").addEventListener("click", (e) => {
      if (e.target === $("country-modal")) closeCountryModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && activeModalCountryId) closeCountryModal();
    });

    $("modal-stamp-btn").addEventListener("click", () => {
      if (!activeModalCountryId) return;
      const stamped = Store.toggleStamp(activeModalCountryId);
      updateModalButtons(activeModalCountryId);
      renderAtlas();
      renderPassport();
      refreshHUD();
      if (stamped) {
        AudioFX.playChime();
        showToast("Passport Stamped! +25 Mind XP");
      }
    });

    $("modal-bucket-btn").addEventListener("click", () => {
      if (!activeModalCountryId) return;
      const saved = Store.toggleBucket(activeModalCountryId);
      updateModalButtons(activeModalCountryId);
      renderAtlas();
      showToast(saved ? "Saved to your World Tour Bucket List!" : "Removed from Bucket List.");
    });

    // Discovery Deck
    let discoveryIdx = 0;
    const renderDiscovery = () => {
      const item = Data.discoveries[discoveryIdx];
      $("discovery-counter").textContent = `Fact #${discoveryIdx + 1} of ${Data.discoveries.length}`;
      $("discovery-location").textContent = `${item.city}, ${item.country}`;
      $("discovery-category").textContent = item.category;
      $("discovery-fact").textContent = item.fact;
    };
    renderDiscovery();

    $("next-discovery-btn").addEventListener("click", () => {
      discoveryIdx = (discoveryIdx + 1) % Data.discoveries.length;
      Store.recordDiscovery();
      renderDiscovery();
      refreshHUD();
      showToast("New city insight unlocked! +5 Mind XP");
    });

    renderAtlas();
    renderPassport();
  }

  /* -------------------------------------------------------------
     IQ & MIND GYM (LOGIC, SEQUENCES, MEMORY MATRIX, SPRINT)
  ------------------------------------------------------------- */
  function initMindGym() {
    // Tab switching
    const tabBtns = document.querySelectorAll("[data-gym-tab]");
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        tabBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const target = btn.dataset.gymTab;
        document.querySelectorAll(".gym-panel").forEach((panel) => {
          panel.classList.toggle("active", panel.id === `tab-${target}`);
        });
      });
    });

    // --- 1. Logic & Deduction ---
    let logicDiff = "all";
    let logicIdx = 0;
    let logicAnswered = false;

    function getFilteredLogic() {
      if (logicDiff === "all") return Data.logicPuzzles;
      return Data.logicPuzzles.filter((p) => p.difficulty === logicDiff);
    }

    function renderLogicPuzzle() {
      const list = getFilteredLogic();
      if (logicIdx >= list.length) logicIdx = 0;
      const p = list[logicIdx];
      logicAnswered = false;

      $("logic-counter").textContent = `${logicIdx + 1} / ${list.length}`;
      $("logic-diff-badge").textContent = `${p.difficulty.toUpperCase()} • +${p.xp} XP`;
      const isSolved = Store.getState().solvedPuzzles.includes(p.id);
      $("logic-solved-badge").classList.toggle("hidden", !isSolved);
      $("logic-title").textContent = p.title;
      $("logic-question").textContent = p.question;

      $("logic-hint-box").textContent = `Hint: ${p.hint}`;
      $("logic-hint-box").classList.add("hidden");
      $("logic-feedback-box").classList.add("hidden");

      const optsEl = $("logic-options");
      optsEl.innerHTML = p.options
        .map(
          (opt, idx) =>
            `<button type="button" class="option-btn" data-opt-idx="${idx}">${escapeHtml(opt)}</button>`
        )
        .join("");

      optsEl.querySelectorAll(".option-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (logicAnswered) return;
          logicAnswered = true;
          const chosen = Number(btn.dataset.optIdx);
          const allBtns = optsEl.querySelectorAll(".option-btn");
          allBtns.forEach((b) => {
            b.disabled = true;
          });
          allBtns[p.correctIndex].classList.add("correct");

          const fb = $("logic-feedback-box");
          fb.classList.remove("hidden", "ok", "err");
          if (chosen === p.correctIndex) {
            const newlySolved = Store.markPuzzleSolved(p.id, p.xp);
            fb.classList.add("ok");
            fb.textContent = `Correct! ${p.explanation}${
              newlySolved ? ` (+${p.xp} Mind XP awarded)` : ""
            }`;
            $("logic-solved-badge").classList.remove("hidden");
            refreshHUD();
            if (newlySolved) AudioFX.playChime();
          } else {
            btn.classList.add("wrong");
            fb.classList.add("err");
            fb.textContent = `Not quite. ${p.explanation}`;
          }
        });
      });
    }

    $("logic-difficulty")
      .querySelectorAll(".filter-btn")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          $("logic-difficulty")
            .querySelectorAll(".filter-btn")
            .forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          logicDiff = btn.dataset.diff;
          logicIdx = 0;
          renderLogicPuzzle();
        });
      });

    $("logic-prev").addEventListener("click", () => {
      const list = getFilteredLogic();
      logicIdx = (logicIdx - 1 + list.length) % list.length;
      renderLogicPuzzle();
    });
    $("logic-next").addEventListener("click", () => {
      const list = getFilteredLogic();
      logicIdx = (logicIdx + 1) % list.length;
      renderLogicPuzzle();
    });
    $("logic-hint-btn").addEventListener("click", () => {
      $("logic-hint-box").classList.toggle("hidden");
    });

    renderLogicPuzzle();

    // --- 2. Number & Pattern Sequences ---
    let seqIdx = 0;
    let currentSeqPuzzle = Data.sequencePuzzles[0];
    let seqAnswered = false;

    function renderSequencePuzzle(customPuzzle) {
      currentSeqPuzzle = customPuzzle || Data.sequencePuzzles[seqIdx];
      seqAnswered = false;
      const p = currentSeqPuzzle;

      $("seq-counter").textContent = p.procedural
        ? "Procedural Mode"
        : `${seqIdx + 1} / ${Data.sequencePuzzles.length}`;
      $("seq-diff-badge").textContent = `${p.difficulty.toUpperCase()} • +${p.xp} XP`;
      const isSolved = !p.procedural && Store.getState().solvedPuzzles.includes(p.id);
      $("seq-solved-badge").classList.toggle("hidden", !isSolved);

      $("seq-display").textContent = p.sequence;
      $("seq-hint-box").textContent = `Hint: ${p.hint}`;
      $("seq-hint-box").classList.add("hidden");
      $("seq-feedback-box").classList.add("hidden");

      const optsEl = $("seq-options");
      optsEl.innerHTML = p.options
        .map(
          (opt, idx) =>
            `<button type="button" class="option-btn" data-opt-idx="${idx}">${escapeHtml(opt)}</button>`
        )
        .join("");

      optsEl.querySelectorAll(".option-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (seqAnswered) return;
          seqAnswered = true;
          const chosen = Number(btn.dataset.optIdx);
          const allBtns = optsEl.querySelectorAll(".option-btn");
          allBtns.forEach((b) => {
            b.disabled = true;
          });
          allBtns[p.correctIndex].classList.add("correct");

          const fb = $("seq-feedback-box");
          fb.classList.remove("hidden", "ok", "err");
          if (chosen === p.correctIndex) {
            const newlySolved = Store.markPuzzleSolved(p.id, p.xp);
            fb.classList.add("ok");
            fb.textContent = `Brilliant! ${p.explanation}${
              newlySolved ? ` (+${p.xp} Mind XP)` : ""
            }`;
            $("seq-solved-badge").classList.remove("hidden");
            refreshHUD();
            if (newlySolved) AudioFX.playChime();
          } else {
            btn.classList.add("wrong");
            fb.classList.add("err");
            fb.textContent = `Incorrect. ${p.explanation}`;
          }
        });
      });
    }

    $("seq-prev").addEventListener("click", () => {
      seqIdx = (seqIdx - 1 + Data.sequencePuzzles.length) % Data.sequencePuzzles.length;
      renderSequencePuzzle(null);
    });
    $("seq-next").addEventListener("click", () => {
      seqIdx = (seqIdx + 1) % Data.sequencePuzzles.length;
      renderSequencePuzzle(null);
    });
    $("seq-procedural-btn").addEventListener("click", () => {
      renderSequencePuzzle(Data.generateSequencePuzzle());
    });
    $("seq-hint-btn").addEventListener("click", () => {
      $("seq-hint-box").classList.toggle("hidden");
    });

    renderSequencePuzzle(null);

    // --- 3. Visual Memory Matrix ---
    let memLevel = 1;
    let memLives = 3;
    let memPattern = new Set();
    let memPicked = new Set();
    let memPhase = "idle"; // idle | preview | input
    let memTimeout = null;

    function getMatrixSpec(level) {
      if (level <= 2) return { size: 3, targets: 3 + level };
      if (level <= 5) return { size: 4, targets: 4 + (level - 2) };
      return { size: 5, targets: Math.min(12, 6 + (level - 5)) };
    }

    function renderMemoryBoard(size) {
      const board = $("mem-board");
      board.style.setProperty("--grid-cols", String(size));
      const total = size * size;
      board.innerHTML = Array.from({ length: total }, (_, idx) => {
        return `<button type="button" class="mem-tile" data-tile="${idx}" aria-label="Memory tile ${idx + 1}"></button>`;
      }).join("");

      board.querySelectorAll(".mem-tile").forEach((tile) => {
        tile.addEventListener("click", () => handleMemoryTileClick(tile));
      });
    }

    function updateMemoryHud() {
      $("mem-level").textContent = String(memLevel);
      $("mem-lives").textContent = "♥".repeat(memLives) || "0";
    }

    function startMemoryLevel() {
      window.clearTimeout(memTimeout);
      const spec = getMatrixSpec(memLevel);
      renderMemoryBoard(spec.size);
      updateMemoryHud();

      const total = spec.size * spec.size;
      memPattern = new Set();
      while (memPattern.size < spec.targets) {
        memPattern.add(Math.floor(Math.random() * total));
      }
      memPicked = new Set();
      memPhase = "preview";
      $("mem-status").textContent = `Level ${memLevel}: Memorize ${spec.targets} glowing tiles...`;

      const tiles = $("mem-board").querySelectorAll(".mem-tile");
      memPattern.forEach((idx) => tiles[idx].classList.add("lit"));

      memTimeout = window.setTimeout(() => {
        tiles.forEach((t) => t.classList.remove("lit"));
        memPhase = "input";
        $("mem-status").textContent = `Recall ${spec.targets} tiles now!`;
      }, 1400 + memLevel * 120);
    }

    function handleMemoryTileClick(tile) {
      if (memPhase !== "input") return;
      const idx = Number(tile.dataset.tile);
      if (memPicked.has(idx)) return;

      if (memPattern.has(idx)) {
        memPicked.add(idx);
        tile.classList.add("correct");
        if (memPicked.size === memPattern.size) {
          memPhase = "idle";
          const xp = 15 + memLevel * 5;
          Store.addXP(xp);
          Store.markPillarComplete("iq");
          const isRec = Store.updateBestMemoryLevel(memLevel);
          refreshHUD();
          AudioFX.playChime();
          $("mem-status").textContent = `Level ${memLevel} Cleared! +${xp} XP${
            isRec ? " (New Personal Best!)" : ""
          }`;
          memLevel += 1;
          memTimeout = window.setTimeout(startMemoryLevel, 1100);
        }
      } else {
        tile.classList.add("wrong");
        memLives -= 1;
        updateMemoryHud();
        if (memLives <= 0) {
          memPhase = "idle";
          $("mem-status").textContent = `Matrix complete! Reached Level ${memLevel}. Press Start Matrix to play again.`;
          $("mem-start-btn").textContent = "Play Again";
        } else {
          $("mem-status").textContent = `Wrong tile! ${memLives} ${
            memLives === 1 ? "life" : "lives"
          } left—keep recalling!`;
        }
      }
    }

    renderMemoryBoard(3);
    $("mem-start-btn").addEventListener("click", () => {
      memLevel = 1;
      memLives = 3;
      $("mem-start-btn").textContent = "Restart Matrix";
      startMemoryLevel();
    });

    // --- 4. 60-Second Agility Sprint ---
    let sprintTimerId = null;
    let sprintRemaining = 60;
    let sprintScore = 0;
    let sprintStreak = 0;
    let sprintCorrect = 0;
    let sprintTotal = 0;
    let sprintActive = false;
    let sprintAnswer = 0;

    function generateSprintQuestion() {
      const opType = Math.floor(Math.random() * 3);
      let a = 0;
      let b = 0;
      let label = "";

      if (opType === 0) {
        a = Math.floor(Math.random() * 45) + 12;
        b = Math.floor(Math.random() * 39) + 11;
        sprintAnswer = a + b;
        label = `${a} + ${b} = ?`;
      } else if (opType === 1) {
        a = Math.floor(Math.random() * 60) + 35;
        b = Math.floor(Math.random() * 28) + 8;
        sprintAnswer = a - b;
        label = `${a} − ${b} = ?`;
      } else {
        a = Math.floor(Math.random() * 14) + 6;
        b = Math.floor(Math.random() * 11) + 4;
        sprintAnswer = a * b;
        label = `${a} × ${b} = ?`;
      }

      const opts = new Set([sprintAnswer]);
      const shifts = [-10, -4, -2, 2, 4, 10, -6, 6];
      while (opts.size < 4) {
        const cand = sprintAnswer + shifts[Math.floor(Math.random() * shifts.length)];
        if (cand > 0) opts.add(cand);
      }
      const list = Array.from(opts);
      for (let i = list.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }

      $("sprint-question").textContent = label;
      const box = $("sprint-options");
      box.innerHTML = list
        .map(
          (val) => `<button type="button" class="option-btn" data-val="${val}">${val}</button>`
        )
        .join("");

      box.querySelectorAll(".option-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!sprintActive) return;
          sprintTotal += 1;
          const picked = Number(btn.dataset.val);
          if (picked === sprintAnswer) {
            sprintCorrect += 1;
            sprintStreak += 1;
            sprintScore += 10 + Math.min(20, sprintStreak * 2);
          } else {
            sprintStreak = 0;
          }
          $("sprint-score").textContent = String(sprintScore);
          $("sprint-streak").textContent = `${sprintStreak}x`;
          generateSprintQuestion();
        });
      });
    }

    function finishSprint() {
      sprintActive = false;
      window.clearInterval(sprintTimerId);
      const accuracy = sprintTotal > 0 ? Math.round((sprintCorrect / sprintTotal) * 100) : 0;
      const isBest = Store.updateBestSprintScore(sprintScore);
      const earnedXp = Math.max(10, Math.round(sprintScore / 5));
      Store.addXP(earnedXp);
      Store.markPillarComplete("iq");
      refreshHUD();
      AudioFX.playChime();

      $("sprint-question").textContent = "Time's Up!";
      $("sprint-options").innerHTML = "";
      const summary = $("sprint-summary");
      summary.classList.remove("hidden");
      summary.textContent = `Final Score: ${sprintScore} (${sprintCorrect}/${sprintTotal} correct, ${accuracy}% accuracy). Earned +${earnedXp} Mind XP!${
        isBest ? " ★ New Personal Best!" : ""
      }`;
      $("sprint-start-btn").textContent = "Run Another Sprint";
      $("sprint-start-btn").disabled = false;
    }

    $("sprint-start-btn").addEventListener("click", () => {
      window.clearInterval(sprintTimerId);
      sprintRemaining = 60;
      sprintScore = 0;
      sprintStreak = 0;
      sprintCorrect = 0;
      sprintTotal = 0;
      sprintActive = true;

      $("sprint-time").textContent = "60s";
      $("sprint-score").textContent = "0";
      $("sprint-streak").textContent = "0x";
      $("sprint-summary").classList.add("hidden");
      $("sprint-start-btn").disabled = true;

      generateSprintQuestion();
      sprintTimerId = window.setInterval(() => {
        sprintRemaining -= 1;
        $("sprint-time").textContent = `${sprintRemaining}s`;
        if (sprintRemaining <= 0) {
          finishSprint();
        }
      }, 1000);
    });
  }

  /* -------------------------------------------------------------
     MANIFESTATION STUDIO (RITUAL, JOURNAL, MILESTONES, LETTER)
  ------------------------------------------------------------- */
  function initManifestationStudio() {
    // Affirmations
    let affIdx = 0;
    const renderAffirmation = () => {
      $("affirmation-box").textContent = `"${Data.affirmations[affIdx]}"`;
    };
    renderAffirmation();
    $("ritual-affirm-btn").addEventListener("click", () => {
      affIdx = (affIdx + 1) % Data.affirmations.length;
      renderAffirmation();
    });

    // 60s Breathing & Visualization Ritual
    let ritualTimer = null;
    let ritualSec = 60;
    let ritualRunning = false;

    function stopRitual(completed) {
      ritualRunning = false;
      window.clearInterval(ritualTimer);
      $("breathing-orb").classList.remove("inhale", "hold", "exhale");
      $("orb-phase").textContent = completed ? "Aligned" : "Ready";
      $("ritual-start-btn").textContent = "Start 60s Ritual";
      $("ritual-timer").textContent = "60s";
      if (completed) {
        Store.addXP(20);
        Store.markPillarComplete("manifest");
        refreshHUD();
        AudioFX.playChime();
        showToast("2036 Visualization complete! +20 Mind XP");
      }
    }

    $("ritual-start-btn").addEventListener("click", () => {
      if (ritualRunning) {
        stopRitual(false);
        return;
      }
      ritualRunning = true;
      ritualSec = 60;
      $("ritual-start-btn").textContent = "Stop Ritual";

      const updatePhase = () => {
        const elapsed = 60 - ritualSec;
        const cycle = elapsed % 14; // 4s inhale, 4s hold, 6s exhale
        const orb = $("breathing-orb");
        orb.classList.remove("inhale", "hold", "exhale");
        if (cycle < 4) {
          orb.classList.add("inhale");
          $("orb-phase").textContent = "Inhale";
        } else if (cycle < 8) {
          orb.classList.add("hold");
          $("orb-phase").textContent = "Hold";
        } else {
          orb.classList.add("exhale");
          $("orb-phase").textContent = "Exhale";
        }

        const stepIdx = Math.min(
          Data.visualizationSteps.length - 1,
          Math.floor(elapsed / 15)
        );
        const step = Data.visualizationSteps[stepIdx];
        $("ritual-step-title").textContent = step.title;
        $("ritual-cue").textContent = step.cue;
        $("ritual-timer").textContent = `${ritualSec}s`;
      };

      updatePhase();
      ritualTimer = window.setInterval(() => {
        ritualSec -= 1;
        if (ritualSec <= 0) {
          stopRitual(true);
        } else {
          updatePhase();
        }
      }, 1000);
    });

    // Journal
    function renderJournal() {
      const entries = Store.getState().journal;
      const list = $("journal-list");
      if (entries.length === 0) {
        list.innerHTML =
          '<p class="muted-note">No manifestation entries locked yet. Write your first 2036 intention above.</p>';
        return;
      }
      list.innerHTML = entries
        .map(
          (e) => `
          <div class="journal-entry">
            <div class="journal-entry-head">
              <span class="mono">${escapeHtml(e.date)}</span>
              <button type="button" class="icon-delete" data-del-journal="${escapeHtml(e.id)}" aria-label="Delete entry">✕</button>
            </div>
            <div><strong>Vision:</strong> ${escapeHtml(e.vision)}</div>
            <div class="muted-note"><strong>Today's Action:</strong> ${escapeHtml(e.action)}</div>
          </div>
        `
        )
        .join("");

      list.querySelectorAll("[data-del-journal]").forEach((btn) => {
        btn.addEventListener("click", () => {
          Store.deleteJournalEntry(btn.dataset.delJournal);
          renderJournal();
        });
      });
    }

    $("journal-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const vision = $("journal-vision").value.trim();
      const action = $("journal-action").value.trim();
      if (!vision || !action) return;
      Store.addJournalEntry(vision, action);
      $("journal-vision").value = "";
      $("journal-action").value = "";
      renderJournal();
      refreshHUD();
      AudioFX.playChime();
      showToast("Daily Manifestation locked! +20 Mind XP");
    });

    renderJournal();

    // Milestones
    function renderMilestones() {
      const items = Store.getState().milestones;
      const completed = items.filter((m) => m.completed).length;
      const pct = items.length > 0 ? Math.round((completed / items.length) * 100) : 0;
      $("milestone-progress-text").textContent = `${completed} / ${items.length} Completed`;
      $("milestone-progress-bar").style.width = `${pct}%`;

      const list = $("milestone-list");
      list.innerHTML = items
        .map(
          (m) => `
          <div class="milestone-item ${m.completed ? "completed" : ""}">
            <input type="checkbox" ${m.completed ? "checked" : ""} data-toggle-ms="${escapeHtml(m.id)}" aria-label="Mark milestone complete" />
            <span class="ms-title">${escapeHtml(m.title)}</span>
            <span class="ms-year">${escapeHtml(m.horizon)}</span>
            <button type="button" class="icon-delete" data-del-ms="${escapeHtml(m.id)}" aria-label="Remove milestone">✕</button>
          </div>
        `
        )
        .join("");

      list.querySelectorAll("[data-toggle-ms]").forEach((box) => {
        box.addEventListener("change", () => {
          const done = Store.toggleMilestone(box.dataset.toggleMs);
          renderMilestones();
          refreshHUD();
          if (done) {
            AudioFX.playChime();
            showToast("2036 Milestone achieved! +20 Mind XP");
          }
        });
      });

      list.querySelectorAll("[data-del-ms]").forEach((btn) => {
        btn.addEventListener("click", () => {
          Store.deleteMilestone(btn.dataset.delMs);
          renderMilestones();
        });
      });
    }

    $("milestone-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const title = $("milestone-title-input").value.trim();
      const year = $("milestone-year-input").value.trim() || "2036";
      if (!title) return;
      Store.addMilestone(title, year, "Vision");
      $("milestone-title-input").value = "";
      renderMilestones();
      refreshHUD();
      showToast("Milestone added to your 2036 roadmap! +10 XP");
    });

    renderMilestones();

    // Letter from 2036
    $("letter-editor").value = Store.getState().letter;
    $("letter-save-btn").addEventListener("click", () => {
      Store.saveLetter($("letter-editor").value);
      showToast("Letter from 2036 saved.");
    });
    $("letter-reset-btn").addEventListener("click", () => {
      $("letter-editor").value = Store.resetLetter();
      showToast("Letter restored to default.");
    });
  }

  /* -------------------------------------------------------------
     FOCUS SANCTUARY, SOUNDSCAPES & MOTIVATION VAULT
  ------------------------------------------------------------- */
  function initSanctuary() {
    const CIRCUMFERENCE = 490;
    let durationSec = 25 * 60;
    let remainingSec = durationSec;
    let timerInterval = null;
    let running = false;

    function updateTimerUI() {
      const mins = Math.floor(remainingSec / 60);
      const secs = remainingSec % 60;
      $("timer-display").textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
      const progress = durationSec > 0 ? remainingSec / durationSec : 1;
      $("timer-ring-fg").style.strokeDashoffset = String(CIRCUMFERENCE * (1 - progress));
    }

    function stopTimer() {
      running = false;
      window.clearInterval(timerInterval);
      $("timer-toggle-btn").textContent = "Start Focus";
    }

    $("timer-presets")
      .querySelectorAll(".filter-btn")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          stopTimer();
          $("timer-presets")
            .querySelectorAll(".filter-btn")
            .forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          durationSec = Number(btn.dataset.mins) * 60;
          remainingSec = durationSec;
          updateTimerUI();
        });
      });

    $("timer-toggle-btn").addEventListener("click", () => {
      if (running) {
        stopTimer();
        return;
      }
      running = true;
      $("timer-toggle-btn").textContent = "Pause Focus";
      timerInterval = window.setInterval(() => {
        remainingSec -= 1;
        updateTimerUI();
        if (remainingSec <= 0) {
          stopTimer();
          remainingSec = durationSec;
          updateTimerUI();
          Store.completeFocusSession();
          refreshHUD();
          AudioFX.playChime();
          showToast("Deep Work session complete! +30 Mind XP");
        }
      }, 1000);
    });

    $("timer-reset-btn").addEventListener("click", () => {
      stopTimer();
      remainingSec = durationSec;
      updateTimerUI();
    });

    updateTimerUI();

    // Soundscapes
    const soundBtns = $("sound-cards").querySelectorAll(".sound-btn");
    soundBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const active = AudioFX.toggleSound(btn.dataset.sound);
        soundBtns.forEach((b) => b.classList.toggle("active", b.dataset.sound === active));
        $("sound-status").textContent = active ? `Playing: ${active}` : "Muted";
      });
    });

    $("sound-volume").addEventListener("input", (e) => {
      AudioFX.setVolume(e.target.value);
    });

    // Motivation Vault
    let activeQuoteCat = "all";
    function renderQuotes() {
      const items =
        activeQuoteCat === "all"
          ? Data.quotes
          : Data.quotes.filter((q) => q.category === activeQuoteCat);

      $("quotes-grid").innerHTML = items
        .map(
          (q) => `
          <article class="quote-card">
            <p>"${escapeHtml(q.text)}"</p>
            <div class="quote-card-foot">
              <span>${escapeHtml(q.author)}</span>
              <span class="badge">${escapeHtml(q.category)}</span>
            </div>
          </article>
        `
        )
        .join("");
    }

    $("quote-filters")
      .querySelectorAll(".filter-btn")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          $("quote-filters")
            .querySelectorAll(".filter-btn")
            .forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          activeQuoteCat = btn.dataset.qcat;
          renderQuotes();
        });
      });

    renderQuotes();
  }

  /* -------------------------------------------------------------
     FOOTER EXPORT & RESET
  ------------------------------------------------------------- */
  function initFooterControls() {
    $("export-progress-btn").addEventListener("click", () => {
      const blob = new Blob([Store.exportJson()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "horizon-2036-progress.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Progress exported as JSON.");
    });

    $("reset-progress-btn").addEventListener("click", () => {
      const confirmed = window.confirm(
        "Reset all Horizon 2036 XP, solved puzzles, passport stamps, and journal entries?"
      );
      if (!confirmed) return;
      Store.resetAll();
      window.location.reload();
    });
  }

  /* -------------------------------------------------------------
     BOOT
  ------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    if ($("hero-greeting")) {
      updateGreeting();
      updateCountdown();
      window.setInterval(updateCountdown, 1000);
      initPillarsAndSpark();
    }
    if ($("atlas-grid")) initWorldTour();
    if ($("gym-rank")) initMindGym();
    if (document.getElementById("manifestation")) initManifestationStudio();
    if ($("quotes-grid")) initSanctuary();
    if ($("export-progress-btn")) initFooterControls();
    refreshHUD();
  });
})();
