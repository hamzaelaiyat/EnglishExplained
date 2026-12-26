const api = typeof browser !== "undefined" ? browser : chrome;
const toggleBtn = document.getElementById("toggle-btn");
const siteInput = document.getElementById("site-input");
const addBtn = document.getElementById("add-btn");
const listEl = document.getElementById("blacklist");

const DEFAULT_BLACKLIST = ["english-explained.vercel.app", "the-english-explained.vercel.app"];

async function render() {
  const data = await api.storage.local.get(["blacklist", "enabled"]);
  const enabled = data.enabled !== false;
  toggleBtn.textContent = enabled ? "Extension: Enabled" : "Extension: Paused";
  toggleBtn.className = enabled ? "primary" : "";

  let list = data.blacklist;
  if (!Array.isArray(list)) {
    list = [...DEFAULT_BLACKLIST];
    await api.storage.local.set({ blacklist: list });
  }
  listEl.innerHTML = list.length
    ? ""
    : `<li style="color:#94a3b8;">No blacklisted sites</li>`;

  for (const domain of list) {
    const li = document.createElement("li");
    li.innerHTML = `<span>${domain}</span>`;
    const rm = document.createElement("button");
    rm.textContent = "Remove";
    rm.addEventListener("click", async () => {
      const next = list.filter((d) => d !== domain);
      await api.storage.local.set({ blacklist: next });
      render();
    });
    li.appendChild(rm);
    listEl.appendChild(li);
  }
}

toggleBtn.addEventListener("click", async () => {
  const data = await api.storage.local.get(["enabled"]);
  await api.storage.local.set({ enabled: data.enabled === false });
  render();
});

addBtn.addEventListener("click", async () => {
  const domain = siteInput.value.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0];
  if (!domain) return;
  const data = await api.storage.local.get(["blacklist"]);
  const list = Array.isArray(data.blacklist) ? data.blacklist : [];
  if (!list.includes(domain)) list.push(domain);
  await api.storage.local.set({ blacklist: list });
  siteInput.value = "";
  render();
});

render();
