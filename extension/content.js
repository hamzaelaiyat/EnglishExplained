(() => {
  const api = typeof browser !== "undefined" ? browser : chrome;
  const host = window.location.hostname.toLowerCase();

  let hiddenThisSession = false;
  let blacklisted = false;
  let activeWord = null;
  let pillEl = null;
  let pinned = false;
  let rafId = 0;

  const DEFAULT_BLACKLIST = ["english-explained.vercel.app", "the-english-explained.vercel.app"];

  async function checkDisabled() {
    try {
      const data = await api.storage.local.get(["blacklist", "enabled"]);
      if (data.enabled === false) return true;
      let list = data.blacklist;
      if (!Array.isArray(list)) {
        list = [...DEFAULT_BLACKLIST];
        await api.storage.local.set({ blacklist: list });
      }
      blacklisted = list.some((d) => host === d || host.endsWith("." + d));
      return blacklisted || hiddenThisSession;
    } catch {
      return hiddenThisSession;
    }
  }

  function removePill() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    pinned = false;
    if (pillEl) {
      pillEl.remove();
      pillEl = null;
    }
  }

  function getSelectedWord() {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return null;
    const text = sel.toString().trim().replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, "");
    if (!text || text.includes(" ") || text.length < 2 || text.length > 32) return null;
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) return null;
    return { word: text.toLowerCase(), rect };
  }

  async function lookupWord(word) {
    const encoded = encodeURIComponent(word);
    try {
      const r1 = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encoded}`);
      if (r1.ok) {
        const data = await r1.json();
        const entry = Array.isArray(data) ? data[0] : null;
        if (entry?.meanings?.length) {
          const audioUrl = (entry.phonetics || [])
            .map((p) => p.audio)
            .find((a) => Boolean(a && a.trim()));
          return {
            word: entry.word || word,
            phonetic: entry.phonetic || "",
            audioUrl: audioUrl ? (audioUrl.startsWith("//") ? "https:" + audioUrl : audioUrl) : "",
            meanings: entry.meanings.slice(0, 3).map((m) => ({
              pos: m.partOfSpeech || "word",
              definitions: (m.definitions || []).slice(0, 2).map((d) => d.definition).filter(Boolean),
            })),
            source: "dictionaryapi.dev",
          };
        }
      }
    } catch {}

    try {
      const r2 = await fetch(`https://freedictionaryapi.com/api/v1/entries/en/${encoded}`);
      if (r2.ok) {
        const data = await r2.json();
        const entries = Array.isArray(data?.entries) ? data.entries : [data];
        const first = entries[0];
        const defs = (first?.senses || [])
          .slice(0, 3)
          .map((s) => s.definition || s.glosses?.[0] || "")
          .filter(Boolean);
        if (defs.length) {
          return {
            word,
            phonetic: "",
            audioUrl: "",
            meanings: [{ pos: first.partOfSpeech || "entry", definitions: defs }],
            source: "freedictionaryapi.com",
          };
        }
      }
    } catch {}

    // 3. Wikipedia REST summary fallback
    try {
      const r3 = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encoded}`);
      if (r3.ok) {
        const data = await r3.json();
        if (data?.extract) {
          return {
            word: data.title || word,
            phonetic: "",
            audioUrl: "",
            meanings: [{ pos: "Wikipedia", definitions: [data.extract] }],
            source: "en.wikipedia.org",
          };
        }
      }
    } catch {}

    return null;
  }

  async function openModal(word) {
    removePill();
    const backdrop = document.createElement("div");
    backdrop.className = "hd-modal-backdrop";
    backdrop.innerHTML = `
      <div class="hd-modal">
        <div class="hd-modal-head">
          <div>
            <h3 class="hd-modal-word">${word}</h3>
            <p class="hd-modal-phonetic" id="hd-phonetic"></p>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button class="hd-btn hd-btn-muted" id="hd-close">✕</button>
          </div>
        </div>
        <div id="hd-body" style="font-size:13px;color:#475569;">Looking up definition…</div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const close = () => backdrop.remove();
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) close();
    });
    backdrop.querySelector("#hd-close").addEventListener("click", close);

    const res = await lookupWord(word);
    const body = backdrop.querySelector("#hd-body");
    const phon = backdrop.querySelector("#hd-phonetic");

    if (!res) {
      body.textContent = `No definition found for "${word}".`;
      return;
    }
    if (res.phonetic) phon.textContent = res.phonetic;
    body.innerHTML = res.meanings
      .map(
        (m) => `
        <div>
          <span class="hd-pos">${m.pos}</span>
          <ul class="hd-defs">${m.definitions.map((d) => `<li>${d}</li>`).join("")}</ul>
        </div>`
      )
      .join("") + `<div style="text-align:right;font-size:11px;color:#94a3b8;">Source: ${res.source}</div>`;
  }

  function showPill(word, rect) {
    removePill();
    activeWord = word;
    pillEl = document.createElement("div");
    pillEl.className = "hd-pill";
    pillEl.style.left = `${Math.max(10, Math.min(window.innerWidth - 260, rect.left))}px`;
    pillEl.style.top = `${Math.max(10, rect.top - 42)}px`;
    pillEl.innerHTML = `
      <div class="hd-pill-row">
        <button class="hd-btn" id="hd-lookup">↑ ${word}</button>
        <button class="hd-btn hd-btn-muted" id="hd-hide-session" title="Hide for this session">Hide</button>
        <button class="hd-btn hd-btn-muted" id="hd-hide-site" title="Blacklist this site">Block site</button>
      </div>
      <div class="hd-bar-track"><div class="hd-bar-fill" id="hd-bar"></div></div>
    `;
    document.body.appendChild(pillEl);

    pillEl.querySelector("#hd-lookup").addEventListener("click", () => openModal(word));
    pillEl.querySelector("#hd-hide-session").addEventListener("click", () => {
      hiddenThisSession = true;
      removePill();
    });
    pillEl.querySelector("#hd-hide-site").addEventListener("click", async () => {
      const data = await api.storage.local.get(["blacklist"]);
      const list = Array.isArray(data.blacklist) ? data.blacklist : [];
      if (!list.includes(host)) list.push(host);
      await api.storage.local.set({ blacklist: list });
      blacklisted = true;
      removePill();
    });

    const bar = pillEl.querySelector("#hd-bar");
    const start = performance.now();
    const duration = 1500;
    const tick = (now) => {
      if (!pillEl) return;
      const pct = Math.min(100, ((now - start) / duration) * 100);
      bar.style.width = `${pct}%`;
      if (pct >= 100) {
        pinned = true;
        pillEl.classList.add("hd-pinned");
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
  }

  document.addEventListener("mouseup", async () => {
    if (await checkDisabled()) return;
    const sel = getSelectedWord();
    if (sel) {
      showPill(sel.word, sel.rect);
    } else if (!pinned) {
      removePill();
    }
  });
})();
