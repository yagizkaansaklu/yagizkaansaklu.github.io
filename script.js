(function () {
  "use strict";

  const root = document.documentElement;

  /* ---------------------------------------------------------
     1. Site-wide Dark / Light Theme Toggle
     --------------------------------------------------------- */
  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("yk-theme", next);
      } catch (e) {}
    });
  }

  /* ---------------------------------------------------------
     2. Mobile Navigation Drawer
     --------------------------------------------------------- */
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");

  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener("click", () => {
      const isOpen = mobileNav.classList.toggle("open");
      mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
      mobileNav.setAttribute("aria-hidden", String(!isOpen));
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.classList.remove("open");
        mobileMenuBtn.setAttribute("aria-expanded", "false");
        mobileNav.setAttribute("aria-hidden", "true");
      });
    });
  }

  /* ---------------------------------------------------------
     3. FinanceTracker Interactive Mini Preview
     --------------------------------------------------------- */
  const ftWidget = document.getElementById("ftMiniWidget");
  const ftThemeBtn = document.getElementById("ftMiniThemeBtn");
  const ftPinBtn = document.getElementById("ftMiniPinBtn");
  const ftHint = document.getElementById("ftPreviewHint");

  function updateFtHint() {
    if (!ftHint || !ftWidget || !ftPinBtn) return;
    const themeLabel = ftWidget.classList.contains("light-mode")
      ? "Minimal Açık"
      : "Saf Obsidyen";
    const pinLabel = ftPinBtn.classList.contains("active") ? "Sabitli" : "Serbest";
    ftHint.textContent = `${themeLabel} · ${pinLabel}`;
  }

  if (ftThemeBtn && ftWidget) {
    ftThemeBtn.addEventListener("click", () => {
      ftWidget.classList.toggle("light-mode");
      updateFtHint();
    });
  }

  if (ftPinBtn) {
    ftPinBtn.addEventListener("click", () => {
      ftPinBtn.classList.toggle("active");
      updateFtHint();
    });
  }

  /* ---------------------------------------------------------
     3b. Lenos Launcher Interactive Mini Preview
     --------------------------------------------------------- */
  const lenosLoaderBtns = document.querySelectorAll(".lenos-loader-btn");
  const lenosProfileDetail = document.getElementById("lenosProfileDetail");
  const lenosPreviewHint = document.getElementById("lenosPreviewHint");
  const lenosPlayBtn = document.getElementById("lenosPlayBtn");
  const lenosLaunchStatus = document.getElementById("lenosLaunchStatus");
  const lenosProgressFill = document.getElementById("lenosProgressFill");
  let lenosActiveLoader = "Fabric";
  let lenosLaunchTimers = [];

  lenosLoaderBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      lenosLoaderBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      lenosActiveLoader = btn.dataset.loader || "Fabric";
      if (lenosProfileDetail && btn.dataset.detail) {
        lenosProfileDetail.textContent = btn.dataset.detail;
      }
      if (lenosPreviewHint) {
        lenosPreviewHint.textContent = `${lenosActiveLoader} · Java 21 Hazır`;
      }
      if (lenosLaunchStatus && !lenosPlayBtn?.disabled) {
        lenosLaunchStatus.textContent = `${lenosActiveLoader} profili seçildi · Başlatmaya hazır`;
      }
    });
  });

  if (lenosPlayBtn && lenosLaunchStatus && lenosProgressFill) {
    lenosPlayBtn.addEventListener("click", () => {
      lenosLaunchTimers.forEach((id) => clearTimeout(id));
      lenosLaunchTimers = [];

      lenosPlayBtn.disabled = true;
      lenosPlayBtn.querySelector("span").textContent = "HAZIRLANIYOR";
      lenosLaunchStatus.textContent = `Java 21 & ${lenosActiveLoader} doğrulanıyor...`;
      lenosProgressFill.style.width = "45%";

      lenosLaunchTimers.push(
        setTimeout(() => {
          lenosLaunchStatus.textContent = "Kütüphaneler & skin önbelleği hazır ✓";
          lenosProgressFill.style.width = "100%";
          lenosPlayBtn.querySelector("span").textContent = "HAZIR ✓";
        }, 700)
      );

      lenosLaunchTimers.push(
        setTimeout(() => {
          lenosPlayBtn.disabled = false;
          lenosPlayBtn.querySelector("span").textContent = "OYNA";
          lenosProgressFill.style.width = "0%";
          lenosLaunchStatus.textContent = `${lenosActiveLoader} profili hazır · Başlatmak için OYNA'ya tıkla`;
        }, 2400)
      );
    });
  }

  /* ---------------------------------------------------------
     3c. Ne Var Ne Yok Interactive Mini Preview
     --------------------------------------------------------- */
  const nvnyWidget = document.getElementById("nvnyMiniWidget");
  const nvnyThemeBtn = document.getElementById("nvnyThemeBtn");
  const nvnyPreviewHint = document.getElementById("nvnyPreviewHint");
  const nvnySpaceBtns = document.querySelectorAll(".nvny-space-btn");
  const nvnyItemsList = document.getElementById("nvnyItemsList");
  const nvnyListCount = document.getElementById("nvnyListCount");

  const nvnySpaces = {
    ogrenci: {
      label: "Öğrenci Evi",
      items: [
        { name: "Yumurta", status: "Bitti", done: false },
        { name: "Süt", status: "Azaldı", done: false },
        { name: "Ekmek", status: "Alındı", done: true },
        { name: "Makarna", status: "Alındı", done: true },
      ],
    },
    ev: {
      label: "Ev",
      items: [
        { name: "Çay", status: "Bitti", done: false },
        { name: "Zeytinyağı", status: "Azaldı", done: false },
        { name: "Yoğurt", status: "Alındı", done: true },
        { name: "Domates", status: "Alındı", done: true },
      ],
    },
    ofis: {
      label: "Ofis",
      items: [
        { name: "Filtre Kahve", status: "Bitti", done: false },
        { name: "Kâğıt Havlu", status: "Azaldı", done: false },
        { name: "Maden Suyu", status: "Alındı", done: true },
        { name: "Bardak", status: "Alındı", done: true },
      ],
    },
  };

  let nvnyActiveSpace = "ogrenci";

  function updateNvnyHint() {
    if (!nvnyPreviewHint || !nvnyWidget) return;
    const spaceName = nvnySpaces[nvnyActiveSpace]?.label || "Öğrenci Evi";
    const themeLabel = nvnyWidget.classList.contains("light-mode") ? "Doğal Krem" : "Orman Yeşili";
    nvnyPreviewHint.textContent = `${spaceName} · ${themeLabel}`;
  }

  function renderNvnyItems() {
    if (!nvnyItemsList) return;
    const space = nvnySpaces[nvnyActiveSpace];
    if (!space) return;

    const doneCount = space.items.filter((i) => i.done).length;
    if (nvnyListCount) {
      nvnyListCount.textContent = `${doneCount} / ${space.items.length} tamamlandı`;
    }

    nvnyItemsList.innerHTML = space.items
      .map(
        (item, idx) => `
          <button type="button" class="nvny-item-btn ${item.done ? "done" : ""}" data-idx="${idx}">
            <span class="nvny-item-left">
              <span class="nvny-check" aria-hidden="true">
                <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
              </span>
              <span class="nvny-item-name">${item.name}</span>
            </span>
            <span class="nvny-item-tag ${item.done ? "done" : "warn"}">
              ${item.done ? "Alındı" : item.status}
            </span>
          </button>
        `
      )
      .join("");

    nvnyItemsList.querySelectorAll(".nvny-item-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.idx);
        const item = space.items[idx];
        if (!item) return;
        item.done = !item.done;
        if (!item.done && item.status === "Alındı") {
          item.status = "Azaldı";
        }
        renderNvnyItems();
      });
    });
  }

  if (nvnyThemeBtn && nvnyWidget) {
    nvnyThemeBtn.addEventListener("click", () => {
      nvnyWidget.classList.toggle("light-mode");
      updateNvnyHint();
    });
  }

  nvnySpaceBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      nvnySpaceBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      nvnyActiveSpace = btn.dataset.space || "ogrenci";
      updateNvnyHint();
      renderNvnyItems();
    });
  });

  renderNvnyItems();
  updateNvnyHint();

  /* ---------------------------------------------------------
     3d. YouTube Music Desktop Interactive Multi-Screen Preview
     --------------------------------------------------------- */
  const ytmWidget = document.getElementById("ytmMiniWidget");
  const ytmPreviewHint = document.getElementById("ytmPreviewHint");
  const ytmScreenTabs = document.querySelectorAll(".ytm-screen-tab");
  const ytmScreenPanels = document.querySelectorAll("[data-screen-panel]");
  const ytmTrackBtns = document.querySelectorAll(".ytm-track-item");
  const ytmPlayToggle = document.getElementById("ytmPlayToggle");
  const ytmNowTitle = document.getElementById("ytmNowTitle");
  const ytmNowSub = document.getElementById("ytmNowSub");
  const ytmNowTime = document.getElementById("ytmNowTime");
  const ytmRpcTitle = document.getElementById("ytmRpcTitle");
  const ytmRpcArtist = document.getElementById("ytmRpcArtist");
  const ytmRpcDur = document.getElementById("ytmRpcDur");

  ytmScreenTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.screen;
      ytmScreenTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");

      ytmScreenPanels.forEach((panel) => {
        panel.classList.toggle("active", panel.dataset.screenPanel === target);
      });

      if (ytmPreviewHint && tab.dataset.hint) {
        ytmPreviewHint.textContent = tab.dataset.hint;
      }
    });
  });

  ytmTrackBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      ytmTrackBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const title = btn.dataset.title || "Starboy";
      const artist = btn.dataset.artist || "The Weeknd";
      const dur = btn.dataset.dur || "3:50";

      if (ytmNowTitle) ytmNowTitle.textContent = title;
      if (ytmNowSub) ytmNowSub.textContent = artist;
      if (ytmNowTime) ytmNowTime.textContent = `1:42 / ${dur}`;
      if (ytmRpcTitle) ytmRpcTitle.textContent = title;
      if (ytmRpcArtist) ytmRpcArtist.textContent = artist;
      if (ytmRpcDur) ytmRpcDur.textContent = dur.padStart(5, "0");

      if (ytmWidget) ytmWidget.classList.remove("paused");
    });
  });

  if (ytmPlayToggle && ytmWidget) {
    ytmPlayToggle.addEventListener("click", () => {
      ytmWidget.classList.toggle("paused");
    });
  }

  /* ---------------------------------------------------------
     4. Copy Email with Toast Notification
     --------------------------------------------------------- */
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2600);
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.email || "yagizkaansaklu@gmail.com";
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const temp = document.createElement("textarea");
          temp.value = email;
          temp.style.position = "fixed";
          temp.style.opacity = "0";
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          document.body.removeChild(temp);
        }
        showToast("E-posta adresi kopyalandı: " + email);
      } catch (e) {
        showToast("E-posta: " + email);
      }
    });
  }

  /* ---------------------------------------------------------
     5. Scroll Progress Bar & Active Section Highlighting
     --------------------------------------------------------- */
  const scrollProgress = document.getElementById("scrollProgress");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (scrollProgress && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      scrollProgress.style.width = pct + "%";
    }

    let currentId = "";
    for (const sec of sections) {
      if (sec.offsetTop - 140 <= scrollTop) {
        currentId = "#" + sec.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === currentId);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------
     6. Scroll Reveal Animations
     --------------------------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* ---------------------------------------------------------
     7. Subtle Cursor Spotlight on Cards (desktop)
     --------------------------------------------------------- */
  const spotlightCards = document.querySelectorAll(".spotlight-card");
  spotlightCards.forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - rect.left + "px");
      card.style.setProperty("--my", e.clientY - rect.top + "px");
    });
  });

  /* ---------------------------------------------------------
     8. Footer Current Year
     --------------------------------------------------------- */
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
