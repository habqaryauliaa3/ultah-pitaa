import galleryData from "../content/gallery-data.js";

/* =========================================
   MEMORY GALLERY STATE
========================================= */

let galleryOverlay;
let galleryGrid;

let lightbox;
let lightboxImage;
let lightboxFallback;
let lightboxNumber;
let lightboxDate;
let lightboxCaption;

let previousButton;
let nextButton;

let sortedPhotos = [];
let currentPhotoIndex = 0;

let previousBodyOverflow = "";
// 5.8 — Lightbox transition timer
let lightboxTransitionTimer = null;


/* =========================================
   HELPER FUNCTIONS
========================================= */

// Menghindari HTML injection pada teks dari data.
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


// Format tanggal YYYY-MM-DD menjadi format Indonesia.
function formatDate(dateValue) {
    if (!dateValue) {
        return "DATE NOT SET";
    }

    const date = new Date(`${dateValue}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return "INVALID DATE";
    }

    return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(date);
}


// Menghasilkan nomor dua digit.
function getPhotoNumber(id) {
    return String(id).padStart(2, "0");
}


// Menghasilkan alamat file foto.
function getPhotoPath(photo) {
    return `./assets/images/${photo.src}`;
}


/* =========================================
   SORT PHOTOS BY DATE
========================================= */

function sortPhotosByDate() {
    sortedPhotos = galleryData.photos
        .map((photo, originalIndex) => ({
            ...photo,
            originalIndex
        }))
        .sort((a, b) => {

            const dateA = Date.parse(`${a.date}T00:00:00`);
            const dateB = Date.parse(`${b.date}T00:00:00`);

            const validA = Number.isFinite(dateA);
            const validB = Number.isFinite(dateB);

            // Foto dengan tanggal valid ditampilkan lebih dahulu.
            if (validA && validB) {
                return dateA - dateB;
            }

            if (validA) return -1;
            if (validB) return 1;

            // Jika tanggal belum diisi, pertahankan urutan awal.
            return a.originalIndex - b.originalIndex;
        });
}


/* =========================================
   CREATE GALLERY HTML
========================================= */

function createGalleryHTML() {
    const root = document.createElement("div");

    root.id = "memory-gallery-overlay";
    root.className = "memory-gallery-overlay";
    root.hidden = true;

    root.innerHTML = `
        <section class="memory-gallery-panel">

            <header class="memory-gallery-header">

                <p class="memory-gallery-label">
                    PHOTO ARCHIVE
                </p>

                <h1 class="memory-gallery-title">
                    ${escapeHTML(galleryData.title)}
                </h1>

                <p class="memory-gallery-subtitle">
                    ${escapeHTML(galleryData.subtitle)}
                    • ${galleryData.photos.length} PHOTOGRAPHS
                    • PERSONAL ARCHIVE
                </p>

                <button
                    id="memory-gallery-close"
                    class="memory-gallery-close"
                    type="button"
                    aria-label="Close gallery"
                >
                    &times;
                </button>

            </header>

            <div
                id="memory-gallery-grid"
                class="memory-gallery-grid"
            ></div>

        </section>
    `;

    document.body.appendChild(root);

    return root;
}


/* =========================================
   RENDER PHOTO THUMBNAILS
========================================= */

function renderGallery() {
    galleryGrid.innerHTML = sortedPhotos.map((photo, index) => {

        const number = getPhotoNumber(photo.id);
        
        return `
            <article class="memory-photo-card" style="--memory-photo-delay: ${index * 90}ms;">

                <button
                    class="memory-photo-button"
                    type="button"
                    data-photo-id="${escapeHTML(photo.id)}"
                    aria-label="Open Memory ${number}"
                >

                    <div class="memory-photo-image-wrapper">

                        <img
                            class="memory-photo-image"
                            src="${escapeHTML(getPhotoPath(photo))}"
                            alt="Memory ${number}"
                            loading="lazy"
                        >

                        <div
                            class="memory-photo-fallback"
                            hidden
                        >
                            <span class="memory-photo-fallback-number">
                                MEMORY ${number}
                            </span>

                            <span class="memory-photo-fallback-label">
                                PHOTO UNAVAILABLE
                            </span>

                            <span class="memory-photo-fallback-detail">
                                IMAGE COULD NOT BE LOADED
                            </span>
                        </div>

                    </div>

                </button>

                <div class="memory-photo-info">

                    <div class="memory-photo-meta">

                        <p class="memory-photo-number">
                            MEMORY ${number}
                        </p>

                        <p class="memory-photo-date">
                            ${escapeHTML(formatDate(photo.date))}
                        </p>

                    </div>

                    <p class="memory-photo-caption">
                        ${escapeHTML(photo.caption)}
                    </p>

                </div>

            </article>
        `;
    }).join("");

    // Menangani foto thumbnail yang gagal dimuat.
    const images = galleryGrid.querySelectorAll(
        ".memory-photo-image"
    );

    images.forEach(image => {

        image.addEventListener("error", () => {

            const wrapper = image.closest(
                ".memory-photo-image-wrapper"
            );

            if (!wrapper) return;

            const fallback = wrapper.querySelector(
                ".memory-photo-fallback"
            );

            image.hidden = true;
            fallback.hidden = false;

        });

    });
}


/* =========================================
   LIGHTBOX HTML
========================================= */

function createLightboxHTML() {
    const root = document.createElement("div");

    root.id = "memory-gallery-lightbox";
    root.className = "memory-lightbox";
    root.hidden = true;

    root.innerHTML = `
        <div class="memory-lightbox-content">

            <button
                id="memory-lightbox-close"
                class="memory-lightbox-close"
                type="button"
                aria-label="Close photo"
            >
                &times;
            </button>

            <div class="memory-lightbox-image-wrapper">

                <img
                    id="memory-lightbox-image"
                    class="memory-lightbox-image"
                    alt=""
                >

                <div
                    id="memory-lightbox-fallback"
                    class="memory-lightbox-fallback"
                    hidden
                >
                    <span
                        id="memory-lightbox-fallback-number"
                        class="memory-photo-fallback-number"
                    >
                    </span>

                    <span class="memory-photo-fallback-label">
                        PHOTO UNAVAILABLE
                    </span>

                    <span class="memory-photo-fallback-detail">
                        IMAGE COULD NOT BE LOADED
                    </span>
                </div>

                <div class="memory-lightbox-navigation">

                    <button
                        id="memory-lightbox-previous"
                        class="memory-lightbox-nav"
                        type="button"
                        aria-label="Previous photo"
                    >
                        &#8592;
                    </button>

                    <button
                        id="memory-lightbox-next"
                        class="memory-lightbox-nav"
                        type="button"
                        aria-label="Next photo"
                    >
                        &#8594;
                    </button>

                </div>

            </div>

            
            <div class="memory-lightbox-info">

                <div class="memory-lightbox-meta">

                    <p
                        id="memory-lightbox-number"
                        class="memory-lightbox-number"
                    ></p>

                    <p
                        id="memory-lightbox-date"
                        class="memory-lightbox-date"
                    ></p>

                </div>

                <p
                    id="memory-lightbox-caption"
                    class="memory-lightbox-caption"
                ></p>

            </div>


        </div>
    `;

    document.body.appendChild(root);

    return root;
}

/* =========================================
   OPEN LIGHTBOX
========================================= */

function openLightbox(index, animateChange = false) {
    if (
        index < 0 ||
        index >= sortedPhotos.length
    ) {
        return;
    }

    window.clearTimeout(lightboxTransitionTimer);

    currentPhotoIndex = index;

    const photo = sortedPhotos[currentPhotoIndex];
    const number = getPhotoNumber(photo.id);

    const lightboxContent = lightbox.querySelector(
        ".memory-lightbox-content"
    );

    function updatePhotoContent() {
        lightboxImage.hidden = false;
        lightboxFallback.hidden = true;

        lightboxImage.onload = null;
        lightboxImage.onerror = null;

        lightboxImage.src = "";
        lightboxImage.alt = `Memory ${number}`;

        lightboxNumber.textContent = `MEMORY ${number}`;
        lightboxDate.textContent = formatDate(photo.date);
        lightboxCaption.textContent = photo.caption;

        lightboxImage.onerror = () => {
            lightboxImage.hidden = true;
            lightboxFallback.hidden = false;

            document.getElementById(
                "memory-lightbox-fallback-number"
            ).textContent = `MEMORY ${number}`;
        };

        lightboxImage.onload = () => {
            lightboxImage.hidden = false;
            lightboxFallback.hidden = true;
        };

        lightboxImage.src = getPhotoPath(photo);

        previousButton.disabled = currentPhotoIndex === 0;

        nextButton.disabled =
            currentPhotoIndex === sortedPhotos.length - 1;
    }

    
    // TRANSISI PERGANTIAN FOTO
    if (animateChange && !lightbox.hidden) {

        // Lepaskan aturan animasi pembukaan lightbox.
        // Agar tidak menimpa transisi pergantian foto.
        lightbox.classList.remove("is-opening");

        lightboxContent.classList.add("is-changing");

        // Pastikan browser menerapkan fade-out.
        void lightboxContent.offsetWidth;

        // Timer menjadi pengaman agar navigasi
        // selalu selesai meskipun transitionend tidak terpanggil.
        lightboxTransitionTimer = window.setTimeout(() => {

            updatePhotoContent();

            requestAnimationFrame(() => {

                lightboxContent.classList.remove("is-changing");

                lightboxTransitionTimer = null;

            });

        }, 220);

        return;
    }


    // PEMBUKAAN LIGHTBOX
    lightbox.hidden = false;

    lightbox.classList.remove("is-opening");

    void lightbox.offsetWidth;

    lightbox.classList.add("is-opening");

    lightboxContent.classList.remove("is-changing");

    updatePhotoContent();
}

/* =========================================
   CLOSE LIGHTBOX
========================================= */

function closeLightbox() {
    window.clearTimeout(lightboxTransitionTimer);

    lightboxTransitionTimer = null;

    lightbox.classList.remove("is-opening");

    lightbox.querySelector(
        ".memory-lightbox-content"
    ).classList.remove("is-changing");

    lightbox.hidden = true;

    lightboxImage.onload = null;
    lightboxImage.onerror = null;

    lightboxImage.src = "";
}


/* =========================================
   LIGHTBOX NAVIGATION
========================================= */

function showPreviousPhoto() {
    if (currentPhotoIndex > 0) {
        openLightbox(currentPhotoIndex - 1, true);
    }
}


function showNextPhoto() {
    if (currentPhotoIndex < sortedPhotos.length - 1) {
        openLightbox(currentPhotoIndex + 1, true);
    }
}

/* =========================================
   OPEN AND CLOSE GALLERY
========================================= */

export function openGallery() {
    if (!galleryOverlay) {
        console.error("Memory Gallery has not been initialized.");
        return;
    }

    previousBodyOverflow = document.body.style.overflow;

    galleryOverlay.hidden = false;

    // 5.8 — Reset animasi agar bisa diputar setiap kali dibuka.
    galleryOverlay.classList.remove("is-opening");

    void galleryOverlay.offsetWidth;

    galleryOverlay.classList.add("is-opening");

    document.body.style.overflow = "hidden";
}


function closeGallery() {
    if (!galleryOverlay) return;

    closeLightbox();

    galleryOverlay.hidden = true;

    document.body.style.overflow = previousBodyOverflow;
}


/* =========================================
   INITIALIZE GALLERY
========================================= */

export function initGallery() {

    // Hindari inisialisasi ganda.
    if (galleryOverlay) return;

    if (!galleryData.photos || galleryData.photos.length === 0) {
        console.error("No photos found in gallery-data.js");
        return;
    }

    sortPhotosByDate();

    // Buat elemen galeri.
    galleryOverlay = createGalleryHTML();

    galleryGrid = galleryOverlay.querySelector(
        "#memory-gallery-grid"
    );

    // Render seluruh thumbnail.
    renderGallery();

    // Buat elemen lightbox.
    lightbox = createLightboxHTML();

    lightboxImage = lightbox.querySelector(
        "#memory-lightbox-image"
    );

    lightboxFallback = lightbox.querySelector(
        "#memory-lightbox-fallback"
    );

    lightboxNumber = lightbox.querySelector(
        "#memory-lightbox-number"
    );

    lightboxDate = lightbox.querySelector(
        "#memory-lightbox-date"
    );

    lightboxCaption = lightbox.querySelector(
        "#memory-lightbox-caption"
    );

    previousButton = lightbox.querySelector(
        "#memory-lightbox-previous"
    );

    nextButton = lightbox.querySelector(
        "#memory-lightbox-next"
    );


    /* CLOSE GALLERY */

    galleryOverlay.querySelector(
        "#memory-gallery-close"
    ).addEventListener("click", closeGallery);


    /* OPEN PHOTO */

    galleryGrid.addEventListener("click", event => {

        const photoButton = event.target.closest(
            "[data-photo-id]"
        );

        if (!photoButton) return;

        const photoId = Number(photoButton.dataset.photoId);

        const photoIndex = sortedPhotos.findIndex(
            photo => Number(photo.id) === photoId
        );

        if (photoIndex !== -1) {
            openLightbox(photoIndex);
        }

    });


    /* CLOSE LIGHTBOX */

    lightbox.querySelector(
        "#memory-lightbox-close"
    ).addEventListener("click", closeLightbox);


    // Klik area gelap di luar foto.
    lightbox.addEventListener("click", event => {

        if (event.target === lightbox) {
            closeLightbox();
        }

    });


    /* LIGHTBOX NAVIGATION */

    previousButton.addEventListener(
        "click",
        showPreviousPhoto
    );

    nextButton.addEventListener(
        "click",
        showNextPhoto
    );


    /* KEYBOARD CONTROLS */

    document.addEventListener("keydown", event => {

        if (galleryOverlay.hidden) return;

        // Escape: tutup lightbox dahulu,
        // lalu tutup galeri jika lightbox sudah tertutup.
        if (event.key === "Escape") {

            if (!lightbox.hidden) {
                closeLightbox();
            } else {
                closeGallery();
            }

            return;
        }

        // Navigasi keyboard hanya saat lightbox terbuka.
        if (!lightbox.hidden) {

            if (event.key === "ArrowLeft") {
                showPreviousPhoto();
            }

            if (event.key === "ArrowRight") {
                showNextPhoto();
            }

        }

    });


    console.log("Memory Gallery initialized.");
}