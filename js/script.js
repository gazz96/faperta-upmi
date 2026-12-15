document.addEventListener("DOMContentLoaded", () => {
    /* ========================================================================
       1. MENU NAVIGASI MOBILE & DROPDOWN ACCORDION
       ======================================================================== */
    const navToggle = document.getElementById("navToggle");
    const navMenu = document.getElementById("navMenu");
    const header = document.getElementById("header");
  
    if (navToggle && navMenu) {
      navToggle.addEventListener("click", () => {
        const isOpen = navMenu.classList.toggle("open");
        navToggle.classList.toggle("active");
        navToggle.setAttribute("aria-expanded", isOpen);
      });
    }
  
    // Buka/tutup sub-menu dropdown pada layar mobile
    const dropdownTriggers = document.querySelectorAll(".dropdown-trigger");
    dropdownTriggers.forEach((trigger) => {
      trigger.addEventListener("click", (e) => {
        if (window.innerWidth <= 768) {
          e.preventDefault();
          const parent = trigger.parentElement;
          parent.classList.toggle("active");
        }
      });
    });
  
    // Tutup menu mobile otomatis saat tautan diklik
    const navLinks = document.querySelectorAll(".nav-menu a:not(.dropdown-trigger)");
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (navMenu.classList.contains("open")) {
          navMenu.classList.remove("open");
          navToggle.classList.remove("active");
          navToggle.setAttribute("aria-expanded", "false");
        }
      });
    });
  
    /* ========================================================================
       2. INTERAKSI TAB PROGRAM STUDI (AGROTEKNOLOGI / AGRIBISNIS)
       ======================================================================== */
    const tabButtons = document.querySelectorAll(".tab-btn");
    const tabPanels = document.querySelectorAll(".prodi-panel");
  
    function switchProdiTab(targetTab) {
      tabButtons.forEach((btn) => {
        const isMatch = btn.dataset.tab === targetTab;
        btn.classList.toggle("active", isMatch);
        btn.setAttribute("aria-selected", isMatch);
      });
  
      tabPanels.forEach((panel) => {
        panel.classList.toggle("active", panel.id === `tab-${targetTab}`);
      });
    }
  
    tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        switchProdiTab(btn.dataset.tab);
      });
    });
  
    // Sinkronisasi jika user memilih prodi dari dropdown navbar
    const dropdownProdiLinks = document.querySelectorAll("[data-select-tab]");
    dropdownProdiLinks.forEach((item) => {
      item.addEventListener("click", () => {
        const targetTab = item.getAttribute("data-select-tab");
        if (targetTab) {
          switchProdiTab(targetTab);
        }
      });
    });
  
    /* ========================================================================
       3. EFEK SCROLL HEADER & TOMBOL KEMBALI KE ATAS
       ======================================================================== */
    const scrollTopBtn = document.getElementById("scrollTopBtn");
  
    window.addEventListener("scroll", () => {
      const scrollY = window.scrollY;
  
      if (header) {
        header.classList.toggle("scrolled", scrollY > 40);
      }
  
      if (scrollTopBtn) {
        scrollTopBtn.classList.toggle("visible", scrollY > 400);
      }
    });
  
    if (scrollTopBtn) {
      scrollTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  
    /* ========================================================================
       4. ANIMASI MUNCUL HALUS & PENGHITUNG ANGKA STATISTIK
       ======================================================================== */
    const fadeElements = document.querySelectorAll(".fade-up");
    const statNumbers = document.querySelectorAll(".stat-number");
    let statsAnimated = false;
  
    const animateCounters = () => {
      statNumbers.forEach((counter) => {
        const target = parseInt(counter.getAttribute("data-target"), 10);
        const duration = 1400; // ms
        const stepTime = Math.max(Math.floor(duration / target), 30);
        let current = 0;
  
        const timer = setInterval(() => {
          current += 1;
          counter.textContent = current;
          if (current >= target) {
            counter.textContent = target;
            clearInterval(timer);
          }
        }, stepTime);
      });
    };
  
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
  
            // Jalankan animasi counter saat stats-bar terlihat
            if (entry.target.classList.contains("stats-bar") && !statsAnimated) {
              statsAnimated = true;
              animateCounters();
            }
          }
        });
      },
      { threshold: 0.15 }
    );
  
    fadeElements.forEach((el) => observer.observe(el));
  });

  /* ========================================================================
     5. FILTER KURIKULUM PER SEMESTER & PENGHITUNG SKS OTOMATIS
     ======================================================================== */
     const semButtons = document.querySelectorAll(".sem-btn");
     const kurikulumRows = document.querySelectorAll("#kurikulumTable tbody tr");
     const mkCountEl = document.getElementById("mkCount");
     const sksCountEl = document.getElementById("sksCount");
   
     function filterKurikulum(selectedSem) {
       if (!kurikulumRows.length) return;
   
       let visibleCourses = 0;
       let totalSks = 0;
   
       kurikulumRows.forEach((row) => {
         const rowSem = row.getAttribute("data-semester");
         const rowSks = parseInt(row.getAttribute("data-sks"), 10) || 0;
         const isVisible = selectedSem === "all" || rowSem === selectedSem;
   
         row.style.display = isVisible ? "" : "none";
   
         if (isVisible) {
           visibleCourses += 1;
           totalSks += rowSks;
         }
       });
   
       if (mkCountEl) mkCountEl.textContent = visibleCourses;
       if (sksCountEl) sksCountEl.textContent = totalSks;
     }
   
     if (semButtons.length > 0) {
       // Hitung total awal saat halaman dimuat
       filterKurikulum("all");
   
       semButtons.forEach((btn) => {
         btn.addEventListener("click", () => {
           semButtons.forEach((b) => b.classList.remove("active"));
           btn.classList.add("active");
           filterKurikulum(btn.getAttribute("data-sem"));
         });
       });
     }

     /* ========================================================================
     6. FILTER KATEGORI & PENCARIAN BERITA + SALIN TAUTAN ARTIKEL
     ======================================================================== */
    const newsFilterBtns = document.querySelectorAll(".news-filter-btn");
    const beritaCards = document.querySelectorAll("#beritaList .berita-card");
    const beritaSearchInput = document.getElementById("beritaSearch");
    const emptyBeritaMsg = document.getElementById("emptyBeritaMsg");

    let activeNewsCategory = "all";

    function filterBerita() {
        if (!beritaCards.length) return;

        const keyword = beritaSearchInput ? beritaSearchInput.value.toLowerCase().trim() : "";
        let visibleCount = 0;

        beritaCards.forEach((card) => {
        const cardCat = card.getAttribute("data-category");
        const titleText = card.querySelector("h3")?.textContent.toLowerCase() || "";
        const descText = card.querySelector("p")?.textContent.toLowerCase() || "";

        const matchCat = activeNewsCategory === "all" || cardCat === activeNewsCategory;
        const matchSearch = !keyword || titleText.includes(keyword) || descText.includes(keyword);

        const isShow = matchCat && matchSearch;
        card.style.display = isShow ? "flex" : "none";

        if (isShow) visibleCount += 1;
        });

        if (emptyBeritaMsg) {
        emptyBeritaMsg.hidden = visibleCount > 0;
        }
    }

    if (newsFilterBtns.length > 0) {
        newsFilterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            newsFilterBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            activeNewsCategory = btn.getAttribute("data-category");
            filterBerita();
        });
        });
    }

    if (beritaSearchInput) {
        beritaSearchInput.addEventListener("input", filterBerita);
    }

    // Tombol Salin Tautan di halaman berita-detail.html
    const copyLinkBtn = document.getElementById("copyLinkBtn");
    if (copyLinkBtn) {
        copyLinkBtn.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            const originalHTML = copyLinkBtn.innerHTML;
            copyLinkBtn.innerHTML = '<i class="fa-solid fa-check"></i> Tautan Disalin';
            setTimeout(() => {
            copyLinkBtn.innerHTML = originalHTML;
            }, 2000);
        } catch (err) {
            alert("Silakan salin URL dari bilah alamat browser Anda.");
        }
        });
    }

    /* ========================================================================
     7. FILTER KATEGORI MITRA KERJA SAMA (HALAMAN PROFIL)
     ======================================================================== */
    const mitraFilterBtns = document.querySelectorAll(".mitra-filter-btn");
    const mitraCards = document.querySelectorAll("#mitraGrid .mitra-card");

    if (mitraFilterBtns.length > 0 && mitraCards.length > 0) {
        mitraFilterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            mitraFilterBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");

            const selectedMitra = btn.getAttribute("data-mitra");
            mitraCards.forEach((card) => {
            const cardMitra = card.getAttribute("data-mitra");
            card.style.display =
                selectedMitra === "all" || cardMitra === selectedMitra ? "block" : "none";
            });
        });
        });
    }

    /* ========================================================================
     8. FILTER FASILITAS & MODAL DETAIL PERALATAN LABORATORIUM
     ======================================================================== */
    const fasFilterBtns = document.querySelectorAll(".fas-filter-btn");
    const fasBoxes = document.querySelectorAll("#fasilitasDetailGrid .fas-box");

    if (fasFilterBtns.length > 0 && fasBoxes.length > 0) {
        fasFilterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            fasFilterBtns.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");

            const selectedFas = btn.getAttribute("data-fas");
            fasBoxes.forEach((box) => {
            const boxFas = box.getAttribute("data-fas");
            box.style.display =
                selectedFas === "all" || boxFas === selectedFas ? "flex" : "none";
            });
        });
        });
    }

    // Modal Detail Laboratorium
    const fasModal = document.getElementById("fasModal");
    const closeFasModal = document.getElementById("closeFasModal");
    const openFasModalBtns = document.querySelectorAll(".open-fas-modal");

    if (fasModal && openFasModalBtns.length > 0) {
        const modalCat = document.getElementById("fasModalCat");
        const modalTitle = document.getElementById("fasModalTitle");
        const modalDesc = document.getElementById("fasModalDesc");
        const modalSpecs = document.getElementById("fasModalSpecs");

        openFasModalBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            modalCat.textContent = btn.getAttribute("data-cat") || "";
            modalTitle.textContent = btn.getAttribute("data-title") || "";
            modalDesc.textContent = btn.getAttribute("data-desc") || "";

            const specsRaw = btn.getAttribute("data-specs") || "";
            modalSpecs.innerHTML = "";
            specsRaw.split("|").forEach((item) => {
            if (item.trim()) {
                const li = document.createElement("li");
                li.textContent = item.trim();
                modalSpecs.appendChild(li);
            }
            });

            fasModal.classList.add("open");
            fasModal.setAttribute("aria-hidden", "false");
        });
        });

        const hideModal = () => {
        fasModal.classList.remove("open");
        fasModal.setAttribute("aria-hidden", "true");
        };

        if (closeFasModal) closeFasModal.addEventListener("click", hideModal);
        fasModal.addEventListener("click", (e) => {
        if (e.target === fasModal) hideModal();
        });
        document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && fasModal.classList.contains("open")) {
            hideModal();
        }
        });
    }

    /* ========================================================================
     FILTER KATEGORI, PENCARIAN & URUTAN TANGGAL TERBARU BERITA
     ======================================================================== */
  const beritaList = document.getElementById("beritaList");
  const filterBtns = document.querySelectorAll(".news-filter-btn");
  const searchInput = document.getElementById("beritaSearch");
  const emptyMsg = document.getElementById("emptyBeritaMsg");

  if (beritaList) {
    let activeCategory = "all";

    // Urutkan seluruh kartu berita dari tanggal terbaru ke terlama (YYYY-MM-DD)
    const sortBeritaByNewest = () => {
      const cards = Array.from(beritaList.querySelectorAll(".berita-card"));
      cards.sort((a, b) => {
        const dateA = a.getAttribute("data-date") || "1970-01-01";
        const dateB = b.getAttribute("data-date") || "1970-01-01";
        return dateB.localeCompare(dateA); // Terbaru di urutan pertama
      });
      cards.forEach((card) => beritaList.appendChild(card));
    };

    const filterAndSearchBerita = () => {
      const keyword = searchInput ? searchInput.value.toLowerCase().trim() : "";
      const cards = beritaList.querySelectorAll(".berita-card");
      let visibleCount = 0;

      cards.forEach((card) => {
        const cardCat = card.getAttribute("data-category");
        const titleText = card.querySelector("h3")?.textContent.toLowerCase() || "";
        const descText = card.querySelector("p")?.textContent.toLowerCase() || "";

        const matchCategory = activeCategory === "all" || cardCat === activeCategory;
        const matchKeyword = titleText.includes(keyword) || descText.includes(keyword);

        if (matchCategory && matchKeyword) {
          card.style.display = "";
          visibleCount++;
        } else {
          card.style.display = "none";
        }
      });

      if (emptyMsg) {
        emptyMsg.hidden = visibleCount > 0;
      }
    };

    // Jalankan pengurutan saat halaman dimuat
    sortBeritaByNewest();

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCategory = btn.getAttribute("data-category") || "all";
        filterAndSearchBerita();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", filterAndSearchBerita);
    }
  }