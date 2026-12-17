(function () {
  const DOB = "2003-10-04";
  const MINDMAP_KEY = "horizon2036_career_mindmap_v1";
  const SIM_KEY = "horizon2036_career_sim_v1";

  const MINDMAP_NODES = [
    {
      id: "dsa",
      title: "DSA (250–300 Problems)",
      items: [
        "Arrays, Hashing & Two Pointers",
        "Strings & Sliding Window",
        "Trees & Binary Search Trees",
        "Graphs (BFS, DFS, Topo, Dijkstra, DSU)",
        "Dynamic Programming (1D, 2D, LIS, Knapsack)",
        "Heaps / Priority Queue & Greedy",
        "250–300 LeetCode Medium / Hard Solved",
      ],
    },
    {
      id: "java",
      title: "Java & Spring Boot",
      items: [
        "Core Java (OOP, Collections, Streams, JVM)",
        "Multithreading & Concurrency",
        "Spring Boot & REST APIs",
        "Spring Data JPA / Hibernate",
        "Spring Security & JWT Auth",
        "Microservices (API Gateway, Kafka, Redis)",
        "Production-Grade Backend Project #1",
        "Production-Grade Backend Project #2",
      ],
    },
    {
      id: "lld",
      title: "LLD (Low-Level Design)",
      items: [
        "OOP Mastery & Class Modeling",
        "SOLID Principles",
        "Core Design Patterns (Singleton, Factory, Strategy, Observer)",
        "Machine Coding Rounds (Parking Lot, Splitwise, Elevator)",
      ],
    },
    {
      id: "core",
      title: "Core CS Subjects",
      items: [
        "Operating Systems (Threads, Locks, Deadlocks, Memory)",
        "DBMS (ACID, Normalization, Indexing, Transactions)",
        "SQL Mastery (Joins, Window Functions, CTEs)",
        "Computer Networks (HTTP/HTTPS, TCP/IP, DNS, TLS)",
      ],
    },
    {
      id: "ai",
      title: "AI Engineering",
      items: [
        "Python Basics & FastAPI",
        "LLMs, Tokens, Embeddings & Prompting",
        "Production RAG (Chunking, Vector DB, Hybrid + Rerank)",
        "AI Agents, Tool Calling & MCP",
        "AI-Assisted Dev Workflows & Evals",
      ],
    },
  ];

  const MILESTONES = [
    {
      period: "19 Dec 2026 – Jan 2027",
      refDate: "2026-12-19",
      endRef: "2027-01-31",
      exp: "5m (Accenture)",
      focus: "Core Java + DSA Foundations",
      target: "Daily 4–6h Coding + Git Streak",
    },
    {
      period: "Feb – May 2027",
      refDate: "2027-02-01",
      endRef: "2027-05-31",
      exp: "5m (or 5m + CTS months if joined)",
      focus: "Spring Boot, 2 Projects, LLD, Core CS, AI + Cognizant Decision Window",
      target: "Join CTS if arrives / Finish 2 Prod Projects",
    },
    {
      period: "Mid-2027 (Jun – Aug 2027)",
      refDate: "2027-06-01",
      endRef: "2027-08-31",
      exp: "5m to 9m",
      focus: "Cold Emails, Referrals, PBC / Google L3 Applications (Mandatory Employment Active)",
      target: "Aggressive PBC Outreach & Interviews",
    },
    {
      period: "Oct 2027 (Birthday Milestone)",
      refDate: "2027-10-04",
      endRef: "2027-12-31",
      exp: "~8m to 13m",
      focus: "Active Industry Role + Full PBC Interview Pipeline",
      target: "Lock Active Experience + PBC Pipeline",
    },
    {
      period: "Early 2028 (Jan – Mar 2028)",
      refDate: "2028-01-01",
      endRef: "2028-03-31",
      exp: "~1.2 to 1.5 YOE (14–18 months)",
      focus: "110% Guaranteed Product-Based Company SDE-1 / L3",
      target: "110% Transition to PBC SDE-1 / L3",
    },
  ];

  function calcAge(dobStr, targetDate) {
    const dob = new Date(dobStr + "T00:00:00");
    let years = targetDate.getFullYear() - dob.getFullYear();
    let months = targetDate.getMonth() - dob.getMonth();
    if (targetDate.getDate() < dob.getDate()) months--;
    if (months < 0) {
      years--;
      months += 12;
    }
    return `${years}y ${months}m`;
  }

  let mindmapState = JSON.parse(localStorage.getItem(MINDMAP_KEY) || "{}");
  let simState = localStorage.getItem(SIM_KEY) || "all";

  function renderLiveAge() {
    const el = document.getElementById("cp-live-age");
    if (el) el.textContent = calcAge(DOB, new Date());
  }

  function applySim(mode) {
    simState = mode;
    localStorage.setItem(SIM_KEY, mode);
    document.querySelectorAll(".cp-sim-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.sim === mode);
    });
    const bA = document.getElementById("cp-branch-a");
    const bB = document.getElementById("cp-branch-b");
    if (!bA || !bB) return;

    bA.classList.remove("dimmed", "highlighted");
    bB.classList.remove("dimmed", "highlighted");
    if (mode === "A") {
      bA.classList.add("highlighted");
      bB.classList.add("dimmed");
    } else if (mode === "B") {
      bB.classList.add("highlighted");
      bA.classList.add("dimmed");
    }
  }

  function renderMindMap() {
    const container = document.getElementById("cp-mindmap-grid");
    if (!container) return;

    let totalTasks = 0;
    let doneTasks = 0;

    container.innerHTML = MINDMAP_NODES.map((node) => {
      let nodeDone = 0;
      const itemsHtml = node.items
        .map((label, idx) => {
          const key = `${node.id}_${idx}`;
          const checked = !!mindmapState[key];
          totalTasks++;
          if (checked) {
            doneTasks++;
            nodeDone++;
          }
          return `<label class="cp-task-item ${checked ? "done" : ""}">
            <input type="checkbox" data-mkey="${key}" ${checked ? "checked" : ""} />
            <span>${label}</span>
          </label>`;
        })
        .join("");

      const nodePct = Math.round((nodeDone / node.items.length) * 100);
      return `<div class="cp-node-card" data-node="${node.id}">
        <button type="button" class="cp-node-head">
          <h4>${node.title}</h4>
          <span class="cp-node-pct">${nodeDone}/${node.items.length} (${nodePct}%) ▾</span>
        </button>
        <div class="cp-node-body">${itemsHtml}</div>
      </div>`;
    }).join("");

    const overallPct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
    const pctEl = document.getElementById("cp-overall-pct");
    const fillEl = document.getElementById("cp-overall-fill");
    if (pctEl) pctEl.textContent = `${doneTasks}/${totalTasks} (${overallPct}%)`;
    if (fillEl) fillEl.style.width = `${overallPct}%`;

    container.querySelectorAll(".cp-node-head").forEach((btn) => {
      btn.addEventListener("click", () => {
        btn.closest(".cp-node-card").classList.toggle("collapsed");
      });
    });

    container.querySelectorAll('input[type="checkbox"]').forEach((chk) => {
      chk.addEventListener("change", (e) => {
        mindmapState[e.target.dataset.mkey] = e.target.checked;
        localStorage.setItem(MINDMAP_KEY, JSON.stringify(mindmapState));
        renderMindMap();
      });
    });
  }

  function renderTimeline() {
    const tbody = document.getElementById("cp-timeline-body");
    if (!tbody) return;
    const now = new Date();

    tbody.innerHTML = MILESTONES.map((m) => {
      const startD = new Date(m.refDate + "T00:00:00");
      const endD = new Date(m.endRef + "T23:59:59");
      const isCurrent = now >= startD && now <= endD;
      const ageStart = calcAge(DOB, startD);
      const ageEnd = calcAge(DOB, endD);
      const ageRange = m.period.includes("Oct 2027") ? ageStart : `${ageStart} – ${ageEnd}`;

      return `<tr class="${isCurrent ? "current-row" : ""}">
        <td><strong>${m.period}</strong>${isCurrent ? " 🟢" : ""}</td>
        <td class="mono">${ageRange}</td>
        <td>${m.exp}</td>
        <td>${m.focus}</td>
        <td>${m.target}</td>
      </tr>`;
    }).join("");
  }

  function init() {
    renderLiveAge();
    renderMindMap();
    renderTimeline();
    applySim(simState);

    document.querySelectorAll(".cp-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".cp-tab-btn, .cp-view").forEach((el) => el.classList.remove("active"));
        btn.classList.add("active");
        const target = document.getElementById(`cp-view-${btn.dataset.cpview}`);
        if (target) target.classList.add("active");
      });
    });

    document.querySelectorAll(".cp-sim-btn").forEach((btn) => {
      btn.addEventListener("click", () => applySim(btn.dataset.sim));
    });

    const printBtn = document.getElementById("cp-print-btn");
    if (printBtn) {
      printBtn.addEventListener("click", () => window.print());
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
