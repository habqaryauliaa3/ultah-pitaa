
/* =========================================
   THE CASE FILE: DESVITA
   BEGINNING TIMELINE SCROLL
========================================= */

let activeObserver = null;
let activeOverlay = null;
let activeScrollHandler = null;
let activeResizeHandler = null;

/* =========================================
   5.6 — UPDATE TIMELINE LINE
========================================= */

function updateTimelineLineProgress(overlay) {
    const timeline = overlay.querySelector(
        ".document-timeline"
    );

    if (!timeline) return;

    // Jika pengguna memilih reduced motion,
    // tampilkan garis secara utuh tanpa animasi.
    const prefersReducedMotion =
        window.matchMedia &&
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

    if (prefersReducedMotion) {
        timeline.style.setProperty(
            "--timeline-progress",
            "1"
        );

        return;
    }

    const overlayRect = overlay.getBoundingClientRect();
    const timelineRect = timeline.getBoundingClientRect();

    const timelineHeight = timelineRect.height;

    if (timelineHeight <= 0) return;

    // Titik pemicu berada pada 72% tinggi area baca.
    const triggerPosition = overlay.clientHeight * 0.72;

    const timelineTop =
        timelineRect.top - overlayRect.top;

    // Hitung seberapa jauh timeline sudah dilewati.
    let progress =
        (triggerPosition - timelineTop) / timelineHeight;

    progress = Math.max(0, Math.min(1, progress));

    timeline.style.setProperty(
        "--timeline-progress",
        String(progress)
    );
}

/* =========================================
   UPDATE READING PROGRESS
========================================= */

function updateReadingProgress(overlay) {
  const fill = overlay.querySelector(
    ".beginning-progress-fill"
  );

  const label = overlay.querySelector(
    ".beginning-progress-label"
  );

  const track = overlay.querySelector(
    ".beginning-progress-track"
  );

  if (!fill || !label || !track) return;

  const maximumScroll =
    overlay.scrollHeight - overlay.clientHeight;

  let progress = 0;

  if (maximumScroll > 0) {
    progress = Math.round(
      (overlay.scrollTop / maximumScroll) * 100
    );
  }

  progress = Math.max(0, Math.min(100, progress));

  fill.style.width = `${progress}%`;
  label.textContent = `${progress}%`;

  track.setAttribute(
    "aria-valuenow",
    String(progress)
  );

  updateTimelineLineProgress(overlay);
}

  // Update animasi garis timeline 5.6


/* =========================================
   CLEANUP PREVIOUS SCROLL SYSTEM
========================================= */

export function destroyBeginningScroll() {
  if (activeObserver) {
    activeObserver.disconnect();
    activeObserver = null;
  }

  if (activeOverlay && activeScrollHandler) {
    activeOverlay.removeEventListener(
      "scroll",
      activeScrollHandler
    );
  }

  if (activeResizeHandler) {
    window.removeEventListener(
      "resize",
      activeResizeHandler
    );
  }

  activeOverlay = null;
  activeScrollHandler = null;
  activeResizeHandler = null;
}


/* =========================================
   GENERAL DOCUMENT SCROLL REVEAL — 5.2
========================================= */

export function initDocumentReveal(overlay) {
    if (!overlay) {
        console.error("Document reveal overlay was not found.");
        return;
    }

    destroyBeginningScroll();

    activeOverlay = overlay;

    const revealElements = overlay.querySelectorAll(
        ".document-content > *, " +
        ".document-content p, " +
        ".document-content img"
    );

    revealElements.forEach(element => {
        element.classList.add("scroll-reveal");
    });

    if ("IntersectionObserver" in window) {
        activeObserver = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-revealed");
                        entry.target.classList.add("is-visible");

                        activeObserver.unobserve(entry.target);
                    }
                });
            },
            {
                root: overlay,
                threshold: 0.1,
                rootMargin: "0px 0px -35px 0px"
            }
        );

        revealElements.forEach(element => {
            activeObserver.observe(element);
        });
    } else {
        revealElements.forEach(element => {
            element.classList.add("is-revealed");
            element.classList.add("is-visible");
        });
    }
}


/* =========================================
   INITIALIZE BEGINNING TIMELINE
========================================= */

export function initBeginningScroll(overlay) {
  if (!overlay) {
    console.error(
      "Beginning timeline overlay was not found."
    );
    return;
  }

  destroyBeginningScroll();

  activeOverlay = overlay;

  const revealElements = overlay.querySelectorAll(
    "[data-reveal]"
  );

  // Scroll reveal
  if ("IntersectionObserver" in window) {
    activeObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");

            activeObserver.unobserve(entry.target);
          }
        });
      },
      {
        root: overlay,
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    revealElements.forEach(element => {
      activeObserver.observe(element);
    });
  } else {
    revealElements.forEach(element => {
      element.classList.add("is-visible");
    });
  }

  // Reading progress
  activeScrollHandler = () => {
    updateReadingProgress(overlay);
  };

  overlay.addEventListener(
    "scroll",
    activeScrollHandler,
    { passive: true }
  );

  activeResizeHandler = () => {
    updateReadingProgress(overlay);
  };

  window.addEventListener(
    "resize",
    activeResizeHandler
  );

  // Set initial progress
  updateReadingProgress(overlay);
}
