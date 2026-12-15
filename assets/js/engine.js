const STAGES = [
  { key: "brief", title: "1. Customer Brief", kind: "brief" },
  { key: "can", title: "2. Can Selection", kind: "mc" },
  { key: "fish", title: "3. Fish Selection", kind: "mc" },
  { key: "medium", title: "4. Filling Medium", kind: "mc" },
  { key: "recipe", title: "5. Recipe Formulation", kind: "recipe" },
  { key: "ratio", title: "6. Fish-to-Medium Ratio", kind: "ratio" },
  { key: "line", title: "7. Production Line (K1–K9)", kind: "mc" },
  { key: "thermal", title: "8. Thermal Processing", kind: "mc" },
  { key: "artwork", title: "9. Artwork & Label Approval", kind: "mc" },
  { key: "packaging", title: "10. Secondary Packaging", kind: "mc" },
  { key: "dispatch", title: "11. Final Dispatch Decision", kind: "mc" }
];

const App = {
  missions: [],
  mission: null,
  teamPin: "RF2026",
  players: [],
  submissions: {},
  stageIdx: 0,
  activeDevIdx: 0,
  score: 0,
  auditLog: [],
  timerId: null,

  init() {
    this.missions = loadAllMissions();

    const params = new URLSearchParams(window.location.search);
    if (params.get("pin")) {
      document.getElementById("inp-pin").value = params.get("pin").toUpperCase();
    }

    const sel = document.getElementById("sel-mission");
    sel.innerHTML = "";
    this.missions.forEach(m => {
      const opt = document.createElement("option");
      opt.value = m.id;
      opt.textContent = `${m.title} — ${m.customer}`;
      sel.appendChild(opt);
    });

    const refreshWelcomeQR = () => {
      const pin = (document.getElementById("inp-pin").value.trim() || "RF2026").toUpperCase();
      document.getElementById("lbl-qr-pin").textContent = pin;
      const url = `${window.location.origin}${window.location.pathname}?pin=${encodeURIComponent(pin)}`;
      OfflineQR.render("qr-preview", url, 150);
    };
    refreshWelcomeQR();
    document.getElementById("inp-pin").addEventListener("input", refreshWelcomeQR);

    document.getElementById("btn-solo-start").onclick = () => this.openLobby(true);
    document.getElementById("btn-lobby-enter").onclick = () => this.openLobby(false);
    document.getElementById("btn-add-bots").onclick = () => this.fillFivePlayers();
    document.getElementById("btn-begin-stages").onclick = () => this.startStages();
    document.getElementById("btn-bot-submit").onclick = () => this.autoSubmitOthers();
    document.getElementById("btn-advance-stage").onclick = () => this.advanceStage();
    document.getElementById("btn-csv-download").onclick = () => this.downloadCSV();
    document.getElementById("btn-play-again").onclick = () => location.reload();

    document.getElementById("btn-admin-open").onclick = () => {
      document.querySelectorAll("main > section").forEach(s => s.classList.add("hidden"));
      document.getElementById("screen-admin").classList.remove("hidden");
    };
    document.getElementById("btn-admin-close").onclick = () => {
      document.getElementById("screen-admin").classList.add("hidden");
      document.getElementById("screen-welcome").classList.remove("hidden");
    };
    document.getElementById("btn-admin-unlock").onclick = () => {
      if (document.getElementById("inp-admin-pw").value === "admin2026") {
        document.getElementById("admin-login-box").classList.add("hidden");
        document.getElementById("admin-cms-body").classList.remove("hidden");
        document.getElementById("txt-admin-json").value = JSON.stringify(this.missions, null, 2);
      } else {
        alert("Wrong password (default: admin2026)");
      }
    };
    document.getElementById("btn-admin-save").onclick = () => {
      try {
        const parsed = JSON.parse(document.getElementById("txt-admin-json").value);
        localStorage.setItem("rf_missions_v3", JSON.stringify(parsed));
        location.reload();
      } catch (e) {
        alert("Invalid JSON: " + e.message);
      }
    };
  },

  openLobby(autoFill) {
    const name = document.getElementById("inp-name").value.trim() || "Developer 1";
    this.teamPin = (document.getElementById("inp-pin").value.trim() || "RF2026").toUpperCase();
    const mId = document.getElementById("sel-mission").value;
    this.mission = this.missions.find(m => m.id === mId) || this.missions[0];

    this.players = [{ id: "dev1", name }];
    if (autoFill) this.fillFivePlayers();

    document.getElementById("screen-welcome").classList.add("hidden");
    document.getElementById("screen-lobby").classList.remove("hidden");
    document.getElementById("lbl-lobby-pin").textContent = this.teamPin;
    document.getElementById("lbl-lobby-mission").textContent = this.mission.title;

    const url = `${window.location.origin}${window.location.pathname}?pin=${encodeURIComponent(this.teamPin)}`;
    OfflineQR.render("qr-lobby", url, 105);
    this.renderLobbySlots();
  },

  fillFivePlayers() {
    while (this.players.length < 5) {
      const n = this.players.length + 1;
      this.players.push({ id: `dev${n}`, name: `R&D Dev #${n}` });
    }
    this.renderLobbySlots();
  },

  renderLobbySlots() {
    const grid = document.getElementById("lobby-slots");
    grid.innerHTML = "";
    for (let i = 0; i < 5; i++) {
      const p = this.players[i];
      const card = document.createElement("div");
      card.className = "slot-card" + (p ? " online" : "");
      card.innerHTML = p
        ? `<strong>${p.name}</strong><div class="note" style="color:#2ec4b6">Connected ✓</div>`
        : `<strong>Developer Slot ${i + 1}</strong><div class="note">Waiting for teammate...</div>`;
      grid.appendChild(card);
    }
    const btn = document.getElementById("btn-begin-stages");
    btn.disabled = this.players.length < 5;
    btn.textContent = `Start Mission (${this.players.length}/5 Ready)`;
  },

  startStages() {
    document.getElementById("screen-lobby").classList.add("hidden");
    document.getElementById("screen-stage").classList.remove("hidden");
    this.stageIdx = 0;
    this.activeDevIdx = 0;
    this.score = 0;
    this.submissions = {};
    this.auditLog = [];
    GermanDeptPopups.reset();
    this.renderStage();
  },

  startTimer() {
    clearInterval(this.timerId);
    let sec = 90;
    const el = document.getElementById("hud-timer");
    el.textContent = "01:30";
    this.timerId = setInterval(() => {
      if (!document.getElementById("german-popup-backdrop").classList.contains("hidden")) return;
      sec--;
      el.textContent = `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
      if (sec <= 0) {
        clearInterval(this.timerId);
        this.autoSubmitOthers(true);
      }
    }, 1000);
  },

  renderDeviceTabs() {
    const bar = document.getElementById("device-switcher");
    const tabs = document.getElementById("device-tabs");
    bar.classList.remove("hidden");
    tabs.innerHTML = "";
    const subs = this.submissions[this.stageIdx] || [];
    this.players.forEach((p, idx) => {
      const done = subs.some(s => s.playerId === p.id);
      const b = document.createElement("button");
      b.className = `dev-tab ${idx === this.activeDevIdx ? "active" : ""} ${done ? "submitted" : ""}`;
      b.textContent = `${p.name} ${done ? "✓" : ""}`;
      b.onclick = () => { this.activeDevIdx = idx; this.renderStage(); };
      tabs.appendChild(b);
    });
  },

  renderStage() {
    const meta = STAGES[this.stageIdx];
    const subs = this.submissions[this.stageIdx] || [];
    document.getElementById("hud-stage").textContent = `${this.stageIdx + 1} / ${STAGES.length}`;
    document.getElementById("hud-score").textContent = `${this.score} / 1000`;
    document.getElementById("hud-subs").textContent = `${subs.length} / 5`;
    document.getElementById("progress-bar-fill").style.width = `${((this.stageIdx + 1) / STAGES.length) * 100}%`;
    document.getElementById("stage-result-box").classList.add("hidden");

    if (subs.length === 0) this.startTimer();
    this.renderDeviceTabs();

    const ws = document.getElementById("stage-workspace");
    const dev = this.players[this.activeDevIdx];

    if (meta.kind === "brief") {
      ws.innerHTML = `
        <h2>${meta.title}</h2>
        <div class="box" style="margin:1rem 0;">
          <span class="kicker">CUSTOMER: ${this.mission.customer}</span>
          <h3 style="margin:0.4rem 0;">${this.mission.title}</h3>
          <p style="line-height:1.6;">${this.mission.brief}</p>
        </div>
        <button id="btn-brief-ok" class="btn btn-blue">Acknowledge Brief (${dev.name})</button>
      `;
      document.getElementById("btn-brief-ok").onclick = () => this.recordAnswer("ok");
    } else if (meta.kind === "mc") {
      const spec = this.mission.stages[meta.key];
      let chosen = null;
      ws.innerHTML = `
        <h2>${meta.title}</h2>
        <p class="lead">Select an option and submit as <strong>${dev.name}</strong> (Max ${spec.maxPoints} pts)</p>
        <div id="mc-grid" class="cards-grid"></div>
        <button id="btn-mc-go" class="btn btn-blue" disabled>Submit Selection (${dev.name})</button>
      `;
      const grid = document.getElementById("mc-grid");
      spec.options.forEach(o => {
        const c = document.createElement("div");
        c.className = "choice-card";
        c.innerHTML = `<img src="${o.img}" alt="${o.label}"/><h4>${o.label}</h4><p class="note">${o.desc}</p>`;
        c.onclick = () => {
          grid.querySelectorAll(".choice-card").forEach(x => x.classList.remove("picked"));
          c.classList.add("picked");
          chosen = o.id;
          document.getElementById("btn-mc-go").disabled = false;
        };
        grid.appendChild(c);
      });
      document.getElementById("btn-mc-go").onclick = () => this.recordAnswer(chosen);
    } else if (meta.kind === "recipe") {
      const spec = this.mission.stages.recipe;
      const vals = {};
      ws.innerHTML = `
        <h2>${meta.title}</h2>
        <p class="lead">Set sauce percentages to total <strong>100.0%</strong> (80% Team Average + 20% Individual Accuracy).</p>
        <div id="recipe-sliders"></div>
        <div id="recipe-sum" class="sum-banner sum-ok">Total: 100.0%</div>
        <button id="btn-recipe-go" class="btn btn-blue" style="margin-top:1rem;">Submit Recipe (${dev.name})</button>
      `;
      const wrap = document.getElementById("recipe-sliders");
      spec.ingredients.forEach(ing => {
        vals[ing.id] = ing.default;
        const row = document.createElement("div");
        row.className = "slider-line";
        row.innerHTML = `<span>${ing.label}</span><input type="range" min="0" max="70" step="0.5" value="${ing.default}" data-k="${ing.id}"/><strong id="v-${ing.id}">${ing.default}%</strong>`;
        wrap.appendChild(row);
      });
      const recalc = () => {
        const total = Object.values(vals).reduce((a, b) => a + b, 0);
        const banner = document.getElementById("recipe-sum");
        const ok = Math.abs(total - 100) < 0.01;
        banner.textContent = `Total: ${total.toFixed(1)}% (Must equal 100.0%)`;
        banner.className = "sum-banner " + (ok ? "sum-ok" : "sum-bad");
        document.getElementById("btn-recipe-go").disabled = !ok;
      };
      wrap.querySelectorAll("input").forEach(sl => {
        sl.oninput = e => {
          vals[e.target.dataset.k] = parseFloat(e.target.value);
          document.getElementById(`v-${e.target.dataset.k}`).textContent = `${vals[e.target.dataset.k]}%`;
          recalc();
        };
      });
      recalc();
      document.getElementById("btn-recipe-go").onclick = () => this.recordAnswer({ ...vals });
    } else if (meta.kind === "ratio") {
      ws.innerHTML = `
        <h2>${meta.title}</h2>
        <p class="lead">Balance Fish Fillet % vs. Filling Medium % (Total 100%).</p>
        <div class="slider-line">
          <span>Fish Fillet (%)</span>
          <input type="range" id="sl-ratio" min="30" max="85" step="1" value="60" />
          <strong id="lbl-r-fish">60%</strong>
        </div>
        <div class="box"><strong>Fish: <span id="r-f">60</span>%</strong> | <strong>Medium: <span id="r-m">40</span>%</strong></div>
        <button id="btn-ratio-go" class="btn btn-blue" style="margin-top:1rem;">Submit Ratio (${dev.name})</button>
      `;
      const sl = document.getElementById("sl-ratio");
      sl.oninput = () => {
        const v = parseInt(sl.value, 10);
        document.getElementById("lbl-r-fish").textContent = `${v}%`;
        document.getElementById("r-f").textContent = v;
        document.getElementById("r-m").textContent = 100 - v;
      };
      document.getElementById("btn-ratio-go").onclick = () => {
        const v = parseInt(sl.value, 10);
        this.recordAnswer({ fish: v, medium: 100 - v });
      };
    }
  },

  // Triggered AFTER candidate selects & submits their option
  recordAnswer(answer) {
    if (!this.submissions[this.stageIdx]) this.submissions[this.stageIdx] = [];
    const dev = this.players[this.activeDevIdx];
    this.submissions[this.stageIdx] = this.submissions[this.stageIdx].filter(s => s.playerId !== dev.id);
    this.submissions[this.stageIdx].push({ playerId: dev.id, name: dev.name, answer });

    const count = this.submissions[this.stageIdx].length;
    document.getElementById("hud-subs").textContent = `${count} / 5`;
    this.renderDeviceTabs();

    const finishAfterPopup = () => {
      if (this.submissions[this.stageIdx].length >= 5) {
        this.evaluateStage();
      }
    };

    const meta = STAGES[this.stageIdx];
    GermanDeptPopups.triggerAfterSelection(meta.key, finishAfterPopup);
  },

  autoSubmitOthers(includeFirst = false) {
    const meta = STAGES[this.stageIdx];
    if (!this.submissions[this.stageIdx]) this.submissions[this.stageIdx] = [];
    this.players.forEach((p, idx) => {
      if (!includeFirst && idx === 0) return;
      if (this.submissions[this.stageIdx].some(s => s.playerId === p.id)) return;
      let ans = "ok";
      if (meta.kind === "mc") {
        const spec = this.mission.stages[meta.key];
        ans = Math.random() < 0.8 ? spec.correct : spec.options[0].id;
      } else if (meta.kind === "recipe") {
        ans = {};
        this.mission.stages.recipe.ingredients.forEach(i => ans[i.id] = i.target);
      } else if (meta.kind === "ratio") {
        const t = this.mission.stages.ratio.fishTarget;
        ans = { fish: t, medium: 100 - t };
      }
      this.submissions[this.stageIdx].push({ playerId: p.id, name: p.name, answer: ans });
    });
    document.getElementById("hud-subs").textContent = `${this.submissions[this.stageIdx].length} / 5`;
    this.renderDeviceTabs();
    if (this.submissions[this.stageIdx].length >= 5) this.evaluateStage();
  },

  evaluateStage() {
    clearInterval(this.timerId);
    const meta = STAGES[this.stageIdx];
    const subs = this.submissions[this.stageIdx];
    let earned = 0, max = 0, summary = "All 5 developers reviewed the customer brief.", target = "Brief Acknowledged";

    if (meta.kind === "mc") {
      const spec = this.mission.stages[meta.key];
      max = spec.maxPoints;
      target = spec.correct;
      const right = subs.filter(s => s.answer === spec.correct).length;
      earned = Math.round(max * (right / 5));
      summary = `${right}/5 developers chose validated option (${spec.correct}).`;
    } else if (meta.kind === "recipe") {
      const spec = this.mission.stages.recipe;
      max = spec.maxPoints;
      target = "Validated Sauce Range";
      const avgs = {};
      spec.ingredients.forEach(i => {
        avgs[i.id] = Number((subs.reduce((a, s) => a + Number(s.answer[i.id] || 0), 0) / 5).toFixed(1));
      });
      const scoreRec = r => spec.ingredients.reduce((acc, i) => {
        const v = Number(r[i.id] || 0);
        return acc + (v >= i.min && v <= i.max ? 1 : Math.max(0, 1 - Math.abs(v - i.target) / 10));
      }, 0) / spec.ingredients.length;
      const teamAcc = scoreRec(avgs);
      const indAcc = subs.reduce((a, s) => a + scoreRec(s.answer), 0) / 5;
      earned = Math.round(max * (0.8 * teamAcc + 0.2 * indAcc));
      summary = "Team Avg: " + spec.ingredients.map(i => `${i.label.split(" ")[0]} ${avgs[i.id]}%`).join(", ");
    } else if (meta.kind === "ratio") {
      const spec = this.mission.stages.ratio;
      max = spec.maxPoints;
      target = `${spec.fishTarget}% Fish`;
      const avgF = Number((subs.reduce((a, s) => a + Number(s.answer.fish), 0) / 5).toFixed(1));
      const acc = (avgF >= spec.fishMin && avgF <= spec.fishMax) ? 1 : Math.max(0, 1 - Math.abs(avgF - spec.fishTarget) / 15);
      earned = Math.round(max * acc);
      summary = `Team Ratio Avg: ${avgF}% Fish / ${(100 - avgF).toFixed(1)}% Medium`;
    }

    this.score += earned;
    document.getElementById("hud-score").textContent = `${this.score} / 1000`;
    this.auditLog.push({ stage: meta.title, summary, target, earned, max });

    document.getElementById("stage-result-text").innerHTML = `
      <p style="margin:0.5rem 0;"><strong>Evaluation:</strong> ${summary}</p>
      <p style="color:var(--teal);font-weight:700;">Points Earned: +${earned} / ${max} pts</p>
    `;
    document.getElementById("stage-result-box").classList.remove("hidden");
  },

  advanceStage() {
    this.stageIdx++;
    this.activeDevIdx = 0;
    if (this.stageIdx >= STAGES.length) {
      this.showReport();
    } else {
      this.renderStage();
    }
  },

  showReport() {
    document.getElementById("screen-stage").classList.add("hidden");
    document.getElementById("screen-report").classList.remove("hidden");
    document.getElementById("final-points").textContent = `${this.score} / 1000 PTS`;
    const status = this.score >= 850 ? "APPROVED FOR LAUNCH" : "CONDITIONAL REWORK NEEDED";
    document.getElementById("final-verdict-box").innerHTML = `<h3>${this.mission.title} — ${status}</h3><p class="note">Team PIN: ${this.teamPin} | Customer: ${this.mission.customer}</p>`;

    const tbody = document.querySelector("#audit-table tbody");
    tbody.innerHTML = "";
    this.auditLog.forEach(r => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td><strong>${r.stage}</strong></td><td>${r.summary}</td><td><code>${r.target}</code></td><td><strong>${r.earned} / ${r.max}</strong></td>`;
      tbody.appendChild(tr);
    });
  },

  downloadCSV() {
    let csv = "Team PIN,Mission,Stage,Team Summary,Target,Earned,Max\n";
    this.auditLog.forEach(r => {
      csv += `"${this.teamPin}","${this.mission.title}","${r.stage}","${r.summary}","${r.target}",${r.earned},${r.max}\n`;
    });
    if (GermanDeptPopups.history.length > 0) {
      csv += "\nStage,Department,German Alert,Team Reply,Timestamp\n";
      GermanDeptPopups.history.forEach(h => {
        csv += `"${h.stage}","${h.department}","${h.message.replace(/"/g, '""')}","${h.reply.replace(/"/g, '""')}","${h.time}"\n`;
      });
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    a.download = `RugenFisch_RD_${this.teamPin}.csv`;
    a.click();
  }
};

document.addEventListener("DOMContentLoaded", () => App.init());
