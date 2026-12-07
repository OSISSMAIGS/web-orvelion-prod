const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function initNav() {
  const header = $("#site-header");
  const toggle = $("#nav-toggle");
  const drawer = $("#nav-drawer");
  const navLinks = $("#nav-links");
  const pill = $("#nav-pill-indicator");
  if (!header) return;

  // Listener scroll hanya didaftarkan sekali (aman terhadap re-init oleh PJAX)
  const syncScrollUI = () => {
    const h = $("#site-header");
    if (h) h.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  syncScrollUI();

  const movePill = (target, animate = true) => {
    const p = $("#nav-pill-indicator");
    const nav = $("#nav-links");
    if (!p || !nav || !target) return;
    if (!animate) p.style.transition = "none";
    p.style.width = `${target.offsetWidth}px`;
    p.style.transform = `translate3d(${target.offsetLeft}px, 0, 0)`;
    p.classList.add("is-ready");
    if (!animate) {
      p.offsetWidth;
      p.style.transition = "";
    }
  };

  if (navLinks && pill) {
    const activeLink = $(".orv-nav-active", navLinks);
    if (activeLink) movePill(activeLink, false);

    if (navLinks.dataset.pillBound !== "1") {
      navLinks.dataset.pillBound = "1";
      $$("a", navLinks).forEach((link) => {
        link.addEventListener("mouseenter", () => movePill(link, true));
        link.addEventListener("focus", () => movePill(link, true));
      });
      navLinks.addEventListener("mouseleave", () => {
        const cur = $(".orv-nav-active", navLinks);
        if (cur) movePill(cur, true);
      });
    }
  }

  if (!window.__orvNavScrollBound) {
    window.__orvNavScrollBound = true;
    window.addEventListener("scroll", syncScrollUI, { passive: true });
    window.addEventListener("resize", () => {
      const nav = $("#nav-links");
      const cur = nav ? $(".orv-nav-active", nav) : null;
      if (cur) movePill(cur, false);
    }, { passive: true });
  }

  const setDrawerOpen = (open) => {
    if (!drawer || !toggle) return;
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    toggle.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  toggle?.addEventListener("click", () => {
    setDrawerOpen(!drawer?.classList.contains("is-open"));
  });

  $$("[data-close-nav]").forEach((el) => {
    el.addEventListener("click", () => setDrawerOpen(false));
  });
}

function initTabs() {
  $$("[data-tab-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.getAttribute("data-tab-target");
      $$("[data-tab-target]").forEach((b) => b.classList.toggle("is-active", b === btn));
      $$("[data-tab-panel]").forEach((panel) => {
        panel.classList.toggle("hidden", panel.getAttribute("data-tab-panel") !== name);
      });
    });
  });
}

function initScrollTop() {
  $("#scroll-top")?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

let countdownTimer = null;

function initCountdown() {
  const root = $("#countdown");
  if (!root) return;
  const target = new Date("2026-11-20T08:00:00+07:00").getTime();
  const tick = () => {
    if (!root.isConnected) {
      // Halaman sudah diganti (PJAX): hentikan interval lama
      if (countdownTimer) clearInterval(countdownTimer);
      countdownTimer = null;
      return;
    }
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    root.querySelector("[data-days]").textContent = String(days);
    root.querySelector("[data-hours]").textContent = String(hours).padStart(2, "0");
    root.querySelector("[data-minutes]").textContent = String(minutes).padStart(2, "0");
    root.querySelector("[data-seconds]").textContent = String(seconds).padStart(2, "0");
  };
  tick();
  if (countdownTimer) clearInterval(countdownTimer);
  countdownTimer = setInterval(tick, 1000);
}

function initEvents() {
  const grid = $("#event-grid");
  if (!grid) return;

  const cards = $$("[data-event-card]", grid);
  const empty = $("#event-empty");
  const search = $("#event-search");
  const modal = $("#event-modal");
  const events = JSON.parse($("#events-data").textContent);

  const applyFilter = () => {
    const cat = $("[data-category].is-active")?.getAttribute("data-category") || "Semua";
    const q = (search?.value || "").toLowerCase().trim();
    let shown = 0;
    cards.forEach((card) => {
      const matchCat = cat === "Semua" || card.dataset.category === cat;
      const hay = `${card.dataset.title} ${card.dataset.desc} ${card.dataset.location}`.toLowerCase();
      const matchQ = !q || hay.includes(q);
      const ok = matchCat && matchQ;
      card.classList.toggle("hidden", !ok);
      if (ok) shown += 1;
    });
    empty?.classList.toggle("hidden", shown !== 0);
  };

  $$("[data-category]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("[data-category]").forEach((b) => b.classList.toggle("is-active", b === btn));
      applyFilter();
    });
  });
  search?.addEventListener("input", applyFilter);

  const fillModal = (event) => {
    $("#modal-kicker").textContent = `${event.category} • ${event.status}`;
    $("#modal-title").textContent = event.title;
    $("#modal-date").textContent = event.date;
    $("#modal-time").textContent = event.time;
    $("#modal-location").textContent = event.location;
    $("#modal-desc").textContent = event.description;
    $("#modal-highlight").textContent = event.highlight;
    $("#modal-success").classList.add("hidden");
    $("#modal-actions").classList.remove("hidden");
    modal.classList.remove("hidden");
    modal.dataset.eventId = event.id;
  };

  $$("[data-open-event]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const event = events.find((item) => item.id === btn.getAttribute("data-open-event"));
      if (event) fillModal(event);
    });
  });

  $$("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => modal.classList.add("hidden"));
  });

  $("#modal-register")?.addEventListener("click", () => {
    $("#modal-success").classList.remove("hidden");
    $("#modal-actions").classList.add("hidden");
  });
}

function initCabinets() {
  const spotlight = $("#cabinet-spotlight");
  if (!spotlight) return;
  const cabinets = JSON.parse($("#cabinets-data").textContent);

  const render = (cab) => {
    spotlight.classList.remove("orv-cab-ardraxis", "orv-cab-valiance", "orv-cab-asteration", "orv-cab-credence", "orv-spotlight-swap");
    spotlight.classList.add(`orv-cab-${cab.id}`);
    void spotlight.offsetWidth;
    spotlight.classList.add("orv-spotlight-swap");
    $("#cab-image").src = `/static/images/${cab.image}`;
    $("#cab-image").alt = cab.name;
    $("#cab-period").textContent = cab.period;
    const subnameEl = $("#cab-subname");
    if (subnameEl) subnameEl.textContent = cab.name;
    $("#cab-name").textContent = cab.name;
    $("#cab-tagline").textContent = cab.tagline;
    $("#cab-philosophy").textContent = cab.philosophy;
    const legacyEl = $("#cab-legacy");
    if (legacyEl) legacyEl.textContent = cab.keyLegacy;
    const websiteWrap = $("#cab-website-wrap");
    const websiteLink = $("#cab-website");
    if (websiteWrap && websiteLink) {
      if (cab.website) {
        websiteLink.href = cab.website;
        websiteWrap.classList.remove("hidden");
      } else {
        websiteWrap.classList.add("hidden");
      }
    }
    const list = $("#cab-achievements");
    if (list && cab.achievements) {
      list.innerHTML = cab.achievements
      .map(
        (item) =>
          `<div class="relative"><div class="absolute -left-4 top-1.5 w-2.5 h-2.5 rounded-full bg-terracotta border-2 border-paper"></div><div class="p-3 rounded-md bg-paper border border-linen text-xs text-umber">${item}</div></div>`
      )
      .join("");
    }
    $$("[data-cabinet]").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.getAttribute("data-cabinet") === cab.id);
    });
  };

  $$("[data-cabinet]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cab = cabinets.find((item) => item.id === btn.getAttribute("data-cabinet"));
      if (cab) render(cab);
    });
  });

  const requestedId = new URLSearchParams(window.location.search).get("cabinet");
  if (requestedId) {
    const initialCab = cabinets.find((item) => item.id === requestedId.toLowerCase());
    if (initialCab) {
      render(initialCab);
      if (window.innerWidth < 768) {
        const track = $("[data-swipe-track]");
        const targetCard = track ? $(`.orv-swipe-card:not(.orv-swipe-clone)[data-cabinet="${initialCab.id}"]`, track) : null;
        const firstSlide = track ? $(".orv-swipe-card", track) : null;
        if (track && targetCard && firstSlide) {
          track.classList.add("orv-no-snap");
          track.scrollLeft = Math.max(0, targetCard.offsetLeft - firstSlide.offsetLeft);
          requestAnimationFrame(() => track.classList.remove("orv-no-snap"));
        }
      }
    }
  }
}

function initWaitingRoom() {
  const root = $("#waiting-room");
  if (!root) return;
  const returnUrl = root.dataset.returnUrl || "/";
  const countEl = $("#queue-count");
  const bar = $("#queue-bar");
  const countdown = $("#queue-countdown");
  const status = $("#queue-status");
  let left = 3;

  const check = async () => {
    status.textContent = "Memeriksa slot...";
    try {
      const res = await fetch("/api/queue-status", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        countEl.textContent = `${data.activeCount} / ${data.maxAllowed} Slot`;
        bar.style.width = `${Math.min(100, (data.activeCount / data.maxAllowed) * 100)}%`;
        if (data.allowed) {
          window.location.href = returnUrl;
          return;
        }
      }
    } catch (_err) {
      /* keep waiting */
    }
    status.textContent = "Siaga";
  };

  setInterval(() => {
    left -= 1;
    if (left <= 0) {
      left = 3;
      check();
    }
    countdown.textContent = `${left}s`;
  }, 1000);

  $("#try-access")?.addEventListener("click", () => {
    window.location.href = returnUrl;
  });
}

function initNordelia() {
  const cabangDataEl = document.getElementById("nordelia-data-cabang");
  const formatDataEl = document.getElementById("nordelia-data-formats");
  const ketentuanDataEl = document.getElementById("nordelia-data-ketentuan");
  let ketentuanData = {};
  try {
    ketentuanData = JSON.parse(ketentuanDataEl ? ketentuanDataEl.textContent : "{}");
  } catch(e) {
    console.error("Gagal parse ketentuan data:", e);
  }

  if (!cabangDataEl || !formatDataEl) {
    return;
  }

  let cabangList, formatList;
  try {
    cabangList = JSON.parse(cabangDataEl.textContent);
    formatList = JSON.parse(formatDataEl.textContent);
  } catch (e) {
    console.error("Gagal parse JSON:", e);
    return;
  }

  const cabangCards = Array.from(document.querySelectorAll("[data-cabang-card]"));
  const emptyNotice = document.getElementById("cabang-empty");
  const searchInput = document.getElementById("cabang-search");
  const currentCategoryName = document.getElementById("current-category-name");

  // Filter logic
  let activeCategory = "semua";
  function applyFilter() {
    const q = (searchInput?.value || "").toLowerCase().trim();
    let visibleCount = 0;

    cabangCards.forEach(function (card) {
      const matchCat = activeCategory === "semua" || card.dataset.category === activeCategory;
      const haystack = (card.dataset.name + " " + card.dataset.pic + " " + card.dataset.tempat + " " + card.dataset.category).toLowerCase();
      const matchQ = !q || haystack.includes(q);
      const isVisible = matchCat && matchQ;

      card.classList.toggle("hidden", !isVisible);
      if (isVisible) visibleCount++;
    });

    if (emptyNotice) {
      emptyNotice.classList.toggle("hidden", visibleCount > 0);
    }
  }

  // Modal OSN Jurusan Elements & Handler
  const modalOsn = document.getElementById("modal-osn-jurusan");
  const closeOsnBtn = document.getElementById("btn-close-osn-modal");
  const cancelOsnBtn = document.getElementById("btn-cancel-osn-modal");

  function closeOsnModal() {
    modalOsn?.classList.add("hidden");
    document.body.classList.remove("overflow-hidden");
  }

  closeOsnBtn?.addEventListener("click", closeOsnModal);
  cancelOsnBtn?.addEventListener("click", closeOsnModal);
  modalOsn?.addEventListener("click", (e) => {
    if (e.target === modalOsn) closeOsnModal();
  });
  // Pastikan klik tautan jurusan di dalam modal OSN menutup modal & membersihkan scroll lock
  modalOsn?.querySelectorAll("a[href]").forEach((link) => {
    link.addEventListener("click", () => {
      closeOsnModal();
    });
  });

  // Category Buttons click handler
  document.querySelectorAll("[data-category-select]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const catId = btn.getAttribute("data-category-select");
      const hasSub = btn.getAttribute("data-has-sub") === "true";

      // Khusus OSN: Arahkan terlebih dahulu ke pemilihan jurusan IPA/IPS
      if (catId === "osn" || catId === "olimpiade-9-cabang") {
        if (modalOsn) {
          modalOsn.classList.remove("hidden");
          document.body.classList.add("overflow-hidden");
          return;
        }
      }

      if (hasSub) {
        window.location.href = "/nordelia/" + catId;
      } else {
        // Cabang tanpa sub-events (Literasi Numerasi, Science, Bahasa Indonesia, AI) langsung mengarah ke formulir pendaftaran
        openRegisterModal(catId);
      }
    });
  });

  // Filter pills handler
  document.querySelectorAll(".cat-pill").forEach(function (pill) {
    pill.addEventListener("click", function () {
      const cat = pill.getAttribute("data-filter-cat");
      activeCategory = cat;

      document.querySelectorAll(".cat-pill").forEach(function (p) {
        p.className = "cat-pill px-4 py-2 rounded-md text-xs font-semibold whitespace-nowrap bg-paper text-umber hover:text-ink border border-linen";
      });
      pill.className = "cat-pill is-active px-4 py-2 rounded-md text-xs font-bold whitespace-nowrap bg-ink text-white border border-ink";

      if (currentCategoryName) {
        currentCategoryName.textContent = cat === "semua" ? "Semua Kategori" : cat.toUpperCase();
      }

      applyFilter();
    });
  });

  searchInput?.addEventListener("input", applyFilter);

  // MODAL REGISTER & DYNAMIC FIELDS
  const modalReg = document.getElementById("modal-register");
  const closeRegBtn = document.getElementById("btn-close-register-modal");
  const formCabangTitle = document.getElementById("form-cabang-title");
  const formBadgeCategory = document.getElementById("form-badge-category");
  const formRuleBox = document.getElementById("form-rule-box");
  const inputCabangId = document.getElementById("input-cabang-id");
  const inputCategoryId = document.getElementById("input-category-id");
  const dynamicFormFields = document.getElementById("dynamic-form-fields");
  const formAlert = document.getElementById("form-alert");
  const regForm = document.getElementById("nordelia-reg-form");


  function openRegisterModal(cabangId) {
    let c = cabangList.find(item => item.id === cabangId);
    if (!c) {
      c = cabangList.find(item => 
        ((cabangId === "ai" || cabangId === "olimpiade-ai") && (item.id.includes("ai") || item.name.toLowerCase().includes("artifisial"))) ||
        ((cabangId === "cosplay" || cabangId === "cosplay-jepang") && (item.id.includes("cosplay") || item.name.toLowerCase().includes("cosplay"))) ||
        item.name.toLowerCase().includes(cabangId.toLowerCase())
      );
    }
    openClosedModal(cabangId, c ? c.name : null, c ? c.juknis_url : null, c ? c.group_link : null);
    return;

    inputCabangId.value = c.id;
    if (inputCategoryId) inputCategoryId.value = c.category || "akademik";
    formCabangTitle.textContent = c.name;
    formBadgeCategory.textContent = (c.category ? c.category.toUpperCase() : "LOMBA");
    
    const isOlimp = !c.id.includes("bahasa") && !(c.category && c.category === "bahasa") && !c.id.includes("desain") && !c.id.includes("poster") && !!(c.is_olimpiade_or_ai || c.id === "olimpiade-ai" || (c.id.includes("olimpiade") && !c.id.includes("bahasa")) || (c.name && c.name.toLowerCase().includes("artifisial")));
    const isLit = !!(c.is_literasi || (c.name && c.name.toLowerCase().startsWith("literasi")) || (c.id && c.id.startsWith("literasi")));
    const regCount = (typeof c.registered_count === "number") ? c.registered_count : 0;
    
    let quotaDisplay = "";
    if (isOlimp) {
      const rem = (typeof c.remaining_quota === "number") ? c.remaining_quota : Math.max(0, 20 - regCount);
      const isFull = rem <= 0 || !!c.is_full;
      quotaDisplay = `<span class="${isFull ? 'text-rose-700' : 'text-ochre'} font-bold">${isFull ? 'Kuota Penuh (20/20)' : 'Sisa ' + rem + ' dari 20 Kuota'}</span>`;
    } else {
      quotaDisplay = `<span class="text-emerald-700 font-bold">Kuota Terbuka</span>`;
    }

    let minMaxDisplay = "";
    if (isOlimp) {
      minMaxDisplay = `<span class="text-ochre font-bold">Maks. 20 Peserta</span>`;
    }

    const isTeam = !!(c.is_team || c.isTeam);
    const unitText = isTeam ? "Tim" : "Orang";
    const labelText = isTeam ? "Tim Terdaftar:" : "Terdaftar:";

    formRuleBox.innerHTML = `
      <div class="flex items-center justify-between mb-1">
        <span class="text-umber">Lokasi: ${c.tempat || '-'}</span>
        ${minMaxDisplay}
      </div>
      <div class="flex items-center justify-between py-1 my-1 border-t border-b border-linen text-[11px]">
        <span class="text-umber">${labelText} <strong class="text-ink" id="modal-live-reg-count">${regCount} ${unitText}</strong></span>
        <span id="modal-live-quota-wrapper">${quotaDisplay}</span>
      </div>
    `;

    const hasKetentuan = !!(ketentuanData && (ketentuanData[c.id] || (c.id === 'ai' && ketentuanData['olimpiade-ai']) || (c.id.includes('ai') && ketentuanData['olimpiade-ai'])));
    const juknisUrl = c.juknis_url || ((c.id === 'ai' || c.id === 'olimpiade-ai') ? 'https://drive.google.com/drive/folders/1qUgZi8byF7RsHTKbhyDlOXQHAXha8FaM' : '');
    if (juknisUrl) {
      formRuleBox.innerHTML += `
        <div class="mt-2.5 pt-2 border-t border-linen">
          <a href="${juknisUrl}" target="_blank" rel="noopener noreferrer" class="w-full py-2.5 px-3 rounded-md text-xs font-bold text-ink bg-paper hover:bg-sand border border-linen transition-colors flex items-center justify-center gap-2">
            <span>Lihat Ketentuan & Juknis Lengkap</span>
          </a>
        </div>
      `;
    } else if (hasKetentuan) {
      formRuleBox.innerHTML += `
        <div class="mt-2.5 pt-2 border-t border-linen">
          <button type="button" id="btn-open-juknis-from-reg" class="w-full py-2.5 px-3 rounded-md text-xs font-bold text-ink bg-paper hover:bg-sand border border-linen transition-colors flex items-center justify-center gap-2">
            <span>Lihat Ketentuan & Juknis Lengkap</span>
          </button>
        </div>
      `;
      setTimeout(() => {
        const btnJuknis = document.getElementById("btn-open-juknis-from-reg");
        if (btnJuknis) {
          btnJuknis.onclick = () => {
            closeRegisterModal();
            openKetentuanModal(c.id, c.name);
          };
        }
      }, 10);
    }

    // Ambil live count & kuota langsung dari Google Sheet via API
    fetch(`/api/nordelia/cabang-quota?cabang_id=${encodeURIComponent(c.id)}`)
      .then((res) => res.json())
      .then((live) => {
        if (!live || typeof live.count !== "number") return;
        const regEl = document.getElementById("modal-live-reg-count");
        const liveIsTeam = (typeof live.is_team !== "undefined") ? !!live.is_team : isTeam;
        const liveUnit = liveIsTeam ? "Tim" : "Orang";
        if (regEl) regEl.textContent = `${live.count} ${liveUnit}`;
        const qWrap = document.getElementById("modal-live-quota-wrapper");
        if (qWrap) {
          if (live.is_limited) {
            const isFull = live.is_full;
            const rem = live.remaining_quota != null ? live.remaining_quota : Math.max(0, 20 - live.count);
            qWrap.innerHTML = `<span class="${isFull ? 'text-rose-700' : 'text-ochre'} font-bold">${isFull ? 'Kuota Penuh (20/20)' : 'Sisa ' + rem + ' dari 20 Kuota'}</span>`;
          } else {
            qWrap.innerHTML = `<span class="text-ink font-bold">Kuota Terbuka</span>`;
          }
        }
        if (live.is_full) {
          const btnSubmit = document.getElementById("btn-submit-registration");
          if (btnSubmit) {
            btnSubmit.disabled = true;
            btnSubmit.classList.add("opacity-50", "cursor-not-allowed");
            btnSubmit.innerHTML = `<span><strong>Kuota Penuh (20/20)</strong></span>`;
          }
        }
      })
      .catch((err) => console.warn("Live sheet quota check:", err));

    // Dynamic field generation based on format_type
    const fmtKey = c.format_type || "olimpiade_akademik";
    const fmt = formatList[fmtKey] || formatList["olimpiade_akademik"];

    let html = "";
    fmt.fields.forEach(field => {
      if (field.type === "select") {
        const opts = (field.options || []).map(o => `<option value="${o}" class="bg-white text-ink">${o}</option>`).join("");
        html += `
          <div>
            <label class="block text-xs font-bold text-ink mb-1">${field.label} ${field.required ? '<span class="text-rose-700">*</span>' : ''}</label>
            <select name="${field.name}" ${field.required ? 'required' : ''}
                    class="w-full px-3.5 py-2.5 rounded-md bg-paper border border-linen text-xs text-ink focus:outline-none focus:border-ink">
              <option value="" disabled selected class="text-muted">${field.placeholder || '-- Pilih --'}</option>
              ${opts}
            </select>
          </div>
        `;
      } else if (field.type === "textarea") {
        html += `
          <div>
            <label class="block text-xs font-bold text-ink mb-1">${field.label} ${field.required ? '<span class="text-rose-700">*</span>' : ''}</label>
            <textarea name="${field.name}" ${field.required ? 'required' : ''} placeholder="${field.placeholder}" rows="3"
                      class="w-full px-3.5 py-2.5 rounded-md bg-paper border border-linen text-xs text-ink placeholder-muted focus:outline-none focus:border-ink"></textarea>
          </div>
        `;
      } else {
        html += `
          <div>
            <label class="block text-xs font-bold text-ink mb-1">${field.label} ${field.required ? '<span class="text-rose-700">*</span>' : ''}</label>
            <input type="${field.type}" name="${field.name}" ${field.required ? 'required' : ''} placeholder="${field.placeholder}"
                   class="w-full px-3.5 py-2.5 rounded-md bg-paper border border-linen text-xs text-ink placeholder-muted focus:outline-none focus:border-ink" />
          </div>
        `;
      }
    });

    dynamicFormFields.innerHTML = html;
    formAlert.classList.add("hidden");
    modalReg.classList.remove("hidden");
    document.body.classList.add("overflow-hidden");
  }

  function closeRegisterModal() {
    modalReg.classList.add("hidden");
    document.body.classList.remove("overflow-hidden");
  }

  // =========================================================================
  // OSN PEMINATAN JURUSAN LOGIC (IPA vs IPS)
  // =========================================================================
  const OSN_IPA_ONLY_IDS = [
    "olimpiade-fisika",
    "olimpiade-kimia",
    "olimpiade-biologi",
    "olimpiade-astronomi",
    "olimpiade-informatika"
  ];
  const OSN_IPS_ALLOWED_IDS = [
    "olimpiade-matematika",
    "olimpiade-kebumian",
    "olimpiade-geografi",
    "olimpiade-ekonomi"
  ];
  const OSN_ALL_IDS = [...OSN_IPA_ONLY_IDS, ...OSN_IPS_ALLOWED_IDS];

  let currentJurusan = null; // 'ipa', 'ips', or null
  try {
    currentJurusan = sessionStorage.getItem("nordelia_jurusan") || null;
  } catch (e) {}

  const urlParams = new URLSearchParams(window.location.search);
  const paramJurusan = urlParams.get("jurusan");
  if (paramJurusan && (paramJurusan === "ipa" || paramJurusan === "ips")) {
    currentJurusan = paramJurusan;
    try { sessionStorage.setItem("nordelia_jurusan", currentJurusan); } catch (e) {}
  }

  const badgeJurusan = document.getElementById("active-jurusan-badge");
  const jurusanFilterBtns = document.querySelectorAll("[data-jurusan-filter]");

  function updateJurusanUI() {
    if (badgeJurusan) {
      if (currentJurusan === "ipa") {
        badgeJurusan.textContent = "Kelas IPA";
        badgeJurusan.className = "px-2.5 py-0.5 rounded font-mono text-[10px] font-bold uppercase tracking-wider bg-sky-50 text-sky-800 border border-sky-200";
      } else if (currentJurusan === "ips") {
        badgeJurusan.textContent = "Kelas IPS";
        badgeJurusan.className = "px-2.5 py-0.5 rounded font-mono text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-900 border border-amber-200";
      } else {
        badgeJurusan.textContent = "Semua Kelas";
        badgeJurusan.className = "px-2.5 py-0.5 rounded font-mono text-[10px] font-bold uppercase tracking-wider bg-paper text-umber border border-linen";
      }
    }

    jurusanFilterBtns.forEach(btn => {
      const val = btn.getAttribute("data-jurusan-filter");
      if ((val === "all" && !currentJurusan) || val === currentJurusan) {
        btn.className = "px-3.5 py-1.5 rounded-md text-xs font-bold border transition-colors bg-ink border-ink text-white";
      } else {
        btn.className = "px-3.5 py-1.5 rounded-md text-xs font-semibold border transition-colors bg-paper border-linen text-umber hover:text-ink";
      }
    });

    // Dim IPA-only cards if user selected IPS
    document.querySelectorAll("[data-cabang-card]").forEach(card => {
      const isOsn = card.getAttribute("data-is-osn") === "true";
      const osnType = card.getAttribute("data-osn-type");
      if (currentJurusan === "ips" && isOsn && osnType === "ipa-only") {
        card.classList.add("opacity-60", "border-amber-300");
      } else {
        card.classList.remove("opacity-60", "border-amber-300");
      }
    });
  }

  updateJurusanUI();

  jurusanFilterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-jurusan-filter");
      if (val === "all") {
        currentJurusan = null;
        try { sessionStorage.removeItem("nordelia_jurusan"); } catch (e) {}
      } else {
        currentJurusan = val;
        try { sessionStorage.setItem("nordelia_jurusan", val); } catch (e) {}
      }
      updateJurusanUI();
    });
  });

  // Modals elements
  const modalIpsBlocked = document.getElementById("modal-ips-blocked");
  const btnCloseIpsBlocked = document.getElementById("btn-close-ips-blocked");
  const btnCloseIpsModalFooter = document.getElementById("btn-close-ips-modal-footer");
  const btnSwitchToIpa = document.getElementById("btn-switch-to-ipa");
  const btnShowIpsCabang = document.getElementById("btn-show-ips-cabang");
  const ipsBlockedCabangName = document.getElementById("ips-blocked-cabang-name");
  const ipsBlockedMessage = document.getElementById("ips-blocked-message");

  const modalConfirmJurusan = document.getElementById("modal-confirm-jurusan");
  const btnCloseConfirmJurusan = document.getElementById("btn-close-confirm-jurusan");
  const btnCancelConfirmJurusan = document.getElementById("btn-cancel-confirm-jurusan");
  const btnChooseIpa = document.getElementById("btn-choose-ipa");
  const btnChooseIps = document.getElementById("btn-choose-ips");
  const confirmJurusanCabangName = document.getElementById("confirm-jurusan-cabang-name");

  let pendingCabangId = null;
  let blockedCabangId = null;

  function showIpsBlockedPopup(cabangId, cabangName) {
    blockedCabangId = cabangId;
    if (ipsBlockedCabangName) ipsBlockedCabangName.textContent = cabangName || "ini";
    if (ipsBlockedMessage) {
      ipsBlockedMessage.innerHTML = `Maaf, <strong>${cabangName || 'Olimpiade ini'}</strong> tidak tersedia untuk kelas IPS. Siswa kelas IPS hanya diperbolehkan mendaftar cabang Matematika, Kebumian, Geografi, dan Ekonomi.`;
    }
    modalIpsBlocked?.classList.remove("hidden");
    document.body.classList.add("overflow-hidden");
  }

  function closeIpsBlockedPopup() {
    modalIpsBlocked?.classList.add("hidden");
    document.body.classList.remove("overflow-hidden");
  }

  btnCloseIpsBlocked?.addEventListener("click", closeIpsBlockedPopup);
  btnCloseIpsModalFooter?.addEventListener("click", closeIpsBlockedPopup);
  modalIpsBlocked?.addEventListener("click", (e) => {
    if (e.target === modalIpsBlocked) closeIpsBlockedPopup();
  });

  btnSwitchToIpa?.addEventListener("click", () => {
    currentJurusan = "ipa";
    try { sessionStorage.setItem("nordelia_jurusan", "ipa"); } catch (e) {}
    updateJurusanUI();
    closeIpsBlockedPopup();
    if (blockedCabangId) {
      openRegisterModal(blockedCabangId);
      blockedCabangId = null;
    }
  });

  btnShowIpsCabang?.addEventListener("click", () => {
    closeIpsBlockedPopup();
    currentJurusan = "ips";
    try { sessionStorage.setItem("nordelia_jurusan", "ips"); } catch (e) {}
    updateJurusanUI();

    const grid = document.getElementById("cabang-grid");
    if (grid) {
      grid.scrollIntoView({ behavior: "smooth", block: "start" });
      OSN_IPS_ALLOWED_IDS.forEach(id => {
        const card = document.querySelector(`[data-cabang-id="${id}"]`);
        if (card) {
          card.classList.add("ring-2", "ring-[#38BDF8]", "scale-[1.02]");
          setTimeout(() => {
            card.classList.remove("ring-2", "ring-[#38BDF8]", "scale-[1.02]");
          }, 2500);
        }
      });
    } else {
      window.location.href = "/nordelia/osn?jurusan=ips";
    }
  });

  function showConfirmJurusanModal(cabangId, cabangName) {
    pendingCabangId = cabangId;
    if (confirmJurusanCabangName) confirmJurusanCabangName.textContent = cabangName || "OSN";
    modalConfirmJurusan?.classList.remove("hidden");
    document.body.classList.add("overflow-hidden");
  }

  function closeConfirmJurusanModal() {
    modalConfirmJurusan?.classList.add("hidden");
    document.body.classList.remove("overflow-hidden");
    pendingCabangId = null;
  }

  btnCloseConfirmJurusan?.addEventListener("click", closeConfirmJurusanModal);
  btnCancelConfirmJurusan?.addEventListener("click", closeConfirmJurusanModal);
  modalConfirmJurusan?.addEventListener("click", (e) => {
    if (e.target === modalConfirmJurusan) closeConfirmJurusanModal();
  });

  btnChooseIpa?.addEventListener("click", () => {
    currentJurusan = "ipa";
    try { sessionStorage.setItem("nordelia_jurusan", "ipa"); } catch (e) {}
    updateJurusanUI();
    const targetId = pendingCabangId;
    closeConfirmJurusanModal();
    if (targetId) {
      openRegisterModal(targetId);
    }
  });

  btnChooseIps?.addEventListener("click", () => {
    currentJurusan = "ips";
    try { sessionStorage.setItem("nordelia_jurusan", "ips"); } catch (e) {}
    updateJurusanUI();
    const targetId = pendingCabangId;
    closeConfirmJurusanModal();

    if (targetId && OSN_IPA_ONLY_IDS.includes(targetId)) {
      const cObj = cabangList.find(x => x.id === targetId);
      showIpsBlockedPopup(targetId, cObj ? cObj.name : "Olimpiade");
    } else if (targetId) {
      openRegisterModal(targetId);
    }
  });

  // Listeners for blocked buttons on subpages (e.g. /nordelia/osn)
  document.querySelectorAll("[data-blocked-jurusan-btn]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const subId = btn.getAttribute("data-blocked-jurusan-btn");
      const subName = btn.getAttribute("data-blocked-sub-name") || "Olimpiade";
      showIpsBlockedPopup(subId, subName);
    });
  });

  const registerButtons = document.querySelectorAll("[data-register-cabang]");

  if (registerButtons.length === 0) {
    console.warn("Tidak ada tombol daftar yang ditemukan dengan attribute data-register-cabang");
  }

  registerButtons.forEach((btn, index) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const cabangId = btn.getAttribute("data-register-cabang");
      
      const cObj = cabangList.find(x => x.id === cabangId) || {};
      const cabangName = cObj.name || "Cabang Lomba";

      // Khusus cabang OSN: Validasi Peminatan IPA/IPS
      const isOsnBranch = OSN_ALL_IDS.includes(cabangId);
      if (isOsnBranch) {
        if (currentJurusan === "ips") {
          if (OSN_IPA_ONLY_IDS.includes(cabangId)) {
            showIpsBlockedPopup(cabangId, cabangName);
            return;
          }
        } else if (!currentJurusan) {
          showConfirmJurusanModal(cabangId, cabangName);
          return;
        }
      }

      openRegisterModal(cabangId);
    });
  });

  closeRegBtn?.addEventListener("click", closeRegisterModal);
  modalReg?.addEventListener("click", (e) => {
    if (e.target === modalReg) closeRegisterModal();
  });

  // Handle Form Submission
  regForm?.addEventListener("submit", async function (e) {
    e.preventDefault();
    const btnSubmit = document.getElementById("btn-submit-registration");
    const originalText = btnSubmit.innerHTML;

    btnSubmit.disabled = true;
    btnSubmit.innerHTML = `
      <svg class="w-4 h-4 animate-spin text-black" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" class="opacity-25"></circle><path fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg>
      <span>Memproses Pendaftaran...</span>
    `;

    try {
      const formData = new FormData(regForm);
      const payload = {};
      formData.forEach((val, key) => { payload[key] = val; });

      const res = await fetch("/api/nordelia/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success) {
        closeRegisterModal();
        regForm.reset();
        if (typeof window.showNordeliaRegisteredPopup === "function") {
          window.showNordeliaRegisteredPopup({
            participantName: data.participant_name || payload.nama_lengkap || payload.nama_tim || payload.nama,
            cabangName: data.cabang_name,
            groupLink: data.group_link,
            groupLabel: data.group_label,
          });
        } else {
          window.location.reload();
        }

      } else {
      formAlert.className = "p-3 rounded-md mb-4 text-xs font-bold bg-rose-50 text-rose-800 border border-rose-200";
      formAlert.textContent = data.error || "Gagal memproses pendaftaran. Silakan coba lagi.";
      formAlert.classList.remove("hidden");
    }
    } catch (err) {
      formAlert.className = "p-3 rounded-md mb-4 text-xs font-bold bg-rose-50 text-rose-800 border border-rose-200";
      formAlert.textContent = "Terjadi kesalahan jaringan: " + err.message;
      formAlert.classList.remove("hidden");
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = originalText;
    }
  });

  // =========================================================================
  // MODAL KETENTUAN LOMBA HANDLER
  // =========================================================================
  const modalKetentuan = document.getElementById("modal-ketentuan");
  const closeKetentuanBtn = document.getElementById("btn-close-ketentuan-modal");
  const closeKetentuanFooterBtn = document.getElementById("btn-close-ketentuan-footer");
  const ketentuanTitle = document.getElementById("ketentuan-modal-title");
  const ketentuanCategoryBadge = document.getElementById("ketentuan-category-badge");
  const ketentuanMetaBox = document.getElementById("ketentuan-meta-box");
  const ketentuanSections = document.getElementById("ketentuan-sections-container");
  const ketentuanGformBtn = document.getElementById("ketentuan-modal-gform-btn");

  function openKetentuanModal(cabangId, fallbackName) {
    if (!modalKetentuan) return;
    const k = (ketentuanData && ketentuanData[cabangId]) || (ketentuanData && (cabangId.includes('ai') ? ketentuanData['olimpiade-ai'] : null));
    const cb = (cabangList || []).find(c => c.id === cabangId || (cabangId.includes('ai') && c.id.includes('ai')));
    if (!k) {
      if (cb) {
        if (ketentuanTitle) ketentuanTitle.textContent = "Ketentuan " + (cb.name || fallbackName);
        if (ketentuanCategoryBadge) ketentuanCategoryBadge.textContent = cb.category ? cb.category.toUpperCase() : "LOMBA";
        if (ketentuanMetaBox) {
          ketentuanMetaBox.innerHTML = `
            <div class="text-xs text-umber">
              <strong class="text-ink">Lokasi:</strong> ${cb.tempat || '-'}<br>
              <strong class="text-ink">PIC:</strong> ${cb.pic || '-'}
            </div>
          `;
        }
        if (ketentuanSections) {
          ketentuanSections.innerHTML = "";
        }
        const juknisBtn = document.getElementById("ketentuan-modal-juknis-btn");
        if (juknisBtn) {
          if (cb.juknis_url) {
            juknisBtn.href = cb.juknis_url;
            juknisBtn.classList.remove("hidden");
          } else {
            juknisBtn.classList.add("hidden");
          }
        }
        modalKetentuan.classList.remove("hidden");
        document.body.classList.add("overflow-hidden");
      }
      return;
    }

    if (ketentuanTitle) ketentuanTitle.textContent = k.title || ("Ketentuan " + (cb ? cb.name : fallbackName));
    if (ketentuanCategoryBadge) ketentuanCategoryBadge.textContent = k.category || "LOMBA";

    let metaHtml = `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        ${k.tema ? `<div><span class="text-muted">Tema:</span> <strong class="text-ink">${k.tema}</strong></div>` : ''}
        ${k.biaya ? `<div><span class="text-muted">Biaya:</span> <strong class="text-emerald-800">${k.biaya}</strong></div>` : ''}
        ${k.deadline ? `<div><span class="text-muted">Jadwal:</span> <strong class="text-ink">${k.deadline}</strong></div>` : ''}
        ${k.durasi ? `<div><span class="text-muted">Durasi:</span> <strong class="text-sky-800">${k.durasi}</strong></div>` : ''}
      </div>
      ${k.contact_person ? `
        <div class="mt-3 pt-2 border-t border-linen flex items-center justify-between text-xs">
          <span class="text-umber">Narahubung: <strong class="text-ink">${k.contact_person.name}</strong></span>
          ${k.contact_person.wa_url ? `<a href="${k.contact_person.wa_url}" target="_blank" class="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold hover:bg-emerald-100">Chat &rarr;</a>` : ''}
        </div>
      ` : ''}
    `;
    if (ketentuanMetaBox) ketentuanMetaBox.innerHTML = metaHtml;

    let secHtml = "";
    (k.sections || []).forEach(sec => {
      secHtml += `
        <div class="p-4 sm:p-5 rounded-md bg-paper border border-linen space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-sm font-bold text-ink flex items-center gap-2">
              <span class="w-1.5 h-1.5 rounded-full bg-terracotta"></span>
              ${sec.heading}
            </h4>
            ${sec.badge ? `<span class="text-[10px] px-2 py-0.5 rounded bg-white text-umber font-mono font-semibold border border-linen">${sec.badge}</span>` : ''}
          </div>
          <ul class="space-y-1.5 pl-1 text-xs text-umber">
            ${sec.items.map(item => `
              <li class="flex items-start gap-2">
                <span class="text-terracotta font-bold shrink-0">·</span>
                <span class="leading-relaxed">${item}</span>
              </li>
            `).join('')}
          </ul>
        </div>
      `;
    });
    if (ketentuanSections) ketentuanSections.innerHTML = secHtml;

    const hasGform = !!(k.gform_url || (cb && cb.is_external_gform && cb.gform_url));
    const modalEmailNotice = document.getElementById("ketentuan-modal-email-notice");
    const modalInAppRegBtn = document.getElementById("ketentuan-modal-inapp-reg-btn");

    const juknisBtn = document.getElementById("ketentuan-modal-juknis-btn");
    const juknisUrl = k.juknis_url || (cb && cb.juknis_url) || "";
    if (juknisBtn) {
      if (juknisUrl) {
        juknisBtn.href = juknisUrl;
        juknisBtn.classList.remove("hidden");
      } else {
        juknisBtn.classList.add("hidden");
      }
    }

    const lineBtn = document.getElementById("ketentuan-modal-line-btn");
    const lineUrl = (cb && cb.group_link) || "";
    if (lineBtn) {
      if (lineUrl) {
        lineBtn.href = lineUrl;
        lineBtn.classList.remove("hidden");
      } else {
        lineBtn.classList.add("hidden");
      }
    }

    const closedKetentuanBtn = document.getElementById("ketentuan-modal-closed-btn");
    if (closedKetentuanBtn) {
      closedKetentuanBtn.onclick = () => {
        closeKetentuanModal();
        openClosedModal(cabangId, fallbackName, juknisUrl, lineUrl);
      };
    }

    modalKetentuan.classList.remove("hidden");
    document.body.classList.add("overflow-hidden");
  }

  function closeKetentuanModal() {
    modalKetentuan?.classList.add("hidden");
    document.body.classList.remove("overflow-hidden");
  }

  closeKetentuanBtn?.addEventListener("click", closeKetentuanModal);
  closeKetentuanFooterBtn?.addEventListener("click", closeKetentuanModal);
  modalKetentuan?.addEventListener("click", function(e) {
    if (e.target === modalKetentuan) closeKetentuanModal();
  });


  // Expose to window
  
  // =========================================================================
  // MODAL PENDAFTARAN DITUTUP
  // =========================================================================
  const modalClosed = document.getElementById("modal-pendaftaran-ditutup");
  const closeClosedBtn = document.getElementById("btn-close-closed-modal");
  const closeClosedFooter = document.getElementById("btn-close-closed-footer");
  const closedCabangName = document.getElementById("closed-modal-cabang-name");
  const closedJuknisBtn = document.getElementById("closed-modal-juknis-btn");
  const closedLineBtn = document.getElementById("closed-modal-line-btn");

  function openClosedModal(cabangId, fallbackName, explicitJuknis, explicitLine) {
    let cb = null;
    if (cabangId && typeof cabangList !== "undefined") {
      cb = cabangList.find(x => x.id === cabangId);
      if (!cb) {
        cb = cabangList.find(x => 
          ((cabangId === "ai" || cabangId === "olimpiade-ai") && (x.id.includes("ai") || x.name.toLowerCase().includes("artifisial"))) ||
          ((cabangId === "cosplay" || cabangId === "cosplay-jepang") && (x.id.includes("cosplay") || x.name.toLowerCase().includes("cosplay"))) ||
          x.name.toLowerCase().includes(String(cabangId).toLowerCase())
        );
      }
    }

    const cName = fallbackName || (cb && cb.name) || (cabangId ? String(cabangId).replace(/-/g, ' ').toUpperCase() : "");
    if (closedCabangName) {
      closedCabangName.textContent = cName ? `Cabang Lomba: ${cName}` : "";
    }

    const jUrl = explicitJuknis || (cb && cb.juknis_url) || "";
    if (closedJuknisBtn) {
      if (jUrl) {
        closedJuknisBtn.href = jUrl;
        closedJuknisBtn.classList.remove("hidden");
      } else {
        closedJuknisBtn.classList.add("hidden");
      }
    }

    const lUrl = explicitLine || (cb && cb.group_link) || "";
    if (closedLineBtn) {
      if (lUrl) {
        closedLineBtn.href = lUrl;
        closedLineBtn.classList.remove("hidden");
      } else {
        closedLineBtn.classList.add("hidden");
      }
    }

    modalClosed?.classList.remove("hidden");
    document.body.classList.add("overflow-hidden");
  }

  function closeClosedModal() {
    modalClosed?.classList.add("hidden");
    document.body.classList.remove("overflow-hidden");
  }

  closeClosedBtn?.addEventListener("click", closeClosedModal);
  closeClosedFooter?.addEventListener("click", closeClosedModal);
  modalClosed?.addEventListener("click", (e) => {
    if (e.target === modalClosed) closeClosedModal();
  });

  document.querySelectorAll("[data-closed-register]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openClosedModal(
        btn.getAttribute("data-closed-register"),
        btn.getAttribute("data-sub-name"),
        btn.getAttribute("data-juknis-url"),
        btn.getAttribute("data-group-link")
      );
    });
  });

  window.openClosedModal = openClosedModal;

  window.openRegisterModal = openRegisterModal;
  window.closeRegisterModal = closeRegisterModal;
  window.openKetentuanModal = openKetentuanModal;
  window.closeKetentuanModal = closeKetentuanModal;
  window.ketentuanData = ketentuanData;
  window.cabangList = cabangList;

}

function initImageZoom() {
  if (window.__orvZoomBound) return;
  window.__orvZoomBound = true;

  let zoomed = false;
  let activeZoomToken = 0;

  const setZoomState = (next) => {
    zoomed = next;
    const img = $("#orv-zoom-img");
    const label = $("#orv-zoom-toggle-label");
    if (img) {
      img.style.transform = zoomed ? "scale(1.45)" : "scale(1)";
      img.style.transformOrigin = "center center";
      img.style.cursor = zoomed ? "zoom-out" : "zoom-in";
    }
    if (label) {
      label.textContent = zoomed ? "1x" : "1.5x";
    }
  };

  const openZoomModal = (src, title, caption, previewSrc) => {
    const modal = $("#orv-zoom-modal");
    const img = $("#orv-zoom-img");
    const titleEl = $("#orv-zoom-title");
    const capEl = $("#orv-zoom-caption");
    const stage = $("#orv-zoom-stage");
    if (!modal || !img || !src) return;

    const myToken = ++activeZoomToken;
    setZoomState(false);
    img.alt = title || "Pratinjau Gambar";
    if (titleEl) titleEl.textContent = title || "Pratinjau Gambar";
    if (capEl) {
      capEl.textContent = caption || "";
      capEl.classList.toggle("hidden", !caption);
    }
    if (stage) {
      stage.scrollTop = 0;
      stage.scrollLeft = 0;
    }

    if (previewSrc && previewSrc !== src) {
      img.src = previewSrc;
      const hiRes = new Image();
      hiRes.decoding = "async";
      hiRes.src = src;
      hiRes.addEventListener("load", () => {
        const done = () => {
          if (myToken === activeZoomToken && !modal.classList.contains("hidden")) {
            img.src = src;
          }
        };
        if (hiRes.decode) {
          hiRes.decode().then(done).catch(done);
        } else {
          done();
        }
      }, { once: true });
    } else {
      img.src = src;
    }

    modal.classList.remove("hidden");
    document.body.classList.add("overflow-hidden");
  };

  const closeZoomModal = () => {
    activeZoomToken += 1;
    const modal = $("#orv-zoom-modal");
    const img = $("#orv-zoom-img");
    if (!modal) return;
    modal.classList.add("hidden");
    document.body.classList.remove("overflow-hidden");
    setZoomState(false);
    if (img) img.removeAttribute("src");
  };

  document.addEventListener("click", (e) => {
    const closeBtn = e.target.closest("#orv-zoom-close");
    if (closeBtn) {
      closeZoomModal();
      return;
    }

    const toggleBtn = e.target.closest("#orv-zoom-toggle");
    if (toggleBtn || e.target.closest("#orv-zoom-img")) {
      setZoomState(!zoomed);
      return;
    }

    const modal = $("#orv-zoom-modal");
    if (modal && e.target === modal) {
      closeZoomModal();
      return;
    }

    const trigger = e.target.closest("[data-zoom-src], [data-zoom-target]");
    if (!trigger) return;
    e.preventDefault();
    const targetSel = trigger.getAttribute("data-zoom-target");
    const src = trigger.getAttribute("data-zoom-src") || (targetSel ? $(targetSel)?.getAttribute("src") : "");
    const previewSrc = trigger.getAttribute("data-zoom-preview") || "";
    const title = trigger.getAttribute("data-zoom-title") || "";
    const caption = trigger.getAttribute("data-zoom-caption") || "";
    openZoomModal(src, title, caption, previewSrc);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const modal = $("#orv-zoom-modal");
      if (modal && !modal.classList.contains("hidden")) closeZoomModal();
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      const trigger = document.activeElement?.closest?.("[data-zoom-src], [data-zoom-target]");
      if (trigger && document.activeElement.tagName !== "A" && document.activeElement.tagName !== "BUTTON") {
        e.preventDefault();
        const targetSel = trigger.getAttribute("data-zoom-target");
        const src = trigger.getAttribute("data-zoom-src") || (targetSel ? $(targetSel)?.getAttribute("src") : "");
        openZoomModal(
          src,
          trigger.getAttribute("data-zoom-title") || "",
          trigger.getAttribute("data-zoom-caption") || "",
          trigger.getAttribute("data-zoom-preview") || ""
        );
      }
    }
  });
}

function initSwipeCards() {
  if (document.documentElement.dataset.swipeResizeBound !== "1") {
    document.documentElement.dataset.swipeResizeBound = "1";
    let wasMobile = window.innerWidth < 768;
    window.addEventListener("resize", () => {
      const isMobile = window.innerWidth < 768;
      if (isMobile && !wasMobile) {
        $$("[data-swipe-track]").forEach((t) => t._onEnterMobile?.());
      }
      wasMobile = isMobile;
    }, { passive: true });
  }

  $$("[data-swipe-wrap]").forEach((wrap) => {
    const track = $("[data-swipe-track]", wrap);
    const dotsBox = $("[data-swipe-dots]", wrap);
    if (!track || !dotsBox || track.dataset.swipeBound === "1") return;
    track.dataset.swipeBound = "1";

    const realCards = $$(".orv-swipe-card:not(.orv-swipe-clone)", track);
    const count = realCards.length;
    if (count < 2) return;

    realCards.forEach((card, idx) => {
      card.dataset.realIdx = String(idx);
    });

    const makeClone = (srcCard, realIdx) => {
      const clone = srcCard.cloneNode(true);
      clone.classList.add("orv-swipe-clone");
      clone.setAttribute("aria-hidden", "true");
      clone.setAttribute("tabindex", "-1");
      clone.dataset.realIdx = String(realIdx);
      clone.removeAttribute("id");
      clone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
      clone.querySelectorAll("a, button, input, select, textarea, [tabindex]").forEach((el) => {
        el.setAttribute("tabindex", "-1");
      });
      clone.querySelectorAll("img").forEach((img) => {
        delete img.dataset.lazyBound;
        if (img.complete && img.naturalWidth > 0) {
          img.classList.remove("orv-img-pending");
          img.closest(".orv-img-frame")?.classList.remove("is-loading");
        }
      });
      return clone;
    };

    // Clone 2 leading + 3 trailing slides so Card #1 visibly peeks right beside Card #N
    // and swiping past either end glides seamlessly forward without jumping backward.
    const leadCount = 2;
    const trailCount = 3;
    const leadClones = [];
    for (let i = count - leadCount; i < count; i += 1) {
      const realIdx = ((i % count) + count) % count;
      leadClones.push(makeClone(realCards[realIdx], realIdx));
    }
    track.prepend(...leadClones);

    for (let i = 0; i < trailCount; i += 1) {
      const realIdx = i % count;
      track.appendChild(makeClone(realCards[realIdx], realIdx));
    }

    const allSlides = $$(".orv-swipe-card", track);
    const getBaseOffset = () => (allSlides[0] ? allSlides[0].offsetLeft : 0);
    const getSlideLeft = (slide) => Math.max(0, slide.offsetLeft - getBaseOffset());

    dotsBox.innerHTML = "";
    let hasUserInteracted = false;
    const markInteracted = () => {
      hasUserInteracted = true;
    };

    const dots = realCards.map((card, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "orv-swipe-dot" + (idx === 0 ? " is-active" : "");
      btn.setAttribute("aria-label", `Kartu ${idx + 1}`);
      btn.addEventListener("click", () => {
        hasUserInteracted = true;
        track.scrollTo({ left: getSlideLeft(card), behavior: "smooth" });
      });
      dotsBox.appendChild(btn);
      return btn;
    });

    const getClosestSlideIndex = () => {
      if (!allSlides.length) return leadCount;
      const anchorLeft = track.scrollLeft + getBaseOffset();
      let bestPos = leadCount;
      let bestDist = Infinity;
      allSlides.forEach((slide, pos) => {
        const dist = Math.abs(slide.offsetLeft - anchorLeft);
        if (dist < bestDist) {
          bestDist = dist;
          bestPos = pos;
        }
      });
      return bestPos;
    };

    const updateActive = () => {
      if (window.innerWidth >= 768) return;
      const pos = getClosestSlideIndex();
      const activeRealIdx = Number(allSlides[pos]?.dataset.realIdx || 0);
      dots.forEach((d, idx) => d.classList.toggle("is-active", idx === activeRealIdx));
    };

    let isTeleporting = false;
    let isTouching = false;
    let settleTimer = 0;

    const setInstantScroll = (left) => {
      isTeleporting = true;
      clearTimeout(settleTimer);
      track.classList.add("orv-no-snap");
      track.scrollLeft = Math.max(0, left);
      requestAnimationFrame(() => {
        track.classList.remove("orv-no-snap");
        requestAnimationFrame(() => {
          isTeleporting = false;
        });
      });
    };

    const handleSettle = () => {
      clearTimeout(settleTimer);
      if (isTeleporting || isTouching || window.innerWidth >= 768) return;
      const pos = getClosestSlideIndex();
      if (pos < leadCount || pos >= leadCount + count) {
        const settled = allSlides[pos];
        const realIdx = Number(settled.dataset.realIdx || 0);
        const target = realCards[realIdx];
        if (!target) return;
        const delta = track.scrollLeft - settled.offsetLeft;
        const distFromFlush = Math.abs(delta + getBaseOffset());
        const nextLeft = distFromFlush <= 6
          ? target.offsetLeft + delta
          : getSlideLeft(target);
        setInstantScroll(nextLeft);
        dots.forEach((d, i) => d.classList.toggle("is-active", i === realIdx));
      }
    };

    track._onEnterMobile = () => {
      setInstantScroll(getSlideLeft(realCards[0]));
      updateActive();
    };

    if (window.innerWidth < 768) {
      track._onEnterMobile();
      requestAnimationFrame(() => {
        if (!hasUserInteracted && window.innerWidth < 768 && getClosestSlideIndex() < leadCount) {
          track._onEnterMobile();
        }
      });
    }

    let rafId = 0;
    track.addEventListener("scroll", () => {
      if (isTeleporting || window.innerWidth >= 768) return;
      clearTimeout(settleTimer);
      if (!isTouching) {
        settleTimer = setTimeout(handleSettle, 110);
      }
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        updateActive();
      });
    }, { passive: true });

    track.addEventListener("scrollend", handleSettle, { passive: true });

    track.addEventListener("touchstart", () => {
      if (window.innerWidth >= 768) return;
      hasUserInteracted = true;
      isTouching = true;
      clearTimeout(settleTimer);
    }, { passive: true });

    track.addEventListener("wheel", markInteracted, { passive: true, once: true });
    track.addEventListener("pointerdown", markInteracted, { passive: true, once: true });

    const finishTouch = () => {
      if (!isTouching) return;
      isTouching = false;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(handleSettle, 130);
    };

    track.addEventListener("touchend", finishTouch, { passive: true });
    track.addEventListener("touchcancel", finishTouch, { passive: true });
  });
}

function initNordeliaModals() {
  const modalReview = $("#modal-review");
  const btnOpenReview = $("#btn-open-review-modal");
  if (modalReview && btnOpenReview && btnOpenReview.dataset.bound !== "1") {
    btnOpenReview.dataset.bound = "1";
    const closeReview = () => modalReview.classList.add("hidden");
    btnOpenReview.addEventListener("click", () => modalReview.classList.remove("hidden"));
    $("#btn-close-review-modal")?.addEventListener("click", closeReview);
    $("#btn-close-review-footer")?.addEventListener("click", closeReview);
    modalReview.addEventListener("click", (e) => {
      if (e.target === modalReview) closeReview();
    });
  }

  const modalOsn = $("#modal-osn-jurusan");
  if (modalOsn && modalOsn.dataset.bound !== "1") {
    modalOsn.dataset.bound = "1";
    const closeOsnModal = () => modalOsn.classList.add("hidden");
    $("#btn-close-osn-modal")?.addEventListener("click", closeOsnModal);
    $("#btn-cancel-osn-modal")?.addEventListener("click", closeOsnModal);
    modalOsn.addEventListener("click", (e) => {
      if (e.target === modalOsn) closeOsnModal();
    });
  }
}

function initLazyImages() {
  $$(".orv-img-frame img").forEach((img) => {
    if (img.dataset.lazyBound === "1") return;
    img.dataset.lazyBound = "1";
    const frame = img.closest(".orv-img-frame");
    if (!frame) return;

    const finishReveal = () => {
      const reveal = () => {
        requestAnimationFrame(() => {
          img.classList.remove("orv-img-pending");
          frame.classList.remove("is-loading");
        });
      };
      if (img.decode) {
        img.decode().then(reveal).catch(reveal);
      } else {
        reveal();
      }
    };

    if (img.complete && img.naturalWidth > 0) {
      img.classList.remove("orv-img-pending");
      frame.classList.remove("is-loading");
      return;
    }

    frame.classList.add("is-loading");
    img.classList.add("orv-img-pending");
    img.addEventListener("load", finishReveal, { once: true });
    img.addEventListener("error", () => {
      img.classList.remove("orv-img-pending");
      frame.classList.remove("is-loading");
    }, { once: true });
  });
}

function initCardSheen() {
  if (document.documentElement.dataset.cardSheenBound === "1") return;
  if (!window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.documentElement.dataset.cardSheenBound = "1";

  let activeCard = null;
  let activeRect = null;
  let dirtyRect = false;
  let lastX = 0;
  let lastY = 0;
  let rafId = 0;

  const markDirty = () => {
    dirtyRect = true;
  };
  window.addEventListener("scroll", markDirty, { passive: true });
  window.addEventListener("resize", markDirty, { passive: true });

  const flush = () => {
    rafId = 0;
    if (!activeCard) return;
    if (!activeRect || dirtyRect) {
      activeRect = activeCard.getBoundingClientRect();
      dirtyRect = false;
    }
    const x = lastX - activeRect.left;
    const y = lastY - activeRect.top;
    activeCard.style.setProperty("--mx", `${x.toFixed(1)}px`);
    activeCard.style.setProperty("--my", `${y.toFixed(1)}px`);
  };

  document.addEventListener("mousemove", (e) => {
    if (!e.target || typeof e.target.closest !== "function") return;
    const card = e.target.closest(".orv-card");
    if (!card) {
      activeCard = null;
      activeRect = null;
      return;
    }
    if (card !== activeCard) {
      activeCard = card;
      dirtyRect = true;
    }
    lastX = e.clientX;
    lastY = e.clientY;
    if (!rafId) {
      rafId = requestAnimationFrame(flush);
    }
  }, { passive: true });
}

const eventThemeState = {
  activeEl: null,
  activeSlot: "a",
  swapToken: 0,
  leaveTimer: 0,
};

function clearEventTheme() {
  eventThemeState.swapToken += 1;
  eventThemeState.activeEl = null;
  document.documentElement.classList.remove("orv-event-active");
  $("#orv-bg-banner-a")?.classList.remove("is-shown");
  $("#orv-bg-banner-b")?.classList.remove("is-shown");
}

function swapEventBannerImage(bannerSrc) {
  const slotA = $("#orv-bg-banner-a");
  const slotB = $("#orv-bg-banner-b");
  if (!slotA || !slotB || !bannerSrc) return;

  const currentEl = eventThemeState.activeSlot === "a" ? slotA : slotB;
  const nextSlot = eventThemeState.activeSlot === "a" ? "b" : "a";
  const nextEl = nextSlot === "a" ? slotA : slotB;

  if (currentEl.getAttribute("src") === bannerSrc && currentEl.classList.contains("is-shown")) {
    return;
  }

  const myToken = ++eventThemeState.swapToken;
  const showNext = () => {
    if (myToken !== eventThemeState.swapToken) return;
    requestAnimationFrame(() => {
      if (myToken !== eventThemeState.swapToken) return;
      nextEl.classList.add("is-shown");
      currentEl.classList.remove("is-shown");
      eventThemeState.activeSlot = nextSlot;
    });
  };

  if (nextEl.getAttribute("src") !== bannerSrc) {
    nextEl.classList.remove("is-shown");
    nextEl.setAttribute("src", bannerSrc);
  }

  if (nextEl.complete && nextEl.naturalWidth > 0) {
    showNext();
  } else {
    nextEl.addEventListener("load", showNext, { once: true });
    nextEl.addEventListener("error", showNext, { once: true });
  }
}

function applyEventTheme(el, bannerUrl) {
  if (!el) return;
  clearTimeout(eventThemeState.leaveTimer);
  if (el === eventThemeState.activeEl && document.documentElement.classList.contains("orv-event-active")) {
    return;
  }
  eventThemeState.activeEl = el;

  swapEventBannerImage(bannerUrl || el.dataset.eventBanner || el.dataset.pageEventBanner || "");

  const rootStyle = document.documentElement.style;
  rootStyle.setProperty("--ev-accent", el.dataset.eventAccent || "#C2410C");
  rootStyle.setProperty("--ev-rgb", el.dataset.eventRgb || "194, 65, 12");
  rootStyle.setProperty("--ev-soft", el.dataset.eventSoft || "#FFFBF2");
  rootStyle.setProperty("--ev-ring", el.dataset.eventRing || "rgba(194, 65, 12, 0.34)");
  rootStyle.setProperty("--ev-glow", el.dataset.eventGlow || "rgba(194, 65, 12, 0.18)");
  rootStyle.setProperty(
    "--ev-grad",
    el.dataset.eventGrad || "linear-gradient(120deg, #B45309 0%, #EA580C 55%, #D97706 100%)"
  );
  document.documentElement.classList.add("orv-event-active");
}

function initPageEventTheme() {
  const pageMain = $("main[data-page-event-banner]");
  if (pageMain) {
    applyEventTheme(pageMain, pageMain.dataset.pageEventBanner);
  } else {
    clearEventTheme();
  }
}

function initEventHoverTheme() {
  const canHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!canHover) return;

  // Idle-preload event banners on pages like Beranda so first hover cross-fade is instant
  const bannerUrls = Array.from(new Set(
    $$("[data-event-banner]").map((el) => el.dataset.eventBanner).filter(Boolean)
  ));
  if (bannerUrls.length) {
    const preload = () => {
      bannerUrls.forEach((src) => {
        const img = new Image();
        img.decoding = "async";
        img.src = src;
      });
    };
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(preload, { timeout: 1500 });
    } else {
      setTimeout(preload, 600);
    }
  }

  if (document.documentElement.dataset.eventHoverBound === "1") return;
  document.documentElement.dataset.eventHoverBound = "1";

  document.addEventListener("mouseover", (e) => {
    if (!e.target || typeof e.target.closest !== "function") return;
    const card = e.target.closest("[data-event-banner]");
    if (card) applyEventTheme(card);
  }, { passive: true });

  document.addEventListener("mouseout", (e) => {
    if (!eventThemeState.activeEl || !e.target || typeof e.target.closest !== "function") return;
    const fromCard = e.target.closest("[data-event-banner]");
    if (!fromCard) return;
    const toCard = e.relatedTarget && typeof e.relatedTarget.closest === "function"
      ? e.relatedTarget.closest("[data-event-banner]")
      : null;
    if (toCard === fromCard) return;

    clearTimeout(eventThemeState.leaveTimer);
    if (toCard) {
      applyEventTheme(toCard);
      return;
    }
    eventThemeState.leaveTimer = setTimeout(() => {
      const pageMain = $("main[data-page-event-banner]");
      if (pageMain) {
        applyEventTheme(pageMain, pageMain.dataset.pageEventBanner);
      } else {
        clearEventTheme();
      }
    }, 110);
  }, { passive: true });
}

function initEventCardBanners() {
  $$("[data-event-banner]").forEach((card) => {
    const src = card.dataset.eventBanner;
    if (src && !card.style.getPropertyValue("--ev-card-banner")) {
      card.style.setProperty("--ev-card-banner", `url("${src}")`);
    }
  });
}

function initAllPages() {
  document.body.classList.remove("overflow-hidden");
  initPageEventTheme();
  initNav();
  initTabs();
  initScrollTop();
  initCountdown();
  initEvents();
  initWaitingRoom();
  initNordelia();
  initNordeliaModals();
  initImageZoom();
  initSwipeCards();
  initCabinets();
  initEventCardBanners();
  initLazyImages();
  initCardSheen();
  initEventHoverTheme();
}

// Diekspos agar PJAX dapat menjalankan ulang inisialisasi halaman
// dengan urutan eksekusi yang sama seperti muatan halaman normal.
window.OrvelionInit = initAllPages;

document.addEventListener("DOMContentLoaded", initAllPages);
