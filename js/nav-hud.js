(function () {
  document.addEventListener("DOMContentLoaded", function () {
    try {
      const raw = localStorage.getItem("horizon_2036_state_v1");
      if (!raw) return;
      const state = JSON.parse(raw);
      const xp = Number(state.xp || 0);
      const stamps = Array.isArray(state.stampedCountries) ? state.stampedCountries.length : 0;

      let rank = "Explorer";
      if (xp >= 1500) rank = "2036 Architect";
      else if (xp >= 800) rank = "Polymath";
      else if (xp >= 350) rank = "Strategist";
      else if (xp >= 100) rank = "Navigator";

      const rEl = document.getElementById("nav-rank");
      const xEl = document.getElementById("nav-xp");
      const sEl = document.getElementById("nav-stamps");
      if (rEl) rEl.textContent = rank;
      if (xEl) xEl.textContent = `${xp} XP`;
      if (sEl) sEl.textContent = `${stamps}/12`;
    } catch (_) {}
  });
})();
