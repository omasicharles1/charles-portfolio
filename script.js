/* ==========================================================================
   0. OWNER SETTINGS — UPDATE YOUR CONTACT & SOCIAL LINKS HERE
   Keep this block near the top so your details are easy to find later.
   ========================================================================== */
const PORTFOLIO_SETTINGS = {
  email: "omasicharles1@gmail.com",
  phone: "+2349162989568",
  whatsapp: "https://wa.me/2349162989568",
  location: "FUTO Road, Owerri, Imo State, Nigeria",
  social: {
    github: "https://github.com/",       // Replace with your profile URL when created
    linkedin: "https://www.linkedin.com/" // Replace with your profile URL when created
  }
};

(function applyPortfolioSettings() {
  document.querySelectorAll("[data-contact-email]").forEach((link) => {
    link.href = `mailto:${PORTFOLIO_SETTINGS.email}`;
    link.textContent = PORTFOLIO_SETTINGS.email;
  });

  const copyButton = document.getElementById("copyEmailBtn");
  if (copyButton) copyButton.dataset.email = PORTFOLIO_SETTINGS.email;

  document.querySelectorAll("[data-social]").forEach((link) => {
    const key = link.dataset.social;
    if (key === "whatsapp") link.href = PORTFOLIO_SETTINGS.whatsapp;
    else if (PORTFOLIO_SETTINGS.social[key]) link.href = PORTFOLIO_SETTINGS.social[key];
  });
})();

/* ==========================================================================
   1. CANVAS BACKGROUND ANIMATION (PRESERVED & OPTIMIZED)
   ========================================================================== */
(function initCanvasBackground() {
  const canvas = document.getElementById("background-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let W = 0;
  let H = 0;
  let lastWidth = 0;
  let balls = [];
  let lastTime = 0;
  let rafId = null;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const COUNT = window.innerWidth <= 480 ? 12 : window.innerWidth <= 768 ? 18 : 24;
  // Fixed typo from original ("0.8l45" -> "0.45") while preserving beige, gold & grey palette
  const COLORS = [
    "rgba(185, 151, 91, 0.45)",
    "rgba(17, 17, 17, 0.45)",
    "rgba(185, 151, 91, 0.75)",
    "rgba(120, 120, 120, 0.60)",
    "rgba(138, 109, 58, 0.30)",
    "rgba(220, 210, 190, 0.70)"
  ];

  function getScale() {
    const w = window.innerWidth;
    if (w <= 480) return 1;
    if (w <= 768) return 1.8;
    if (w <= 1100) return 2.6;
    if (w <= 1440) return 3.2;
    return 3.8;
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Only reset positions when width changes (prevents mobile URL-bar scroll resets)
    if (W !== lastWidth) {
      lastWidth = W;
      initBalls();
    } else {
      for (const b of balls) {
        b.x = Math.min(Math.max(b.r, b.x), Math.max(b.r, W - b.r));
        b.y = Math.min(Math.max(b.r, b.y), Math.max(b.r, H - b.r));
      }
    }

    if (prefersReducedMotion.matches) {
      drawStaticFrame();
    }
  }

  function initBalls() {
    const scale = getScale();
    balls = [];

    for (let i = 0; i < COUNT; i++) {
      const rawR = (10 + Math.random() * 32) * scale;
      const r = Math.min(rawR, Math.min(W, H) / 4);

      // Speed in pixels per second (~0.15 - 0.30 px/frame at 60fps)
      const speed = 9 + Math.random() * 9;
      const angle = Math.random() * Math.PI * 2;

      let x = r;
      let y = r;
      for (let attempt = 0; attempt < 40; attempt++) {
        const candidateX = r + Math.random() * Math.max(1, W - r * 2);
        const candidateY = r + Math.random() * Math.max(1, H - r * 2);
        const overlaps = balls.some(
          (other) => Math.hypot(candidateX - other.x, candidateY - other.y) < r + other.r + 4
        );
        x = candidateX;
        y = candidateY;
        if (!overlaps) break;
      }

      balls.push({
        x,
        y,
        r,
        speed,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      });
    }
  }

  function keepConstantSpeed(b) {
    const current = Math.hypot(b.vx, b.vy);
    if (current === 0) {
      b.vx = b.speed;
      b.vy = 0;
      return;
    }
    const ratio = b.speed / current;
    b.vx *= ratio;
    b.vy *= ratio;
  }

  function resolveCollisions() {
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i];
          const b = balls[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.r + b.r;

          if (dist < minDist) {
            const nx = dist === 0 ? 1 : dx / dist;
            const ny = dist === 0 ? 0 : dy / dist;

            const overlap = (minDist - dist) * 0.5 + 0.5;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const m1 = a.r * a.r;
            const m2 = b.r * b.r;

            const v1n = a.vx * nx + a.vy * ny;
            const v2n = b.vx * nx + b.vy * ny;

            if (v2n - v1n < 0) {
              const newV1n = (v1n * (m1 - m2) + 2 * m2 * v2n) / (m1 + m2);
              const newV2n = (v2n * (m2 - m1) + 2 * m1 * v1n) / (m1 + m2);

              const v1tX = a.vx - v1n * nx;
              const v1tY = a.vy - v1n * ny;
              const v2tX = b.vx - v2n * nx;
              const v2tY = b.vy - v2n * ny;

              a.vx = v1tX + newV1n * nx;
              a.vy = v1tY + newV1n * ny;
              b.vx = v2tX + newV2n * nx;
              b.vy = v2tY + newV2n * ny;

              keepConstantSpeed(a);
              keepConstantSpeed(b);
            }
          }
        }
      }
    }
  }

  function drawStaticFrame() {
    ctx.clearRect(0, 0, W, H);
    for (const b of balls) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.fill();
    }
  }

  function animate(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;

    ctx.clearRect(0, 0, W, H);
    resolveCollisions();

    for (const b of balls) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.x - b.r < 0) {
        b.x = b.r;
        b.vx = Math.abs(b.vx);
      } else if (b.x + b.r > W) {
        b.x = W - b.r;
        b.vx = -Math.abs(b.vx);
      }

      if (b.y - b.r < 0) {
        b.y = b.r;
        b.vy = Math.abs(b.vy);
      } else if (b.y + b.r > H) {
        b.y = H - b.r;
        b.vy = -Math.abs(b.vy);
      }

      keepConstantSpeed(b);

      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.fill();
    }

    rafId = requestAnimationFrame(animate);
  }

  function startAnimation() {
    if (prefersReducedMotion.matches || rafId !== null) return;
    lastTime = 0;
    rafId = requestAnimationFrame(animate);
  }

  function stopAnimation() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  // Pause animation when browser tab is hidden to save battery & CPU
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAnimation();
    } else {
      startAnimation();
    }
  });

  prefersReducedMotion.addEventListener("change", () => {
    if (prefersReducedMotion.matches) {
      stopAnimation();
      drawStaticFrame();
    } else {
      startAnimation();
    }
  });

  window.addEventListener("resize", resize);
  resize();
  startAnimation();
})();

/* ==========================================================================
   2. FLOATING DOCK NAVIGATION & SCROLL SYNCHRONIZATION
   ========================================================================== */
(function initFloatingDock() {
  const dockButtons = Array.from(document.querySelectorAll(".dock-btn"));
  const sections = Array.from(document.querySelectorAll("section[data-section]"));
  if (!dockButtons.length || !sections.length) return;

  let isProgrammaticScroll = false;
  let scrollUnlockTimer = null;

  function setActiveButton(targetId) {
    dockButtons.forEach((btn) => {
      const isMatch = btn.getAttribute("data-target") === targetId;
      btn.classList.toggle("is-active", isMatch);
      if (isMatch) {
        btn.setAttribute("aria-current", "true");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
  }

  // Click handler: Smoothly scroll to section & immediately expand active button
  dockButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const targetSection = document.getElementById(targetId);
      if (!targetSection) return;

      isProgrammaticScroll = true;
      clearTimeout(scrollUnlockTimer);
      setActiveButton(targetId);

      targetSection.scrollIntoView({ behavior: "smooth", block: "start" });

      // Release scroll-sync lock after smooth scroll finishes
      scrollUnlockTimer = setTimeout(() => {
        isProgrammaticScroll = false;
      }, 800);
    });
  });

  // Unlock early if the user manually touches or wheels during a click-scroll
  const cancelProgrammaticLock = () => {
    if (isProgrammaticScroll) {
      isProgrammaticScroll = false;
      clearTimeout(scrollUnlockTimer);
    }
  };
  window.addEventListener("wheel", cancelProgrammaticLock, { passive: true });
  window.addEventListener("touchstart", cancelProgrammaticLock, { passive: true });

  // Intersection Observer to detect the section currently in view
  const observerOptions = {
    root: null,
    rootMargin: "-35% 0px -45% 0px",
    threshold: 0
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    if (isProgrammaticScroll) return;

    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("data-section");
        setActiveButton(id);
      }
    });
  }, observerOptions);

  sections.forEach((sec) => sectionObserver.observe(sec));

  // Edge fallback for top of page & bottom of page
  window.addEventListener(
    "scroll",
    () => {
      if (isProgrammaticScroll) return;

      const scrollTop = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

      if (scrollTop < 120) {
        setActiveButton("home");
      } else if (maxScroll - scrollTop < 80) {
        setActiveButton("contact");
      }
    },
    { passive: true }
  );
})();

/* ==========================================================================
   3. INTERACTIVE SKILLS SHOWCASE (ABOUT SECTION)
   ========================================================================== */
(function initSkillsShowcase() {
  const tabs = document.querySelectorAll(".skill-tab");
  const container = document.getElementById("skillPillsContainer");
  const badgeEl = document.getElementById("inspectorBadge");
  const tagEl = document.getElementById("inspectorTag");
  const titleEl = document.getElementById("inspectorTitle");
  const descEl = document.getElementById("inspectorDesc");

  if (!tabs.length || !container) return;

  const SKILL_DATA = {
    technical: {
      label: "Technical Skill",
      items: [
        {
          name: "HTML5",
          tag: "Core Markup",
          title: "HTML5 & Semantic Architecture",
          desc: "Building clean, accessible document structures that prioritize screen-reader clarity, SEO, and maintainable layouts."
        },
        {
          name: "CSS3 & Grid",
          tag: "Layout & Motion",
          title: "Modern CSS3, Grid & Fluid Design",
          desc: "Crafting responsive compositions with CSS Grid, Flexbox, clamp(), liquid-glass surfaces, and purposeful micro-interactions."
        },
        {
          name: "JavaScript",
          tag: "Interactivity",
          title: "Vanilla JavaScript & Browser APIs",
          desc: "Writing lightweight, dependency-free logic using Canvas, Intersection Observer, and clean DOM state management."
        },
        {
          name: "Responsive Web",
          tag: "Multi-Device",
          title: "Mobile-First & Cross-Screen Craft",
          desc: "Ensuring interfaces feel native across compact phones, tablets, laptops, and large monitors with zero layout breakage."
        }
      ]
    },
    creative: {
      label: "Creative Skill",
      items: [
        {
          name: "UI/UX Design",
          tag: "Digital Products",
          title: "User Interface & Experience Design",
          desc: "Designing intuitive flows, clear visual hierarchies, and interactive states that guide users effortlessly."
        },
        {
          name: "Graphic Design",
          tag: "Visual Systems",
          title: "Brand Visuals & Composition",
          desc: "Translating ideas into cohesive graphic assets, posters, packaging concepts, and memorable brand identities."
        },
        {
          name: "Typography",
          tag: "Editorial Voice",
          title: "Expressive Type Pairing & Grid",
          desc: "Balancing display character with effortless readability through intentional scale, spacing, and contrast."
        },
        {
          name: "Color & Art Direction",
          tag: "Aesthetics",
          title: "Tactile Palettes & Visual Tone",
          desc: "Curating restrained, sophisticated color systems that give every digital or print piece a distinct personality."
        }
      ]
    },
    workflow: {
      label: "Hybrid Approach",
      items: [
        {
          name: "Design to Code",
          tag: "Zero Friction",
          title: "Seamless Visual-to-Browser Execution",
          desc: "Because I both design and build, subtle spacing, motion timing, and visual details survive the transition into live code."
        },
        {
          name: "Performance First",
          tag: "Optimization",
          title: "Lightweight & Responsive Execution",
          desc: "Optimizing animations, lazy-loading imagery, and respecting reduced-motion preferences for smooth real-world speed."
        },
        {
          name: "Visual Storytelling",
          tag: "Identity",
          title: "Cohesive Brand Presence",
          desc: "Connecting graphic design language directly into web interfaces so a brand feels unified across every touchpoint."
        }
      ]
    }
  };

  function updateInspector(groupLabel, skill) {
    badgeEl.textContent = groupLabel;
    tagEl.textContent = skill.tag;
    titleEl.textContent = skill.title;
    descEl.textContent = skill.desc;
  }

  function renderGroup(groupKey) {
    const group = SKILL_DATA[groupKey];
    if (!group) return;

    container.innerHTML = "";

    group.items.forEach((skill, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "skill-pill" + (idx === 0 ? " is-selected" : "");
      btn.textContent = skill.name;

      btn.addEventListener("click", () => {
        container.querySelectorAll(".skill-pill").forEach((p) => p.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        updateInspector(group.label, skill);
      });

      container.appendChild(btn);
    });

    updateInspector(group.label, group.items[0]);
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      renderGroup(tab.getAttribute("data-skill-group"));
    });
  });

  renderGroup("technical");
})();

/* ==========================================================================
   4. PROJECT GALLERY FILTERING
   ========================================================================== */
(function initProjectFilter() {
  const filterButtons = document.querySelectorAll(".filter-pill");
  const projects = document.querySelectorAll(".project-item");
  if (!filterButtons.length || !projects.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      const filter = btn.getAttribute("data-filter");

      projects.forEach((card) => {
        const category = card.getAttribute("data-category");
        const shouldShow = filter === "all" || category === filter;
        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });
})();

/* ==========================================================================
   5. CONTACT FORM VALIDATION & EMAIL COPY
   ========================================================================== */
(function initContactSection() {
  const copyBtn = document.getElementById("copyEmailBtn");
  const copyBtnText = document.getElementById("copyBtnText");

  if (copyBtn && copyBtnText) {
    copyBtn.addEventListener("click", () => {
      const email = copyBtn.getAttribute("data-email");
      if (!navigator.clipboard) {
        copyBtnText.textContent = email;
        return;
      }
      navigator.clipboard.writeText(email).then(() => {
        copyBtnText.textContent = "Copied!";
        setTimeout(() => {
          copyBtnText.textContent = "Copy";
        }, 2200);
      });
    });
  }

  const form = document.getElementById("contactForm");
  if (!form) return;

  const nameInput = document.getElementById("contactName");
  const emailInput = document.getElementById("contactEmail");
  const messageInput = document.getElementById("contactMessage");

  const nameError = document.getElementById("nameError");
  const emailError = document.getElementById("emailError");
  const messageError = document.getElementById("messageError");
  const formStatus = document.getElementById("formStatus");

  function clearErrors() {
    nameError.textContent = "";
    emailError.textContent = "";
    messageError.textContent = "";
    formStatus.textContent = "";
    formStatus.classList.remove("is-valid");
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors();

    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const messageVal = messageInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    let isValid = true;

    if (nameVal.length < 2) {
      nameError.textContent = "Please enter your name (at least 2 characters).";
      isValid = false;
    }

    if (!emailPattern.test(emailVal)) {
      emailError.textContent = "Please enter a valid email address.";
      isValid = false;
    }

    if (messageVal.length < 10) {
      messageError.textContent = "Please include a short message (at least 10 characters).";
      isValid = false;
    }

    if (!isValid) {
      formStatus.textContent = "Please review the highlighted fields above.";
      return;
    }

    // Honest static-site behavior: open user's mail client with pre-filled details
    formStatus.classList.add("is-valid");
    formStatus.textContent =
      "Details validated. Opening your email app so you can send this message directly (no backend server is connected yet).";

    const subject = encodeURIComponent(`Portfolio Inquiry from ${nameVal}`);
    const body = encodeURIComponent(`Name: ${nameVal}\nEmail: ${emailVal}\n\nMessage:\n${messageVal}`);
    window.location.href = `mailto:${PORTFOLIO_SETTINGS.email}?subject=${subject}&body=${body}`;
  });
})();

/* ==========================================================================
   6. SECTION & ELEMENT REVEAL ANIMATIONS
   ========================================================================== */
(function initRevealAnimations() {
  const revealItems = document.querySelectorAll(".reveal-item");
  if (!revealItems.length) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealItems.forEach((el) => revealObserver.observe(el));

  // Set current copyright year dynamically
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();
