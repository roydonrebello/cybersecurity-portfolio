// =========================================================
// Tools data: drives the ticker and the toolkit grid in my_tools.exe
// `si` = Simple Icons slug (real logo). Without `si`, a coloured
// initials badge is shown. `c` = brand colour.
// =========================================================
const TOOLS = [
  { name: "Burp Suite", si: "burpsuite", c: "#FF6633" },
  { name: "Kali Linux", si: "kalilinux", c: "#367BF0" },
  { name: "Metasploit", si: "metasploit", c: "#2596CD" },
  { name: "Postman", si: "postman", c: "#FF6C37" },
  { name: "Nmap", badge: "Nm", c: "#4A9FE8" },
  { name: "Nessus", badge: "N", c: "#00B3E3" },
  { name: "SQLmap", badge: "Sq", c: "#E8B923" },
  { name: "Nikto", badge: "Nk", c: "#E5534B" },
  { name: "MobSF", badge: "Mo", c: "#A78BFA" },
  { name: "JADX", badge: "JX", c: "#F59E0B" },
  { name: "Frida", badge: "Fr", c: "#EF6456" },
  { name: "Objection", badge: "Ob", c: "#14B8A6" },
  { name: "ADB", si: "android", c: "#3DDC84" },
  { name: "OWASP", si: "owasp", c: "#FFFFFF" },
];

const mark = (t) =>
  t.si
    ? `<img class="logo" src="https://cdn.simpleicons.org/${t.si}/${t.c.slice(1)}" alt="" loading="lazy"
         onerror="this.outerHTML='<span class=&quot;badge&quot;>${t.name.slice(0, 2)}</span>'">`
    : `<span class="badge">${t.badge}</span>`;

const track = document.getElementById("track");
const row = TOOLS.map((t) => `<span style="--c:${t.c}">${mark(t)}${t.name}</span>`).join("");
track.innerHTML = row + row;
document.getElementById("tools").innerHTML = TOOLS.map(
  (t) => `<div class="tool" style="--c:${t.c}">${mark(t)}<span>${t.name}</span></div>`
).join("");

// ---------- Loader (stays up until the progress bar has filled) ----------
const loader = document.getElementById("loader");
const shownAt = performance.now();
const hideLoader = () => setTimeout(() => loader.classList.add("done"), Math.max(0, 1300 - (performance.now() - shownAt)));
if (document.readyState === "complete") hideLoader();
else window.addEventListener("load", hideLoader);

// ---------- Clock + year ----------
const clock = document.getElementById("clock");
const tickClock = () => { clock.textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); };
tickClock();
setInterval(tickClock, 15000);
document.getElementById("year").textContent = new Date().getFullYear();

// =========================================================
// Window manager
// =========================================================
const desktop = document.getElementById("desktop");
const tasks = document.getElementById("tasks");
const windows = [...document.querySelectorAll(".window")];
// Same breakpoint as the CSS: phones and short landscape screens get full-screen windows
const isPhone = () => window.matchMedia("(max-width: 720px), (max-height: 500px)").matches;
const dockLinks = [...document.querySelectorAll(".dock a")];
let zTop = 10;
let cascade = 0;

// Start with every window closed
windows.forEach((w) => w.classList.add("closed"));

function focusWin(w) {
  windows.forEach((o) => o.classList.toggle("active", o === w));
  w.style.zIndex = ++zTop;
  dockLinks.forEach((d) => d.classList.toggle("on", d.dataset.win === w.id));
  renderTasks();
}

function placeWin(w) {
  if (w.dataset.placed || isPhone()) return;
  const dw = desktop.clientWidth, dh = desktop.clientHeight;
  const ww = w.offsetWidth, wh = w.offsetHeight;
  const step = 28 * (cascade++ % 6);
  const left = Math.max(120, Math.min((dw - ww) / 2 + step, dw - ww - 8));
  const top = Math.max(8, Math.min((dh - wh) / 2 - 20 + step, dh - wh - 8));
  w.style.left = `${left}px`;
  w.style.top = `${top}px`;
  w.dataset.placed = "1";
}

function openWin(id) {
  const w = id && document.getElementById(id);
  if (!w || !w.classList.contains("window")) return false;
  const wasClosed = w.classList.contains("closed");
  w.classList.remove("closed", "minimized");
  if (wasClosed) {
    w.classList.remove("opening"); void w.offsetWidth; w.classList.add("opening");
    w.querySelector(".win-body").scrollTop = 0;
  }
  placeWin(w);
  focusWin(w);
  history.replaceState(null, "", `#${id}`);
  return true;
}

function closeWin(w) {
  w.classList.add("closed");
  w.classList.remove("active", "maximized");
  const maxBtn = w.querySelector('.wc[data-act="max"]');
  if (maxBtn) maxBtn.textContent = "□";
  delete w.dataset.placed;
  focusTopmost();
}

function minimizeWin(w) {
  w.classList.add("minimized");
  w.classList.remove("active");
  focusTopmost();
}

function focusTopmost() {
  const open = windows.filter((w) => !w.classList.contains("closed") && !w.classList.contains("minimized"));
  if (open.length) {
    focusWin(open.sort((a, b) => (+b.style.zIndex || 0) - (+a.style.zIndex || 0))[0]);
  } else {
    windows.forEach((w) => w.classList.remove("active"));
    dockLinks.forEach((d) => d.classList.remove("on"));
    renderTasks();
    history.replaceState(null, "", location.pathname + location.search);
  }
}

// Taskbar: one button per open (or minimized) window
function renderTasks() {
  tasks.innerHTML = "";
  windows.filter((w) => !w.classList.contains("closed")).forEach((w) => {
    const b = document.createElement("button");
    b.className = "task-btn" + (w.classList.contains("active") ? " active" : "");
    b.innerHTML = `<span class="ico-sm ${w.dataset.icon === "app" ? "" : w.dataset.icon}"></span><span>${w.dataset.title}</span>`;
    b.addEventListener("click", () => {
      if (w.classList.contains("minimized")) { w.classList.remove("minimized"); focusWin(w); }
      else if (w.classList.contains("active")) minimizeWin(w);
      else focusWin(w);
    });
    tasks.appendChild(b);
  });
}

// Title-bar buttons, click-to-focus, double-click to maximize, dragging
windows.forEach((w) => {
  w.addEventListener("pointerdown", () => { if (!w.classList.contains("active")) focusWin(w); });
  w.querySelectorAll(".wc").forEach((btn) => btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const act = btn.dataset.act;
    if (act === "close") closeWin(w);
    if (act === "min") minimizeWin(w);
    if (act === "max") {
      w.classList.toggle("maximized");
      btn.textContent = w.classList.contains("maximized") ? "❐" : "□";
    }
  }));
  w.querySelector(".win-bar").addEventListener("dblclick", (e) => {
    if (e.target.closest(".wc") || isPhone()) return;
    w.querySelector('.wc[data-act="max"]').click();
  });
  makeDraggable(w);
});

function makeDraggable(w) {
  const bar = w.querySelector(".win-bar");
  bar.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest(".wc") || w.classList.contains("maximized") || isPhone()) return;
    const startX = e.clientX, startY = e.clientY;
    const startL = w.offsetLeft, startT = w.offsetTop;
    bar.setPointerCapture(e.pointerId);
    const move = (ev) => {
      const maxL = desktop.clientWidth - 60, maxT = desktop.clientHeight - 30;
      w.style.left = `${Math.min(maxL, Math.max(60 - w.offsetWidth, startL + ev.clientX - startX))}px`;
      w.style.top = `${Math.min(maxT, Math.max(0, startT + ev.clientY - startY))}px`;
    };
    const up = () => {
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", up);
      bar.removeEventListener("pointercancel", up);
    };
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", up);
    bar.addEventListener("pointercancel", up);
  });
}

// Any link to #section opens that window instead of scrolling
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  if (openWin(a.getAttribute("href").slice(1))) { e.preventDefault(); closeStart(); }
});

// Desktop icons: highlight the clicked one
const icons = [...document.querySelectorAll(".icons a")];
icons.forEach((a) => a.addEventListener("click", () => icons.forEach((o) => o.classList.toggle("selected", o === a))));
desktop.addEventListener("pointerdown", (e) => { if (e.target === desktop) icons.forEach((o) => o.classList.remove("selected")); });

// Start menu
const startBtn = document.getElementById("startBtn");
const startMenu = document.getElementById("startMenu");
function closeStart() { startMenu.hidden = true; startBtn.setAttribute("aria-expanded", "false"); }
startBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  const willOpen = startMenu.hidden;
  startMenu.hidden = !willOpen;
  startBtn.setAttribute("aria-expanded", String(willOpen));
});
document.addEventListener("click", (e) => {
  if (!startMenu.hidden && !e.target.closest("#startMenu") && !e.target.closest("#startBtn")) closeStart();
});

// Esc closes the start menu first, then the active window
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!startMenu.hidden) { closeStart(); return; }
  const active = windows.find((w) => w.classList.contains("active"));
  if (active) closeWin(active);
});

// Keep windows on screen when the browser is resized (and re-place them after leaving phone mode)
let wasPhone = isPhone();
window.addEventListener("resize", () => {
  const phone = isPhone();
  if (wasPhone && !phone) windows.forEach((w) => { delete w.dataset.placed; if (!w.classList.contains("closed")) placeWin(w); });
  wasPhone = phone;
  if (phone) return;
  windows.forEach((w) => {
    if (w.classList.contains("closed")) return;
    w.style.left = `${Math.max(0, Math.min(w.offsetLeft, desktop.clientWidth - w.offsetWidth))}px`;
    w.style.top = `${Math.max(0, Math.min(w.offsetTop, desktop.clientHeight - w.offsetHeight))}px`;
  });
});

// On load: open the window named in the URL (e.g. #experience), otherwise the intro
if (!openWin(location.hash.slice(1))) openWin("intro");

// =========================================================
// Interactive shell in the terminal window
// =========================================================
(() => {
  const out = document.getElementById("termOut");
  const form = document.getElementById("termForm");
  const input = document.getElementById("termIn");
  const body = document.querySelector("#intro .win-body");
  if (!out || !form || !input) return;

  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const link = (href, text, ext = true) => `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`;
  const k = (s) => `<span class="k">${s}</span>`;
  const g = (s) => `<span class="g">${s}</span>`;
  const m = (s) => `<span class="m">${s}</span>`;
  const promptHTML = () =>
    `<span class="pl">┌──(</span><span class="pu">roydon㉿kali</span><span class="pl">)-[</span><span class="pp">~</span><span class="pl">]</span><br>` +
    `<span class="pl">└─</span><span class="pd">$</span> `;

  // ---------- Content ----------
  const ABOUT =
`Cyber Security Analyst at ${k("Astra CyberTech")}.
Manual VAPT of web apps, REST APIs, Android apps and networks,
aligned with OWASP Top 10, OWASP API Security Top 10 and OWASP MASVS.
I write CVSS-rated reports with PoC evidence and work with developers
through retesting until every finding is closed.`;

  const EXPERIENCE =
`${k("Cyber Security Analyst")}  ${m("· Astra CyberTech")}           ${g("Nov 2025 – Present")}
  > End-to-end VAPT of web apps, REST APIs and Android apps
  > Android static/dynamic analysis: JADX, MobSF, Frida, Objection, ADB
  > CVSS-rated reports with PoC + remediation; retest until closure
  > Reusable Frida scripts and checklists for mobile assessments

${k("Offensive Security Intern")}  ${m("· Astra CyberTech")}         May 2025 – Oct 2025
  > Web, API and Android pentests on live client projects
  > Automated parts of the workflow with Burp extensions and MobSF

${k("Research Intern (5G)")}  ${m("· ISFCR & IoT, PES University")}   Jan 2025 – May 2025
  > Network Digital Twin architecture for 5G networks

${m("Tip: run")} open experience ${m("for the full window.")}`;

  const SKILLS =
`${k("Application")}  Web VAPT, REST API testing, business logic, AuthN/AuthZ,
             IDOR/BOLA, SQLi, XSS, SSRF, CSRF, session management
${k("Mobile")}       Static & dynamic analysis, SSL pinning bypass, root detection
             bypass, insecure storage, hardcoded secrets, WebView, crypto
${k("Network")}      Network VAPT, port scanning, enumeration, service exploitation,
             AD enumeration, privilege escalation
${k("Standards")}    OWASP Top 10, API Top 10, MASVS, MASTG, CVSS v3.1`;

  const CERTS =
`${k("CRTA")}  Certified Red Team Analyst ${m("· CyberWarFare Labs")}
      Red team ops, Active Directory enumeration & exploitation, privesc`;

  const EDUCATION =
`${k("MCA")}  PES University, Bengaluru          2023 – 2025   CGPA ${g("8.4")}
${k("BCA")}  St Aloysius College, Mangaluru     2020 – 2023   CGPA ${g("8.25")}`;

  const CONTACT =
`${k("email")}     ${link("mailto:roydonrebello@gmail.com", "roydonrebello@gmail.com", false)}
${k("linkedin")}  ${link("https://linkedin.com/in/roydon-rebello", "linkedin.com/in/roydon-rebello")}
${k("github")}    ${link("https://github.com/roydonrebello", "github.com/roydonrebello")}`;

  const FILES = {
    "about.txt": ABOUT,
    "experience.txt": EXPERIENCE,
    "skills.txt": SKILLS,
    "certs.txt": CERTS,
    "education.txt": EDUCATION,
    "contact.txt": CONTACT,
  };
  const WINDOWS = { about: "about", experience: "experience", work: "experience", skills: "skills", tools: "skills", certs: "education", education: "education", contact: "contact", terminal: "intro" };

  const neofetch = () => {
    const art = [
      "  ██████╗ ██████╗ ",
      "  ██╔══██╗██╔══██╗",
      "  ██████╔╝██████╔╝",
      "  ██╔══██╗██╔══██╗",
      "  ██║  ██║██║  ██║",
      "  ╚═╝  ╚═╝╚═╝  ╚═╝",
    ];
    const info = [
      `${k("roydon")}@${k("kali")}`,
      m("─────────────────────────"),
      `${k("Role")}: Cyber Security Analyst`,
      `${k("Company")}: Astra CyberTech`,
      `${k("Focus")}: Web · API · Mobile · Network`,
      `${k("Cert")}: CRTA`,
      `${k("Tools")}: ${TOOLS.length} installed`,
      `${k("Shell")}: portfolio-sh 1.0`,
    ];
    const rows = Math.max(art.length, info.length);
    let s = "";
    for (let i = 0; i < rows; i++) s += `<span class="ascii">${(art[i] || "").padEnd(20, " ")}</span>  ${info[i] || ""}\n`;
    return s.trimEnd();
  };

  // ---------- Commands ----------
  const history = [];
  let hIdx = 0;

  const COMMANDS = {
    help: () =>
`Available commands:
  ${k("whoami")}         who I am
  ${k("about")}          short summary
  ${k("experience")}     where I've worked
  ${k("skills")}         what I test
  ${k("tools")}          tools I use
  ${k("certs")}          certifications
  ${k("education")}      degrees
  ${k("contact")}        how to reach me
  ${k("neofetch")}       system info
  ${k("ls")}, ${k("cat")} &lt;file&gt;   browse my files
  ${k("open")} &lt;window&gt;    open a window (about, experience, skills, certs, contact)
  ${k("history")}, ${k("clear")}, ${k("date")}, ${k("pwd")}, ${k("echo")}, ${k("uname")}, ${k("exit")}
${m("Tips: ↑/↓ for history, Tab to autocomplete, Ctrl+L to clear.")}`,
    whoami: () => `roydon ${m("· Roydon Rebello, Cyber Security Analyst @ Astra CyberTech")}`,
    about: () => ABOUT,
    experience: () => EXPERIENCE,
    skills: () => SKILLS,
    tools: () => TOOLS.map((t) => `${g("✔")} ${t.name}`).join("\n"),
    certs: () => CERTS,
    education: () => EDUCATION,
    contact: () => CONTACT,
    "./contact.sh": () => CONTACT,
    neofetch: neofetch,
    ls: (args) => {
      if (args[0] && args[0] !== "-la" && args[0] !== "-l" && args[0] !== "~") return `<span class="err">ls: cannot access '${esc(args[0])}': No such file or directory</span>`;
      return Object.keys(FILES).map((f) => k(f)).join("  ") + "  " + g("contact.sh");
    },
    cat: (args) => {
      if (!args[0]) return `<span class="err">cat: missing file operand</span>\n${m("Try: cat about.txt")}`;
      const f = FILES[args[0]];
      return f || `<span class="err">cat: ${esc(args[0])}: No such file or directory</span>`;
    },
    open: (args) => {
      const id = WINDOWS[(args[0] || "").toLowerCase()];
      if (!id) return `Usage: open &lt;${Object.keys(WINDOWS).join("|")}&gt;`;
      setTimeout(() => openWin(id), 150);
      return m(`Opening ${args[0]}...`);
    },
    cd: (args) => (args[0] && WINDOWS[args[0].replace(/[\/~]/g, "")] ? COMMANDS.open([args[0].replace(/[\/~]/g, "")]) : ""),
    pwd: () => "/home/roydon",
    date: () => new Date().toString(),
    uname: (args) => (args[0] === "-a" ? "Linux kali 6.x-portfolio #1 SMP x86_64 GNU/Linux" : "Linux"),
    echo: (args) => esc(args.join(" ")),
    history: () => history.map((h, i) => `${String(i + 1).padStart(4, " ")}  ${esc(h)}`).join("\n") || m("(empty)"),
    sudo: () => `<span class="err">roydon is not in the sudoers file. This incident will be reported.</span> ${m("😉")}`,
    nmap: () =>
`Starting Nmap scan on ${k("roydon")} ...
PORT      STATE  SERVICE
443/tcp   ${g("open")}   web-app-vapt
8443/tcp  ${g("open")}   api-security
5555/tcp  ${g("open")}   android-security
445/tcp   ${g("open")}   active-directory
${m("Nmap done: 1 analyst up, ready to hire.")}`,
    clear: () => { out.innerHTML = ""; return null; },
    exit: () => { const w = document.getElementById("intro"); setTimeout(() => closeWin(w), 150); return m("logout"); },
  };
  COMMANDS.exp = COMMANDS.experience;
  COMMANDS.edu = COMMANDS.education;
  COMMANDS.cls = COMMANDS.clear;
  COMMANDS.man = COMMANDS.help;
  COMMANDS.ll = COMMANDS.ls;

  function print(cmd, result) {
    const block = document.createElement("div");
    block.innerHTML =
      `<div class="echo">${promptHTML()}${esc(cmd)}</div>` +
      (result ? `<div class="res">${result}</div>` : "");
    out.appendChild(block);
    body.scrollTop = body.scrollHeight;
  }

  function run(raw) {
    const cmd = raw.trim();
    if (cmd) { history.push(cmd); hIdx = history.length; }
    if (!cmd) { print("", ""); return; }
    if (/^rm\s+-rf/.test(cmd)) { print(cmd, `<span class="err">Nice try. This portfolio is write-protected.</span>`); return; }
    const [name, ...args] = cmd.split(/\s+/);
    const fn = COMMANDS[name.toLowerCase()];
    if (!fn) { print(cmd, `<span class="err">zsh: command not found: ${esc(name)}</span>\n${m("Type")} help ${m("to see available commands.")}`); return; }
    const result = fn(args);
    if (result === null) { body.scrollTop = body.scrollHeight; return; } // clear
    print(cmd, result);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    run(input.value);
    input.value = "";
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (hIdx > 0) input.value = history[--hIdx];
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (hIdx < history.length - 1) input.value = history[++hIdx];
      else { hIdx = history.length; input.value = ""; }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const parts = input.value.split(/\s+/);
      const last = parts[parts.length - 1].toLowerCase();
      const pool = parts.length === 1 ? Object.keys(COMMANDS)
        : parts[0] === "cat" ? Object.keys(FILES)
        : parts[0] === "open" || parts[0] === "cd" ? Object.keys(WINDOWS) : [];
      const hits = pool.filter((p) => p.startsWith(last));
      if (hits.length === 1) { parts[parts.length - 1] = hits[0]; input.value = parts.join(" ") + (parts.length === 1 ? " " : ""); }
      else if (hits.length > 1) print(input.value, hits.join("  "));
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      out.innerHTML = "";
    }
  });

  // Clickable command chips in the hint line
  document.querySelectorAll(".cmd-chip").forEach((b) => b.addEventListener("click", () => { run(b.dataset.cmd); if (!isPhone()) input.focus(); }));

  // Click anywhere in the terminal to type (unless selecting text or clicking a link/button)
  body.addEventListener("click", (e) => {
    if (e.target.closest("a, button, input") || String(window.getSelection())) return;
    input.focus({ preventScroll: true });
  });

  // Focus the prompt on load (desktop only: no surprise keyboard on phones)
  if (!isPhone()) setTimeout(() => input.focus({ preventScroll: true }), 1400);
})();