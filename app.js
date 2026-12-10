(function () {
  "use strict";

  const data = window.PORTFOLIO_DATA;
  if (!data) {
    return;
  }

  let activeFilter = "all";
  let showAllWorks = false;
  let visibleWorks = [];
  let currentWorkIndex = 0;
  let lastFocusedTrigger = null;

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      if (key === "className") {
        node.className = value;
      } else if (key === "textContent") {
        node.textContent = value;
      } else if (key.startsWith("data-")) {
        node.setAttribute(key, value);
      } else {
        node.setAttribute(key, String(value));
      }
    });
    children.forEach((child) => {
      if (child === null || child === undefined) return;
      if (typeof child === "string") {
        node.appendChild(document.createTextNode(child));
      } else {
        node.appendChild(child);
      }
    });
    return node;
  }

  function renderProfile() {
    const { profile } = data;
    document.title = `${profile.name} (${profile.handle || "Portfolio"}) — Photography & Videography`;

    const setText = (id, value) => {
      const node = document.getElementById(id);
      if (node && value) node.textContent = value;
    };

    setText("brand-mark", profile.brandMark);
    setText("brand-name", profile.handle ? `${profile.name} · ${profile.handle}` : profile.name);
    setText("availability-text", profile.availability);
    setText("hero-role", profile.role);
    setText("hero-tagline", profile.tagline);
    setText("hero-location", profile.location);
    setText("hero-experience", profile.experience);
    setText("contact-copy", profile.contactCopy);

    const year = new Date().getFullYear();
    setText("footer-copy", `© ${year} ${profile.name}. All rights reserved.`);

    const emailHref = `mailto:${profile.email}`;
    const heroEmail = document.getElementById("hero-email-link");
    if (heroEmail) {
      heroEmail.textContent = profile.email;
      heroEmail.setAttribute("href", emailHref);
    }

    const contactMailto = document.getElementById("contact-mailto");
    if (contactMailto) {
      contactMailto.setAttribute("href", emailHref);
    }

    const socialList = document.getElementById("social-list");
    if (socialList && Array.isArray(profile.socials)) {
      socialList.innerHTML = "";
      profile.socials.forEach((social) => {
        const link = el("a", {
          className: "social-link",
          href: social.url,
          target: "_blank",
          rel: "noopener noreferrer",
          textContent: social.label
        });
        socialList.appendChild(el("li", {}, [link]));
      });
    }
  }

  function updateFilterCounts() {
    const total = data.works.length;
    const photos = data.works.filter((item) => item.type === "photo").length;
    const videos = data.works.filter((item) => item.type === "video").length;

    const counts = { all: total, photo: photos, video: videos };
    Object.entries(counts).forEach(([key, count]) => {
      const badge = document.querySelector(`[data-count="${key}"]`);
      if (badge) badge.textContent = `(${count})`;
    });
  }

  function renderWorks(filter = "all") {
    const grid = document.getElementById("works-grid");
    const status = document.getElementById("filter-status");
    const moreWrap = document.getElementById("works-more-wrap");
    const toggleBtn = document.getElementById("toggle-all-works");
    if (!grid) return;

    activeFilter = filter;
    const matchingWorks =
      filter === "all"
        ? data.works.slice()
        : data.works.filter((item) => item.type === filter);

    const hasFeaturedCollapse = filter === "all" && matchingWorks.some((w) => w.featured);
    if (hasFeaturedCollapse && !showAllWorks) {
      visibleWorks = matchingWorks.filter((w) => w.featured);
    } else {
      visibleWorks = matchingWorks;
    }

    if (moreWrap && toggleBtn) {
      if (hasFeaturedCollapse && matchingWorks.length > visibleWorks.length) {
        moreWrap.hidden = false;
        toggleBtn.textContent = `Show all ${matchingWorks.length} works`;
        toggleBtn.setAttribute("aria-expanded", "false");
      } else if (hasFeaturedCollapse && showAllWorks) {
        moreWrap.hidden = false;
        toggleBtn.textContent = "Show featured highlights only";
        toggleBtn.setAttribute("aria-expanded", "true");
      } else {
        moreWrap.hidden = true;
      }
    }

    grid.innerHTML = "";

    visibleWorks.forEach((work, index) => {
      const isVideo = work.type === "video";
      const badgeLabel = isVideo
        ? `Film${work.duration ? ` · ${work.duration}` : ""}`
        : "Still";

      const card = el("article", { className: "work-card" }, [
        el(
          "button",
          {
            className: "work-trigger",
            type: "button",
            "aria-label": `Open ${work.title} (${isVideo ? "Videography" : "Photography"})`
          },
          [
            el(
              "div",
              {
                className: "work-media",
                "data-aspect": work.aspect || "4/3"
              },
              [
                el("img", {
                  src: work.thumbnail,
                  alt: work.alt || work.title,
                  loading: "lazy"
                }),
                el("span", { className: "work-badge" }, [
                  el("span", { className: "work-badge-dot", "aria-hidden": "true" }),
                  badgeLabel
                ])
              ]
            ),
            el("div", { className: "work-body" }, [
              el("div", { className: "work-meta-row" }, [
                el("span", { textContent: work.category }),
                el("span", { textContent: work.year })
              ]),
              el("h3", { className: "work-title", textContent: work.title }),
              el("p", { className: "work-specs", textContent: work.specs })
            ])
          ]
        )
      ]);

      const trigger = card.querySelector(".work-trigger");
      trigger.addEventListener("click", () => openLightbox(index, trigger));
      grid.appendChild(card);
    });

    if (status) {
      const label =
        filter === "all"
          ? "works"
          : filter === "photo"
          ? "photography works"
          : "videography works";
      status.textContent = `Showing ${visibleWorks.length} of ${matchingWorks.length} ${label}.`;
    }
  }

  function renderEducation() {
    const list = document.getElementById("education-list");
    if (!list) return;
    list.innerHTML = "";

    data.education.forEach((entry) => {
      const schoolLine = entry.location
        ? `${entry.institution} · ${entry.location}`
        : entry.institution;

      const item = el("li", { className: "edu-item" }, [
        el("div", { className: "edu-period", textContent: entry.period }),
        el("div", {}, [
          el("h3", { className: "edu-degree", textContent: entry.degree }),
          el("p", { className: "edu-school", textContent: schoolLine }),
          el("p", { className: "edu-details", textContent: entry.details })
        ])
      ]);
      list.appendChild(item);
    });
  }

  function renderTools() {
    const grid = document.getElementById("tools-grid");
    if (!grid) return;
    grid.innerHTML = "";

    const tools = data.softwareTools || [];
    tools.forEach((tool) => {
      const card = el("article", { className: "tool-card" }, [
        el("p", { className: "tool-role", textContent: tool.category }),
        el("h3", { className: "tool-category", textContent: tool.name }),
        el("p", { className: "tool-summary", textContent: tool.detail })
      ]);
      grid.appendChild(card);
    });
  }

  // Lightbox logic
  const lightbox = document.getElementById("lightbox");
  const lightboxMedia = document.getElementById("lightbox-media");
  const lightboxType = document.getElementById("lightbox-type");
  const lightboxYear = document.getElementById("lightbox-year");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxCategory = document.getElementById("lightbox-category");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxDescription = document.getElementById("lightbox-description");
  const lightboxSpecs = document.getElementById("lightbox-specs");
  const lightboxExtra = document.getElementById("lightbox-extra");
  const closeBtn = document.getElementById("lightbox-close");
  const prevBtn = document.getElementById("lightbox-next") ? document.getElementById("lightbox-prev") : null;
  const nextBtn = document.getElementById("lightbox-next");

  function renderLightboxContent(index) {
    const work = visibleWorks[index];
    if (!work || !lightboxMedia) return;

    currentWorkIndex = index;
    const isVideo = work.type === "video";

    lightboxType.textContent = isVideo
      ? `Videography${work.duration ? ` · ${work.duration}` : ""}`
      : "Photography";
    lightboxYear.textContent = work.year;
    lightboxCounter.textContent = `(${index + 1} / ${visibleWorks.length})`;
    lightboxCategory.textContent = work.category;
    lightboxTitle.textContent = work.title;
    lightboxDescription.textContent = work.description || "";
    lightboxSpecs.textContent = work.specs || "";

    lightboxMedia.innerHTML = "";
    lightboxExtra.innerHTML = "";

    if (isVideo && work.videoSrc) {
      const video = el("video", {
        controls: "",
        playsinline: "",
        preload: "metadata",
        poster: work.thumbnail
      });
      video.appendChild(el("source", { src: work.videoSrc, type: "video/mp4" }));
      lightboxMedia.appendChild(video);
    } else if (isVideo && work.videoEmbed) {
      lightboxMedia.appendChild(
        el("iframe", {
          src: work.videoEmbed,
          title: work.title,
          allow: "autoplay; fullscreen; picture-in-picture",
          allowfullscreen: ""
        })
      );
      if (work.externalLink) {
        lightboxExtra.appendChild(
          el("a", {
            className: "btn btn-ghost",
            href: work.externalLink,
            target: "_blank",
            rel: "noopener noreferrer",
            textContent: "Open Master in Google Drive ↗"
          })
        );
      }
    } else {
      lightboxMedia.appendChild(
        el("img", {
          src: work.thumbnail,
          alt: work.alt || work.title
        })
      );
    }

    const hasMultiple = visibleWorks.length > 1;
    if (prevBtn) prevBtn.disabled = !hasMultiple;
    if (nextBtn) nextBtn.disabled = !hasMultiple;
  }

  function openLightbox(index, triggerEl) {
    if (!lightbox) return;
    lastFocusedTrigger = triggerEl || document.activeElement;
    renderLightboxContent(index);
    lightbox.hidden = false;
    document.body.classList.add("modal-open");
    closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove("modal-open");
    if (lightboxMedia) lightboxMedia.innerHTML = "";
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  function stepLightbox(delta) {
    if (!visibleWorks.length) return;
    const nextIndex =
      (currentWorkIndex + delta + visibleWorks.length) % visibleWorks.length;
    renderLightboxContent(nextIndex);
  }

  function setupLightboxEvents() {
    if (!lightbox) return;

    closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", () => stepLightbox(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => stepLightbox(1));

    lightbox.querySelectorAll("[data-lightbox-close]").forEach((node) => {
      node.addEventListener("click", closeLightbox);
    });

    document.addEventListener("keydown", (event) => {
      if (lightbox.hidden) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepLightbox(1);
      } else if (event.key === "Tab") {
        const focusables = lightbox.querySelectorAll(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  function setupFilters() {
    const buttons = document.querySelectorAll(".filter-btn");
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.getAttribute("data-filter") || "all";
        if (filter === activeFilter) return;

        buttons.forEach((btn) => {
          const active = btn === button;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-pressed", String(active));
        });

        renderWorks(filter);
      });
    });

    const toggleAllBtn = document.getElementById("toggle-all-works");
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener("click", () => {
        showAllWorks = !showAllWorks;
        renderWorks(activeFilter);
      });
    }
  }

  function setupMobileNav() {
    const toggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("primary-nav");
    if (!toggle || !nav) return;

    const closeMenu = () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  function setupCopyEmail() {
    const btn = document.getElementById("copy-email-btn");
    const feedback = document.getElementById("copy-feedback");
    if (!btn || !feedback) return;

    btn.addEventListener("click", async () => {
      const email = data.profile.email;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const temp = document.createElement("textarea");
          temp.value = email;
          temp.setAttribute("readonly", "");
          temp.style.position = "absolute";
          temp.style.left = "-9999px";
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          document.body.removeChild(temp);
        }
        feedback.textContent = `Copied ${email} to clipboard.`;
      } catch (err) {
        feedback.textContent = `Email: ${email}`;
      }
    });
  }

  function setupActiveNavHighlight() {
    const sections = document.querySelectorAll("main section[id]");
    const links = document.querySelectorAll(".nav-link");
    if (!("IntersectionObserver" in window) || !sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          links.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
  }

  renderProfile();
  updateFilterCounts();
  renderWorks("all");
  renderEducation();
  renderTools();
  setupFilters();
  setupLightboxEvents();
  setupMobileNav();
  setupCopyEmail();
  setupActiveNavHighlight();
})();
