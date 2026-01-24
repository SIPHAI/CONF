const confessionList = document.getElementById("feedList");

  function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

fetch("http://localhost:5000/api/feed")  // 🔥 Replace with your API URL
  .then(response => response.json())
  .then(data => {
    // data is an array of confessions
    console.log(data)
    data.forEach(confessions => {
      const div = document.createElement("div");
      div.innerHTML = `
        <article class="card" id="conf-${confessions.id}">
               ${confessions.title ? `<h3 class="conf-title">${escapeHTML(confessions.title)}</h3>` : `<h3 class="conf-title">Untitled confessions</h3>`}
               ${confessions.body ? `<p class="conf-body">${escapeHTML(confessions.body)}</p>` : `<p class="conf-body">No body text provided.</p>`}
               <div class="chips"><span class="chip">${escapeHTML(confessions.hashtag)}</span></div>
               <div class="meta">
               <span>By ${escapeHTML(confessions.name)}</span>
               <span>•</span>
               <span>${new Date(confessions.createdAt).toLocaleString()}</span>
               <span class="status-badge">${confessions.status}</span>
               </div>
               <div class="reactions" id="reactions-${confessions.id}">${Object.entries(confessions.reactions || {})
                    .map(([emoji, count]) => {
                         return `
                         <button class="react" data-id="${confessions.id}" data-emoji="${emoji}">
                              <span>${emoji}</span><span>${count}</span>
                         </button>
                         `;
                    })
                    .join("")
               }</div>
          </article>
      `;
      confessionList.appendChild(div);
    });
  })
  .catch(error => {
    console.error("Error:", error);
    confessionList.innerHTML = "Failed to load data.";
  });

  confessionList.addEventListener("click", async (e) => {
  const btn = e.target.closest(".react");
  if (!btn) return;

  const confessionId = btn.dataset.id;
  const emoji = btn.dataset.emoji;

  const countSpan = btn.querySelector("span:last-child");
  let count = parseInt(countSpan.textContent, 10);

  // toggle reaction
  if (btn.classList.contains("active")) {
    count--;
    btn.classList.remove("active");
  } else {
    count++;
    btn.classList.add("active");
  }

  countSpan.textContent = count;

  // OPTIONAL: sync with backend
//   try {
//     await fetch(`http://localhost:5000/api/react`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         confessionId,
//         emoji,
//         action: btn.classList.contains("active") ? "add" : "remove"
//       })
//     });
//   } catch (err) {
//     console.error("Reaction update failed", err);
//   }
});





