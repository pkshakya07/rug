const GermanDeptPopups = {
  MIN_CHARS: 10, // Change to 75 later for 10-20 words
  seen: {},
  history: [],

  messages: {
    can: {
      dept: "Einkauf (Procurement)",
      sender: "M. Weber · Leitung Einkauf",
      initials: "EK",
      emoji: "😡",
      color: "#d62828",
      text: "😡 Wir haben keine konischen Dosen für dieses Dosenformat auf Lager! Die Lieferzeit beträgt 6 Wochen – wie sollen wir mit eurer Auswahl weitermachen?!"
    },
    recipe: {
      dept: "Vertrieb (Sales)",
      sender: "S. Richter · Key Account Sales",
      initials: "VT",
      emoji: "😤",
      color: "#f77f00",
      text: "😤 Wo bleiben die Muster?! Der Kunde wartet dringend auf die Proben zu eurer neuen Rezeptur!"
    },
    line: {
      dept: "Produktionsleitung",
      sender: "T. Krause · Produktionsleiter",
      initials: "PL",
      emoji: "🤬",
      color: "#9b2226",
      text: "🤬 Die Linie ist defekt! Genau an dieser Produktionslinie haben wir jetzt eine Störung – was ist eure Reaktion?"
    },
    artwork: {
      dept: "Qualitätssicherung (QA)",
      sender: "Dr. K. Lindner · QA / Regulatory",
      initials: "QA",
      emoji: "😠",
      color: "#6a040f",
      text: "😠 Wir sind nicht konform! Nach Prüfung des Etiketts müssen wir noch einmal komplett durch die FIC-Freigabe!"
    },
    dispatch: {
      dept: "Geschäftsführung (CEO)",
      sender: "H. von Berg · CEO",
      initials: "CEO",
      emoji: "😡🔥",
      color: "#370617",
      text: "😡🔥 Wir sind bereits im Verzug für den Launch! Eure finale Entscheidung liegt vor – rechtfertigt sofort den Zeitplan!"
    }
  },

  reset() {
    this.seen = {};
    this.history = [];
  },

  // Called ONLY AFTER the developer selects/submits their option for the stage
  triggerAfterSelection(stageKey, onClosed) {
    const item = this.messages[stageKey];
    if (!item || this.seen[stageKey]) {
      if (typeof onClosed === "function") onClosed();
      return false;
    }
    this.seen[stageKey] = true;

    const backdrop = document.getElementById("german-popup-backdrop");
    const avatar = document.getElementById("popup-circle-avatar");
    const initials = document.getElementById("popup-initials");
    const emoji = document.getElementById("popup-emoji");
    const deptTag = document.getElementById("popup-dept-tag");
    const senderName = document.getElementById("popup-sender-name");
    const msgBox = document.getElementById("popup-german-msg");
    const minLbl = document.getElementById("popup-min-label");
    const input = document.getElementById("popup-reply-text");
    const status = document.getElementById("popup-char-status");
    const resumeBtn = document.getElementById("btn-popup-resume");

    avatar.style.background = item.color;
    initials.textContent = item.initials;
    emoji.textContent = item.emoji;
    deptTag.textContent = item.dept;
    senderName.textContent = item.sender;
    msgBox.textContent = item.text;
    minLbl.textContent = this.MIN_CHARS;

    input.value = "";
    resumeBtn.disabled = true;
    status.textContent = `0 / ${this.MIN_CHARS} Zeichen erforderlich`;
    status.style.color = "#ff758f";

    backdrop.classList.remove("hidden");
    setTimeout(() => input.focus(), 80);

    input.oninput = () => {
      const len = input.value.trim().length;
      if (len >= this.MIN_CHARS) {
        status.textContent = `${len} / ${this.MIN_CHARS} Zeichen (Bereit ✓)`;
        status.style.color = "#2ec4b6";
        resumeBtn.disabled = false;
      } else {
        status.textContent = `${len} / ${this.MIN_CHARS} Zeichen erforderlich`;
        status.style.color = "#ff758f";
        resumeBtn.disabled = true;
      }
    };

    resumeBtn.onclick = () => {
      const reply = input.value.trim();
      if (reply.length < this.MIN_CHARS) return;
      this.history.push({
        stage: stageKey,
        department: item.dept,
        message: item.text,
        reply,
        time: new Date().toISOString()
      });
      backdrop.classList.add("hidden");
      if (typeof onClosed === "function") onClosed();
    };

    return true;
  }
};
