(function () {
  "use strict";

  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     Helper: Accessible Horizontal Tablist Arrow Navigation
     --------------------------------------------------------- */
  function bindTablistKeyboard(tablistEl) {
    if (!tablistEl) return;
    const tabs = Array.from(tablistEl.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;

    tablistEl.addEventListener("keydown", (e) => {
      const idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;

      let nextIdx = -1;
      if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
      else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = tabs.length - 1;

      if (nextIdx !== -1) {
        e.preventDefault();
        tabs[nextIdx].focus();
        tabs[nextIdx].click();
      }
    });
  }

  /* ---------------------------------------------------------
     1. Site-wide Dark / Light Theme Toggle
     --------------------------------------------------------- */
  const themeToggle = document.getElementById("themeToggle");

  function toggleSiteTheme() {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("yk-theme", next);
    } catch (e) {}
    return next;
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleSiteTheme);
  }

  /* ---------------------------------------------------------
     2. Mobile Navigation Drawer
     --------------------------------------------------------- */
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");

  function closeMobileDrawer() {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileDrawer.hidden = true;
    mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      const willOpen = mobileDrawer.hidden;
      mobileDrawer.hidden = !willOpen;
      mobileMenuBtn.setAttribute("aria-expanded", String(willOpen));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileDrawer);
    });
  }

  /* ---------------------------------------------------------
     3. Toast Notification & Email Copy Helper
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

  async function copyOwnerEmail() {
    const email = copyEmailBtn?.dataset.email || "yagizkaansaklu@gmail.com";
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
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", copyOwnerEmail);
  }

  /* ---------------------------------------------------------
     4. Accessible Command Palette (Ctrl+K / Cmd+K)
     --------------------------------------------------------- */
  const cmdTrigger = document.getElementById("cmdTrigger");
  const cmdBackdrop = document.getElementById("cmdBackdrop");
  const cmdInput = document.getElementById("cmdInput");
  const cmdCloseBtn = document.getElementById("cmdCloseBtn");
  const cmdList = document.getElementById("cmdList");
  const cmdItems = cmdList ? Array.from(cmdList.querySelectorAll(".cmd-item")) : [];
  let lastFocusedBeforeCmd = null;
  let cmdActiveIndex = 0;

  function getVisibleCmdItems() {
    return cmdItems.filter((item) => !item.hidden);
  }

  function highlightCmdItem(index) {
    const visible = getVisibleCmdItems();
    cmdItems.forEach((item) => item.classList.remove("focused"));
    if (!visible.length) return;
    cmdActiveIndex = (index + visible.length) % visible.length;
    visible[cmdActiveIndex].classList.add("focused");
    visible[cmdActiveIndex].scrollIntoView({ block: "nearest" });
  }

  function openCmdPalette() {
    if (!cmdBackdrop) return;
    lastFocusedBeforeCmd = document.activeElement;
    cmdBackdrop.hidden = false;
    if (cmdInput) {
      cmdInput.value = "";
      filterCmdItems("");
      cmdInput.focus();
    }
    highlightCmdItem(0);
  }

  function closeCmdPalette() {
    if (!cmdBackdrop || cmdBackdrop.hidden) return;
    cmdBackdrop.hidden = true;
    if (lastFocusedBeforeCmd && typeof lastFocusedBeforeCmd.focus === "function") {
      lastFocusedBeforeCmd.focus();
    }
  }

  function filterCmdItems(query) {
    const q = query.trim().toLowerCase();
    cmdItems.forEach((item) => {
      const text = item.textContent.toLowerCase();
      item.hidden = q.length > 0 && !text.includes(q);
    });
    highlightCmdItem(0);
  }

  function runCmdItem(item) {
    if (!item) return;
    const action = item.dataset.action;
    closeCmdPalette();

    if (action === "jump" && item.dataset.target) {
      // Ensure filter shows all projects if jumping to one
      const allBtn = document.querySelector('.filter-pill[data-filter="all"]');
      if (allBtn && !allBtn.classList.contains("active")) {
        allBtn.click();
      }
      const targetEl = document.querySelector(item.dataset.target);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      }
    } else if (action === "theme") {
      const mode = toggleSiteTheme();
      showToast(mode === "light" ? "Açık tema etkinleştirildi" : "Koyu tema etkinleştirildi");
    } else if (action === "copy-email") {
      copyOwnerEmail();
    } else if (action === "external" && item.dataset.url) {
      window.open(item.dataset.url, "_blank", "noopener,noreferrer");
    }
  }

  if (cmdTrigger) {
    cmdTrigger.addEventListener("click", openCmdPalette);
  }
  if (cmdCloseBtn) {
    cmdCloseBtn.addEventListener("click", closeCmdPalette);
  }
  if (cmdBackdrop) {
    cmdBackdrop.addEventListener("click", (e) => {
      if (e.target === cmdBackdrop) closeCmdPalette();
    });
  }
  if (cmdInput) {
    cmdInput.addEventListener("input", () => filterCmdItems(cmdInput.value));
  }
  cmdItems.forEach((item) => {
    item.addEventListener("click", () => runCmdItem(item));
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdBackdrop?.hidden) openCmdPalette();
      else closeCmdPalette();
      return;
    }

    if (cmdBackdrop && !cmdBackdrop.hidden) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeCmdPalette();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        highlightCmdItem(cmdActiveIndex + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        highlightCmdItem(cmdActiveIndex - 1);
      } else if (e.key === "Enter") {
        const visible = getVisibleCmdItems();
        if (visible[cmdActiveIndex]) {
          e.preventDefault();
          runCmdItem(visible[cmdActiveIndex]);
        }
      }
    }
  });

  /* ---------------------------------------------------------
     5. Project Category Filter Bar
     --------------------------------------------------------- */
  const filterTablist = document.querySelector(".filter-pills");
  const filterBtns = document.querySelectorAll(".filter-pill");
  const showcaseCards = document.querySelectorAll(".showcase-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.filter || "all";
      filterBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      showcaseCards.forEach((card) => {
        const match = cat === "all" || card.dataset.category === cat;
        card.hidden = !match;
      });
    });
  });
  bindTablistKeyboard(filterTablist);

  /* ---------------------------------------------------------
     6a. FinanceTracker Interactive Mini Preview
     --------------------------------------------------------- */
  const ftWidget = document.getElementById("ftMiniWidget");
  const ftThemeBtn = document.getElementById("ftMiniThemeBtn");
  const ftPinBtn = document.getElementById("ftMiniPinBtn");
  const ftRefreshBtn = document.getElementById("ftMiniRefreshBtn");
  const ftRows = document.getElementById("ftMiniRows");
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
      const isLight = ftWidget.classList.toggle("light-mode");
      ftThemeBtn.setAttribute("aria-pressed", String(isLight));
      updateFtHint();
    });
  }

  if (ftPinBtn) {
    ftPinBtn.addEventListener("click", () => {
      const isPinned = ftPinBtn.classList.toggle("active");
      ftPinBtn.setAttribute("aria-pressed", String(isPinned));
      updateFtHint();
    });
  }

  if (ftRefreshBtn && ftRows) {
    ftRefreshBtn.addEventListener("click", () => {
      ftRefreshBtn.classList.remove("spinning");
      void ftRefreshBtn.offsetWidth;
      ftRefreshBtn.classList.add("spinning");
      ftRows.classList.add("pulsed");
      if (ftHint) ftHint.textContent = "Canlı kurlar güncellendi ✓";
      setTimeout(() => {
        ftRows.classList.remove("pulsed");
        updateFtHint();
      }, 1100);
    });
  }

  /* ---------------------------------------------------------
     6b. Lenos Launcher Interactive Mini Preview
     --------------------------------------------------------- */
  const lenosTablist = document.querySelector(".lenos-loaders");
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
  bindTablistKeyboard(lenosTablist);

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
     6c. YouTube Music Desktop Interactive Multi-Screen Preview
     --------------------------------------------------------- */
  const ytmTablist = document.querySelector(".ytm-screen-tabs");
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
  bindTablistKeyboard(ytmTablist);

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
     7. Scroll Progress Bar & Active Dock Link Highlighting
     --------------------------------------------------------- */
  const scrollBar = document.getElementById("scrollBar");
  const dockLinks = Array.from(document.querySelectorAll(".dock-link"));
  const sections = dockLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;

    if (scrollBar && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      scrollBar.style.width = pct + "%";
    }

    let currentId = "";
    for (const sec of sections) {
      if (sec.offsetTop - 160 <= scrollTop) {
        currentId = "#" + sec.id;
      }
    }
    dockLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === currentId);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------
     8. Staggered Scroll Reveal (Respects Reduced Motion)
     --------------------------------------------------------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              entry.target.classList.add("visible");
            }, Math.min(i * 55, 220));
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -28px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* ---------------------------------------------------------
     9. Subtle Cursor Spotlight on Bento & Showcase Cards
     --------------------------------------------------------- */
  if (!prefersReducedMotion) {
    document.querySelectorAll(".spotlight-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - rect.left + "px");
        card.style.setProperty("--my", e.clientY - rect.top + "px");
      });
    });
  }

  /* ---------------------------------------------------------
     10. Back-to-Top Smooth Scroll & Footer Current Year
     --------------------------------------------------------- */
  document.querySelectorAll('a[href="#top"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
      if (history.replaceState) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    });
  });

  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
