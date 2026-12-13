(function () {
  const STORAGE_KEY = "horizon_2036_state_v1";

  function todayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function yesterdayKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function createDefaultState() {
    const milestones = (window.HorizonData.defaultMilestones || []).map((m) => ({
      ...m,
      completed: false
    }));
    return {
      xp: 0,
      streak: 0,
      lastActiveDate: null,
      pillarsDate: todayKey(),
      pillars: {
        craft: false,
        iq: false,
        world: false,
        manifest: false
      },
      solvedPuzzles: [],
      proceduralSolved: 0,
      bestMemoryLevel: 0,
      bestSprintScore: 0,
      stampedCountries: [],
      bucketList: ["new-zealand", "switzerland"],
      discoveriesViewed: 0,
      journal: [],
      milestones,
      letter: window.HorizonData.defaultLetter || "",
      focusSessions: 0
    };
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return createDefaultState();
      }
      const parsed = JSON.parse(raw);
      const defaults = createDefaultState();
      const merged = {
        ...defaults,
        ...parsed,
        pillars: { ...defaults.pillars, ...(parsed.pillars || {}) }
      };

      const today = todayKey();
      if (merged.pillarsDate !== today) {
        merged.pillarsDate = today;
        merged.pillars = {
          craft: false,
          iq: false,
          world: false,
          manifest: false
        };
      }
      return merged;
    } catch (_err) {
      return createDefaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota issues in restricted browsers.
    }
  }

  function touchStreak() {
    const today = todayKey();
    if (state.lastActiveDate === today) {
      return;
    }
    if (state.lastActiveDate === yesterdayKey()) {
      state.streak += 1;
    } else {
      state.streak = 1;
    }
    state.lastActiveDate = today;
  }

  function getRank(xp) {
    if (xp >= 1500) return "2036 Mastermind";
    if (xp >= 900) return "Global Visionary";
    if (xp >= 500) return "Polymath";
    if (xp >= 250) return "Strategist";
    if (xp >= 100) return "Analyst";
    return "Explorer";
  }

  window.HorizonStorage = {
    getState() {
      return state;
    },
    getRank() {
      return getRank(state.xp);
    },
    addXP(amount) {
      state.xp += amount;
      touchStreak();
      saveState();
      return state.xp;
    },
    togglePillar(key) {
      if (!(key in state.pillars)) return false;
      const next = !state.pillars[key];
      state.pillars[key] = next;
      if (next) {
        state.xp += 15;
        touchStreak();
      } else {
        state.xp = Math.max(0, state.xp - 15);
      }
      saveState();
      return next;
    },
    markPillarComplete(key) {
      if (!(key in state.pillars) || state.pillars[key]) return false;
      state.pillars[key] = true;
      state.xp += 15;
      touchStreak();
      saveState();
      return true;
    },
    markPuzzleSolved(puzzleId, xpAward) {
      if (state.solvedPuzzles.includes(puzzleId)) {
        return false;
      }
      state.solvedPuzzles.push(puzzleId);
      if (String(puzzleId).startsWith("proc-")) {
        state.proceduralSolved += 1;
      }
      state.xp += xpAward;
      state.pillars.iq = true;
      touchStreak();
      saveState();
      return true;
    },
    updateBestMemoryLevel(level) {
      let isRecord = false;
      if (level > state.bestMemoryLevel) {
        state.bestMemoryLevel = level;
        isRecord = true;
      }
      saveState();
      return isRecord;
    },
    updateBestSprintScore(score) {
      let isRecord = false;
      if (score > state.bestSprintScore) {
        state.bestSprintScore = score;
        isRecord = true;
      }
      saveState();
      return isRecord;
    },
    toggleStamp(countryId) {
      const idx = state.stampedCountries.indexOf(countryId);
      if (idx === -1) {
        state.stampedCountries.push(countryId);
        state.xp += 25;
        state.pillars.world = true;
        touchStreak();
        saveState();
        return true;
      }
      state.stampedCountries.splice(idx, 1);
      state.xp = Math.max(0, state.xp - 25);
      saveState();
      return false;
    },
    toggleBucket(countryId) {
      const idx = state.bucketList.indexOf(countryId);
      if (idx === -1) {
        state.bucketList.push(countryId);
        saveState();
        return true;
      }
      state.bucketList.splice(idx, 1);
      saveState();
      return false;
    },
    recordDiscovery() {
      state.discoveriesViewed += 1;
      state.xp += 5;
      state.pillars.world = true;
      touchStreak();
      saveState();
    },
    addJournalEntry(visionText, actionText) {
      const entry = {
        id: `j-${Date.now()}`,
        date: new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric"
        }),
        vision: visionText,
        action: actionText
      };
      state.journal.unshift(entry);
      state.xp += 20;
      state.pillars.manifest = true;
      touchStreak();
      saveState();
      return entry;
    },
    deleteJournalEntry(id) {
      state.journal = state.journal.filter((entry) => entry.id !== id);
      saveState();
    },
    toggleMilestone(id) {
      const target = state.milestones.find((m) => m.id === id);
      if (!target) return false;
      target.completed = !target.completed;
      if (target.completed) {
        state.xp += 20;
        touchStreak();
      } else {
        state.xp = Math.max(0, state.xp - 20);
      }
      saveState();
      return target.completed;
    },
    addMilestone(title, horizon, category) {
      const item = {
        id: `ms-${Date.now()}`,
        title,
        horizon: horizon || "2036",
        category: category || "Vision",
        completed: false
      };
      state.milestones.push(item);
      state.xp += 10;
      touchStreak();
      saveState();
      return item;
    },
    deleteMilestone(id) {
      state.milestones = state.milestones.filter((m) => m.id !== id);
      saveState();
    },
    saveLetter(text) {
      state.letter = text;
      saveState();
    },
    resetLetter() {
      state.letter = window.HorizonData.defaultLetter || "";
      saveState();
      return state.letter;
    },
    completeFocusSession() {
      state.focusSessions += 1;
      state.xp += 30;
      state.pillars.craft = true;
      touchStreak();
      saveState();
    },
    exportJson() {
      return JSON.stringify(state, null, 2);
    },
    resetAll() {
      state = createDefaultState();
      saveState();
      return state;
    }
  };
})();
