      /* ====== Simple data layer (localStorage) ====== */
      const ADMIN_PASS = "admin123"; // change me
      const LS_KEY = "ffc_confessions_v1";
      const LS_REACTIONS = "ffc_reactions_v1"; // per-user reaction memory

      const state = {
        confessions: loadConfessions(),
        reactions: loadReactions(), // { confessionId: "emoji" }
        adminUnlocked: false,
      };

      function loadConfessions() {
        try {
          const raw = localStorage.getItem(LS_KEY);
          return raw ? JSON.parse(raw) : [];
        } catch (e) {
          return [];
        }
      }
      function saveConfessions() {
        localStorage.setItem(LS_KEY, JSON.stringify(state.confessions));
      }
      function loadReactions() {
        try {
          const raw = localStorage.getItem(LS_REACTIONS);
          return raw ? JSON.parse(raw) : {};
        } catch (e) {
          return {};
        }
      }
      function saveReactions() {
        localStorage.setItem(LS_REACTIONS, JSON.stringify(state.reactions));
      }

      /* ====== Helpers ====== */
      const uid = () =>
        Math.random().toString(36).slice(2) + Date.now().toString(36);
      const nowISO = () => new Date().toISOString();

      function createConfession(data) {
        return {
          id: uid(),
          title: (data.title || "").trim(),
          body: (data.body || "").trim(),
          hashtag: (data.hashtag || "").trim(),
          name: (data.name || "").trim(),
          gender: (data.gender || "").trim(),
          status: "pending", // pending | approved | rejected
          createdAt: nowISO(),
          reactions: { "🔥": 0, "😂": 0, "🤯": 0, "💖": 0, "👍": 0 },
        };
      }

      /* ====== UI wiring ====== */
      const tabs = document.querySelectorAll(".tab");
      const sections = {
        feed: document.getElementById("feed"),
        submit: document.getElementById("submit"),
        admin: document.getElementById("admin"),
      };
      tabs.forEach((t) => {
        t.addEventListener("click", () => {
          tabs.forEach((x) => {
            x.classList.remove("active");
            x.setAttribute("aria-selected", "false");
          });
          t.classList.add("active");
          t.setAttribute("aria-selected", "true");
          Object.values(sections).forEach((s) => (s.hidden = true));
          sections[t.dataset.tab].hidden = false;
          render();
        });
      });

      /* ====== Submit form ====== */
      const form = document.getElementById("confForm");
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const data = {
          title: form.title.value,
          body: form.body.value,
          hashtag: form.hashtag.value,
          name: form.name.value,
          gender: form.gender.value,
        };
        const conf = createConfession(data);
        state.confessions.unshift(conf);
        saveConfessions();
        form.reset();
        alert("Submitted! Your confession is pending admin approval.");
        // switch to feed
        tabs.forEach((x) => x.classList.remove("active"));
        document.querySelector('.tab[data-tab="feed"]').classList.add("active");
        Object.values(sections).forEach((s) => (s.hidden = true));
        sections.feed.hidden = false;
        render();
      });

      /* ====== Admin auth ====== */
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

      function render() {
        renderFeed();
        renderAdmin();
      }

      function renderFeed() {
        const approved = state.confessions.filter(
          (c) => c.status === "approved",
        );
        if (!approved.length) {
          feedList.innerHTML = `<div class="empty">No approved confessions yet. Be the first to submit!</div>`;
          return;
        }
        feedList.innerHTML = approved
          .map((c) => confessionCard(c, false))
          .join("");
        // attach reaction handlers
        approved.forEach((c) => attachReactionHandlers(c.id));
      }

      function renderAdmin() {
        if (!state.adminUnlocked) {
          reviewList.innerHTML = `<div class="empty">Admin locked. Enter passcode to review pending confessions.</div>`;
          return;
        }
        const pending = state.confessions.filter((c) => c.status === "pending");
        if (!pending.length) {
          reviewList.innerHTML = `<div class="empty">Nothing to review. Fresh air!</div>`;
          return;
        }
        reviewList.innerHTML = pending
          .map((c) => confessionCard(c, true))
          .join("");
        // attach approve/reject handlers
        pending.forEach((c) => {
          const approveBtn = document.querySelector(`#approve-${c.id}`);
          const rejectBtn = document.querySelector(`#reject-${c.id}`);
          approveBtn.addEventListener("click", () => {
            c.status = "approved";
            saveConfessions();
            render();
          });
          rejectBtn.addEventListener("click", () => {
            c.status = "rejected";
            saveConfessions();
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
        const reactions = Object.entries(c.reactions)
          .map(([emoji, count]) => {
            const active = state.reactions[c.id] === emoji ? "active" : "";
            return `
          <button class="react ${active}" data-id="${c.id}" data-emoji="${emoji}" aria-label="React ${emoji}">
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
        <article class="card" id="conf-${c.id}" aria-live="polite">
          ${c.title ? `<h3 class="conf-title">${escapeHTML(c.title)}</h3>` : `<h3 class="conf-title">Untitled confession</h3>`}
          ${c.body ? `<p class="conf-body">${escapeHTML(c.body)}</p>` : `<p class="conf-body" style="color:var(--muted)">No body text provided.</p>`}
          ${tags}
          <div class="meta">
            <span>By ${escapeHTML(who)}</span>
            <span>•</span>
            <span>${new Date(c.createdAt).toLocaleString()}</span>
            <span class="status-badge">${c.status}</span>
          </div>
          ${!isAdmin ? `<div class="reactions" id="reactions-${c.id}">${reactions}</div>` : ""}
          ${adminControls}
        </article>
      `;
      }

      function attachReactionHandlers(confessionId) {
        const container = document.getElementById(`reactions-${confessionId}`);
        if (!container) return;
        container.querySelectorAll(".react").forEach((btn) => {
          btn.addEventListener("click", () => {
            const emoji = btn.dataset.emoji;
            const c = state.confessions.find((x) => x.id === confessionId);
            if (!c) return;

            const prev = state.reactions[confessionId];
            if (prev && prev !== emoji) {
              // switch reaction: decrement previous, increment new
              c.reactions[prev] = Math.max(0, (c.reactions[prev] || 0) - 1);
              c.reactions[emoji] = (c.reactions[emoji] || 0) + 1;
              state.reactions[confessionId] = emoji;
            } else if (!prev) {
              // first time react
              c.reactions[emoji] = (c.reactions[emoji] || 0) + 1;
              state.reactions[confessionId] = emoji;
            } else {
              // already reacted with same emoji: ignore
              return;
            }
            saveConfessions();
            saveReactions();
            renderFeed(); // refresh counts + active state
          });
        });
      }

      /* ====== Security-lite: escape HTML ====== */
      function escapeHTML(str) {
        return String(str)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#039;");
      }

      // Initial render
      render();