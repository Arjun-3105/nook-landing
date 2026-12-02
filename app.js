(function () {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ─── 1. Theme Toggle ───
  const themeBtn = document.getElementById("themeToggle");
  themeBtn?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("nook-site-theme", next);
    } catch (_) {}
  });

  // ─── 2. Toast Helper ───
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
  }

  // ─── 3. Morphing Hero Headline Words ───
  const morphSlot = document.getElementById("morphSlot");
  if (morphSlot && !reducedMotion) {
    const words = Array.from(morphSlot.querySelectorAll(".morph-word"));
    let idx = 0;
    let paused = false;

    morphSlot.addEventListener("mouseenter", () => { paused = true; });
    morphSlot.addEventListener("mouseleave", () => { paused = false; });

    setInterval(() => {
      if (paused || words.length < 2) return;
      const current = words[idx];
      const nextIdx = (idx + 1) % words.length;
      const next = words[nextIdx];

      current.classList.remove("is-active");
      current.classList.add("is-leaving");
      setTimeout(() => current.classList.remove("is-leaving"), 380);

      next.classList.add("is-active");
      idx = nextIdx;
    }, 2400);
  }

  // ─── 4. Split-Word Scroll Reveals (Jellykit-style crisp rise-in) ───
  function prepareSplitHeading(el) {
    if (reducedMotion) {
      el.classList.add("is-visible");
      return;
    }

    let wordIndex = 0;
    const childNodes = Array.from(el.childNodes);
    const fragment = document.createDocumentFragment();

    childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const parts = node.textContent.split(/(\s+)/);
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            fragment.appendChild(document.createTextNode(part));
          } else {
            const clip = document.createElement("span");
            clip.className = "word-clip";
            const inner = document.createElement("span");
            inner.className = "word-inner";
            inner.style.setProperty("--wd", `${Math.min(wordIndex * 18, 120)}ms`);
            inner.textContent = part;
            clip.appendChild(inner);
            fragment.appendChild(clip);
            wordIndex++;
          }
        });
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        if (node.tagName === "BR") {
          fragment.appendChild(node.cloneNode());
        } else {
          const clip = document.createElement("span");
          clip.className = "word-clip";
          const inner = document.createElement("span");
          inner.className = "word-inner";
          inner.style.setProperty("--wd", `${Math.min(wordIndex * 18, 120)}ms`);
          inner.appendChild(node.cloneNode(true));
          clip.appendChild(inner);
          fragment.appendChild(clip);
          wordIndex++;
        }
      }
    });

    el.textContent = "";
    el.appendChild(fragment);
  }

  const splitHeadings = document.querySelectorAll(".split-reveal");
  splitHeadings.forEach(prepareSplitHeading);

  const revealTargets = document.querySelectorAll(".split-reveal, .reveal-card");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "120px 0px" }
    );
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  }

  // ─── 5. Interactive Habitat Demo ───
  const MOMENTS = {
    tidy: {
      img: "assets/creature/happy.png",
      mood: "MOOD · HAPPY",
      tabs: "12 OPEN TABS",
      text: "All quiet for now. You're actually on top of your tabs today."
    },
    overload: {
      img: "assets/creature/shocked.png",
      mood: "MOOD · SHOCKED",
      tabs: "73 OPEN TABS",
      text: "73 open tabs?! Let's tuck the noisy ones away into a clean archive."
    },
    reading: {
      img: "assets/creature/reading.png",
      mood: "MOOD · RETURN POINT",
      tabs: "SCROLL SAVED · 64%",
      text: "Remembered your exact paragraph on that long engineering post. Ready to jump back!"
    },
    decay: {
      img: "assets/creature/decaying.png",
      mood: "MOOD · DECAYING",
      tabs: "42-DAY BOOKMARK",
      text: "This bookmark has been aging for 42 days without a visit. Revive or let go?"
    },
    night: {
      img: "assets/creature/sleepy.png",
      mood: "MOOD · SLEEPY",
      tabs: "LATE NIGHT · 01:14 AM",
      text: "Past midnight on a rabbit hole. Putting these into tomorrow's morning queue."
    }
  };

  const POKE_REACTIONS = [
    { img: "assets/creature/curious.png", mood: "MOOD · CURIOUS", text: "Ooh! Need me to cluster your research tabs by domain?" },
    { img: "assets/creature/excited.png", mood: "MOOD · EXCITED", text: "Press '/' inside the popup to search tabs, reading points & tasks instantly!" },
    { img: "assets/creature/love.png", mood: "MOOD · GRATEFUL", text: "Zero cloud servers here — everything stays safely in chrome.storage.local." },
    { img: "assets/creature/thinking.png", mood: "MOOD · THINKING", text: "Wait... why did you open those 4 docs? Add a 1-line note so you won't forget!" }
  ];

  const imgEl = document.getElementById("demoCreatureImg");
  const moodTagEl = document.getElementById("demoMoodTag");
  const speechTextEl = document.getElementById("demoSpeechText");
  const tabBadgeEl = document.getElementById("tabCounterBadge");
  const pokeBtn = document.getElementById("pokeCreatureBtn");
  const bankruptcyBtn = document.getElementById("demoBankruptcyBtn");
  const momentBtns = Array.from(document.querySelectorAll(".moment-btn"));

  let pokeIndex = 0;

  function renderAnimatedSpeech(text) {
    if (!speechTextEl) return;
    if (reducedMotion) {
      speechTextEl.textContent = text;
      return;
    }
    speechTextEl.textContent = "";
    const words = text.split(" ");
    words.forEach((word, i) => {
      const span = document.createElement("span");
      span.className = "speech-word";
      span.style.animationDelay = `${Math.min(i * 12, 140)}ms`;
      span.textContent = word;
      speechTextEl.appendChild(span);
      if (i < words.length - 1) {
        speechTextEl.appendChild(document.createTextNode(" "));
      }
    });
  }

  function applyHabitatState(state) {
    if (!state) return;
    if (imgEl) {
      imgEl.src = state.img;
      imgEl.alt = `Nook companion in ${state.mood.toLowerCase()} state`;
    }
    if (moodTagEl) moodTagEl.textContent = state.mood;
    if (tabBadgeEl && state.tabs) tabBadgeEl.textContent = state.tabs;
    renderAnimatedSpeech(state.text);

    if (pokeBtn) {
      pokeBtn.classList.remove("is-poked");
      void pokeBtn.offsetWidth;
      pokeBtn.classList.add("is-poked");
    }
  }

  momentBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      momentBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      applyHabitatState(MOMENTS[btn.dataset.moment]);
    });
  });

  pokeBtn?.addEventListener("click", () => {
    momentBtns.forEach((b) => b.classList.remove("is-active"));
    const reaction = POKE_REACTIONS[pokeIndex % POKE_REACTIONS.length];
    pokeIndex++;
    applyHabitatState({
      ...reaction,
      tabs: tabBadgeEl?.textContent || "12 OPEN TABS"
    });
  });

  bankruptcyBtn?.addEventListener("click", () => {
    momentBtns.forEach((b) => b.classList.remove("is-active"));
    applyHabitatState({
      img: "assets/creature/cheering.png",
      mood: "MOOD · PROUD!",
      tabs: "1 CLEAN TAB",
      text: "Tab bankruptcy declared! All cluttered tabs are safely archived — zero guilt, fresh mind."
    });
    showToast("Tabs tucked into archive! Clean slate achieved 🌱");
  });

  // ─── 6. Browser Switcher in Manual Install Guide ───
  const browserTabs = Array.from(document.querySelectorAll(".browser-tab"));
  const browserUrlEl = document.getElementById("browserExtUrl");
  const browserUrlInlineEl = document.getElementById("browserExtUrlInline");

  browserTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      browserTabs.forEach((t) => t.classList.remove("is-active"));
      tab.classList.add("is-active");
      const url = tab.dataset.url || "chrome://extensions";
      if (browserUrlEl) browserUrlEl.textContent = url;
      if (browserUrlInlineEl) browserUrlInlineEl.textContent = url;
    });
  });

  // ─── 7. Copy Buttons ───
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.dataset.copyTarget;
      const targetEl = targetId ? document.getElementById(targetId) : null;
      const text = targetEl?.textContent?.trim();
      if (!text) return;

      try {
        await copyText(text);
        const original = btn.textContent;
        btn.textContent = "Copied ✓";
        showToast(`Copied: ${text}`);
        setTimeout(() => { btn.textContent = original; }, 1600);
      } catch (_) {
        showToast("Select and copy the text manually");
      }
    });
  });
})();
