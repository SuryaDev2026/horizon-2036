(function () {
  const START_DATE = "2026-12-16";
  const END_DATE = "2027-07-31";
  const SHEET_KEY = "horizon2036_journey_sheet_v1";
  const DSA_KEY = "horizon2036_dsa_count_v1";

  const SUBJECTS = [
    { id: "dsa", name: "DSA", slot: "6:00 – 9:00 AM", hours: 3.0 },
    { id: "ai", name: "AI Engineering", slot: "10:00 – 11:45 AM", hours: 2.0 },
    { id: "java", name: "Java / Spring Boot", slot: "12:15 – 5:00 PM", hours: 4.75 },
    { id: "exercise", name: "Exercise", slot: "6:00 – 9:00 PM", hours: 2.0 },
    { id: "sd", name: "System Design / Core", slot: "9:00 – 10:00 PM", hours: 1.0 },
    { id: "revision", name: "Revision", slot: "10:00 – 11:00 PM", hours: 1.0 },
  ];

  function buildDates(startStr, endStr) {
    const out = [];
    const cur = new Date(startStr + "T00:00:00");
    const end = new Date(endStr + "T00:00:00");
    while (cur <= end) {
      const y = cur.getFullYear();
      const m = String(cur.getMonth() + 1).padStart(2, "0");
      const d = String(cur.getDate()).padStart(2, "0");
      out.push(`${y}-${m}-${d}`);
      cur.setDate(cur.getDate() + 1);
    }
    return out;
  }

  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function fmtDate(iso) {
    const [, m, d] = iso.split("-");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${d} ${months[Number(m) - 1]}`;
  }

  const ALL_DATES = buildDates(START_DATE, END_DATE);
  let sheetState = JSON.parse(localStorage.getItem(SHEET_KEY) || "{}");
  let dsaCount = Number(localStorage.getItem(DSA_KEY) || "0");

  function getFilteredDates() {
    const sel = document.getElementById("j-month-filter");
    const val = sel ? sel.value : "week";
    if (val === "all") return ALL_DATES;
    if (val === "week") {
      const idx = Math.max(0, ALL_DATES.indexOf(todayISO()));
      return ALL_DATES.slice(idx, idx + 7);
    }
    return ALL_DATES.filter((d) => d.startsWith(val));
  }

  function renderSheet() {
    const head = document.getElementById("j-sheet-head");
    const body = document.getElementById("j-sheet-body");
    if (!head || !body) return;

    const dates = getFilteredDates();
    const today = todayISO();

    head.innerHTML = `<tr>
      <th class="sticky-col">Subject &amp; Time Slot</th>
      <th>Total Hrs</th>
      ${dates.map((d) => `<th class="${d === today ? "today-col" : ""}">${fmtDate(d)}</th>`).join("")}
    </tr>`;

    body.innerHTML = SUBJECTS.map((s) => {
      const cells = dates
        .map((d) => {
          const checked = !!(sheetState[d] && sheetState[d][s.id]);
          return `<td class="${d === today ? "today-col" : ""}">
            <input type="checkbox" class="j-chk" data-date="${d}" data-sub="${s.id}" ${checked ? "checked" : ""} />
          </td>`;
        })
        .join("");

      return `<tr>
        <td class="sticky-col">
          <span class="j-subj-title">${s.name}</span>
          <span class="j-subj-slot">${s.slot} (${s.hours}h)</span>
        </td>
        <td class="j-row-hrs" id="j-row-hrs-${s.id}">0.0h</td>
        ${cells}
      </tr>`;
    }).join("");

    body.querySelectorAll(".j-chk").forEach((chk) => {
      chk.addEventListener("change", (e) => {
        const { date, sub } = e.target.dataset;
        if (!sheetState[date]) sheetState[date] = {};
        sheetState[date][sub] = e.target.checked;
        localStorage.setItem(SHEET_KEY, JSON.stringify(sheetState));
        updateTotals();
      });
    });

    updateTotals();
  }

  function updateTotals() {
    const totals = {};
    SUBJECTS.forEach((s) => (totals[s.id] = 0));
    let grand = 0;

    for (const d of ALL_DATES) {
      const dayObj = sheetState[d];
      if (!dayObj) continue;
      for (const s of SUBJECTS) {
        if (dayObj[s.id]) {
          totals[s.id] += s.hours;
          grand += s.hours;
        }
      }
    }

    SUBJECTS.forEach((s) => {
      const el = document.getElementById(`j-row-hrs-${s.id}`);
      if (el) el.textContent = `${totals[s.id].toFixed(1)}h`;
    });

    const today = todayISO();
    let streak = 0;
    let idx = ALL_DATES.indexOf(today);
    if (idx === -1) idx = 0;
    for (let i = idx; i >= 0; i--) {
      const dObj = sheetState[ALL_DATES[i]];
      if (dObj && Object.values(dObj).some(Boolean)) streak++;
      else if (i < idx) break;
    }

    const endMs = new Date(END_DATE + "T00:00:00").getTime();
    const nowMs = new Date(today + "T00:00:00").getTime();
    const daysLeft = Math.max(0, Math.ceil((endMs - nowMs) / 86400000));

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setTxt("j-days-left", daysLeft);
    setTxt("j-total-hours", `${grand.toFixed(1)}h`);
    setTxt("j-streak", `${streak}d`);
    setTxt("j-dsa-val", dsaCount);

    renderAnalytics(totals);
  }

  function renderAnalytics(totals) {
    const grid = document.getElementById("j-hours-grid");
    const mBody = document.getElementById("j-monthly-body");
    if (!grid || !mBody) return;

    const totalDays = ALL_DATES.length;
    grid.innerHTML = SUBJECTS.map((s) => {
      const hrs = totals[s.id];
      const target = s.hours * totalDays;
      const pct = Math.min(100, Math.round((hrs / target) * 100));
      return `<div class="j-hr-card">
        <div class="j-hr-head"><span>${s.name}</span><span>${pct}%</span></div>
        <div class="j-hr-big">${hrs.toFixed(1)}h</div>
        <div class="j-bar"><div style="width:${pct}%"></div></div>
        <div class="j-hr-sub">${s.slot} · Target: ${target.toFixed(0)}h (${totalDays} days)</div>
      </div>`;
    }).join("");

    const months = [
      ["2026-12", "Dec 2026"],
      ["2027-01", "Jan 2027"],
      ["2027-02", "Feb 2027"],
      ["2027-03", "Mar 2027"],
      ["2027-04", "Apr 2027"],
      ["2027-05", "May 2027"],
      ["2027-06", "Jun 2027"],
      ["2027-07", "Jul 2027"],
    ];

    mBody.innerHTML = months
      .map(([prefix, label]) => {
        const mDates = ALL_DATES.filter((d) => d.startsWith(prefix));
        let rowTot = 0;
        const cols = SUBJECTS.map((s) => {
          let sum = 0;
          mDates.forEach((d) => {
            if (sheetState[d] && sheetState[d][s.id]) sum += s.hours;
          });
          rowTot += sum;
          return `<td>${sum.toFixed(1)}h</td>`;
        }).join("");
        return `<tr><td><strong>${label}</strong></td>${cols}<td class="j-row-hrs">${rowTot.toFixed(1)}h</td></tr>`;
      })
      .join("");
  }

  function downloadFile(name, content, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = name;
    a.click();
  }

  function init() {
    document.querySelectorAll(".j-subtab").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".j-subtab, .j-panel").forEach((el) => el.classList.remove("active"));
        btn.classList.add("active");
        const target = document.getElementById(`j-panel-${btn.dataset.jtab}`);
        if (target) target.classList.add("active");
      });
    });

    const filter = document.getElementById("j-month-filter");
    if (filter) filter.addEventListener("change", renderSheet);

    const todayBtn = document.getElementById("j-jump-today");
    if (todayBtn && filter) {
      todayBtn.addEventListener("click", () => {
        filter.value = "week";
        renderSheet();
      });
    }

    const csvBtn = document.getElementById("j-export-csv");
    if (csvBtn) {
      csvBtn.addEventListener("click", () => {
        const header = ["Date", ...SUBJECTS.map((s) => `${s.name} (${s.hours}h)`), "Day Total"].join(",");
        const rows = ALL_DATES.map((d) => {
          let tot = 0;
          const cols = SUBJECTS.map((s) => {
            const ok = sheetState[d] && sheetState[d][s.id];
            if (ok) tot += s.hours;
            return ok ? s.hours : 0;
          });
          return [d, ...cols, tot].join(",");
        });
        downloadFile("horizon-2036-journey-sheet.csv", [header, ...rows].join("\n"), "text/csv");
      });
    }

    const dsaPlus = document.getElementById("j-dsa-plus");
    const dsaMinus = document.getElementById("j-dsa-minus");
    if (dsaPlus) {
      dsaPlus.addEventListener("click", () => {
        dsaCount++;
        localStorage.setItem(DSA_KEY, String(dsaCount));
        updateTotals();
      });
    }
    if (dsaMinus) {
      dsaMinus.addEventListener("click", () => {
        if (dsaCount > 0) dsaCount--;
        localStorage.setItem(DSA_KEY, String(dsaCount));
        updateTotals();
      });
    }

    renderSheet();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
