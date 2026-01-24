
/* ====== Theme toggle ====== */
const themeToggle = document.getElementById("themeToggle");
const THEME_KEY = "ffc_theme";

const savedTheme = localStorage.getItem(THEME_KEY);
if (savedTheme === "light") {
  document.body.classList.add("light");
  themeToggle.textContent = "☀️";
}
themeToggle.addEventListener("click", () => {
  const isLight = document.body.classList.toggle("light");
  themeToggle.textContent = isLight ? "☀️" : "🌙";
  localStorage.setItem(THEME_KEY, isLight ? "light" : "dark");
});


/* ====== App State ====== */
const state = {
  confessions: [],
  adminUnlocked: false,
  adminPass: "",
  reactionsLocal: {}, // to prevent multiple reactions
};

const ADMIN_PASS = "Siphai123"; // keep this secret later

/* ====== UI wiring ====== */
const tabs = document.querySelectorAll(".tab");
const sections = {
  feed: document.getElementById("feed"),
  submit: document.getElementById("submit"),
  admin: document.getElementById("admin"),
};

tabs.forEach((t) => {
  t.addEventListener("click", () => {
    tabs.forEach((x) => x.classList.remove("active"));
    t.classList.add("active");
    Object.values(sections).forEach((s) => (s.hidden = true));
    sections[t.dataset.tab].hidden = false;
    render();
  });
});

/* ====== Submit ====== */
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    title: form.title.value,
    body: form.body.value,
    hashtag: form.hashtag.value,
    name: form.name.value,
    gender: form.gender.value,
    status: "pending",
    created_at: new Date().toISOString(),
    reactions: { "🔥": 0, "😂": 0, "🤯": 0, "💖": 0, "👍": 0 },
  };

  // Correct API endpoint
  const res = await fetch("http://localhost:5000/api/feed/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const result = await res.json();
  alert("Submitted! Waiting for admin approval.");

  form.reset();
});


/* ====== Admin ====== */
const adminStatus = document.getElementById("adminStatus");
const adminPass = document.getElementById("adminPass");
const adminLogin = document.getElementById("adminLogin");
const adminLogout = document.getElementById("adminLogout");

adminLogin.addEventListener("click", () => {
  if (adminPass.value === ADMIN_PASS) {
    state.adminUnlocked = true;
    adminStatus.textContent = "Unlocked";
    adminLogout.hidden = false;
    adminLogin.hidden = true;
    adminPass.disabled = true;
    render();
  } else {
    alert("Wrong passcode.");
  }
});

adminLogout.addEventListener("click", () => {
  state.adminUnlocked = false;
  adminStatus.textContent = "Locked";
  adminLogout.hidden = true;
  adminLogin.hidden = false;
  adminPass.disabled = false;
  adminPass.value = "";
  render();
});

/* ====== Rendering ====== */
const feedList = document.getElementById("feedList");
const reviewList = document.getElementById("reviewList");

async function render() {
  // await loadFeed();
  renderFeed();
  renderAdmin();
}


async function fetchFeed() {
  const res = await fetch("http://localhost:5000/api/feed");
  return res.json();
}



// async function renderFeed() {
//   const data = await fetchFeed();
//    const approved = data.confession
//   // const approved = data.confession.filter((c) => c.name === "Anonymous");
//   if (!approved.length) {
//     // feedList.innerHTML = `<div class="empty">No approved confessions yet.</div>`;
//     return "Empty list";
//   }
//   console.log("Approved confessions:", approved);

//   // feedList.innerHTML = approved.map((c) => confessionCard(c, false)).join("");
//   // approved.forEach((c) => attachReactionHandlers(c.id));
// }

async function renderFeed() {
  const approved = await fetchFeed();

  if (!approved.length) {
    feedList.innerHTML = `<div class="empty">No approved confessions yet.</div>`;
    return;
  }

  feedList.innerHTML = approved
    .map((c) => confessionCard(c, false))
    .join("");
}


function renderAdmin() {
  if (!state.adminUnlocked) {
    reviewList.innerHTML = `<div class="empty">Admin locked.</div>`;
    return;
  }

  // Show pending confessions
  reviewList.innerHTML = `<div class="empty">Loading...</div>`;
  loadPending();
}

async function loadPending() {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/confessions?status=eq.pending&select=*`,
    {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    }
  );
  const pending = await res.json();

  if (!pending.length) {
    reviewList.innerHTML = `<div class="empty">No pending confessions.</div>`;
    return;
  }

  reviewList.innerHTML = pending.map((c) => confessionCard(c, true)).join("");

  pending.forEach((c) => {
    document.getElementById(`approve-${c.id}`).addEventListener("click", async () => {
      await supabase.updateStatus(c.id, "approved");
      render();
    });
    document.getElementById(`reject-${c.id}`).addEventListener("click", async () => {
      await supabase.updateStatus(c.id, "rejected");
      render();
    });
  });
}

function confessionCard(c, isAdmin) {
  const tags = c.hashtag
    ? `<div class="chips"><span class="chip">${escapeHTML(c.hashtag)}</span></div>`
    : "";

  const who =
    (c.name || "Anonymous") +
    (c.gender ? ` • ${escapeHTML(c.gender)}` : "");

  const reactions = Object.entries(c.reactions || {})
    .map(([emoji, count]) => {
      return `
        <button class="react" data-id="${c.id}" data-emoji="${emoji}">
          <span>${emoji}</span><span>${count}</span>
        </button>
      `;
    })
    .join("");

  const adminControls = isAdmin
    ? `
      <div class="row" style="margin-top:12px">
        <button class="btn ok" id="approve-${c.id}">Approve</button>
        <button class="btn danger" id="reject-${c.id}">Reject</button>
      </div>
    `
    : "";

  return `
    <article class="card" id="conf-${c.id}">
      ${c.title ? `<h3 class="conf-title">${escapeHTML(c.title)}</h3>` : `<h3 class="conf-title">Untitled confession</h3>`}
      ${c.body ? `<p class="conf-body">${escapeHTML(c.body)}</p>` : `<p class="conf-body">No body text provided.</p>`}
      ${tags}
      <div class="meta">
        <span>By ${escapeHTML(who)}</span>
        <span>•</span>
        <span>${new Date(c.created_at).toLocaleString()}</span>
        <span class="status-badge">${c.status}</span>
      </div>
      ${!isAdmin ? `<div class="reactions" id="reactions-${c.id}">${reactions}</div>` : ""}
      ${adminControls}
    </article>
  `;
}

function attachReactionHandlers(id) {
  const container = document.getElementById(`reactions-${id}`);
  if (!container) return;

  container.querySelectorAll(".react").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const emoji = btn.dataset.emoji;

      // prevent multi reactions
      if (state.reactionsLocal[id]) return;
      state.reactionsLocal[id] = emoji;

      const conf = state.confessions.find((c) => c.id === id);
      conf.reactions[emoji] = (conf.reactions[emoji] || 0) + 1;

      await supabase.updateReaction(id, conf.reactions);
      render();
    });
  });
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* Initial render */
render();