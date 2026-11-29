import thingsToShare from "../content/things-to-share.js";
import { playPaperSound } from "./sound.js";

/* ===================================
   THINGS TO SHARE
=================================== */

export function initThingsToShare() {
    const overlay = document.getElementById(
        "things-to-share-overlay"
    );

    const closeButton = document.getElementById(
        "things-to-share-close"
    );

    const galleryGrid = document.getElementById(
        "things-to-share-grid"
    );

    const photoCount = document.getElementById(
        "things-to-share-count"
    );

    const lightbox = document.getElementById(
        "things-to-share-lightbox"
    );

    const lightboxImage = document.getElementById(
        "things-to-share-lightbox-image"
    );

    const lightboxFallback = document.getElementById(
        "things-to-share-lightbox-fallback"
    );

    const fallbackFilename = document.getElementById(
        "things-to-share-fallback-filename"
    );

    const photoNumber = document.getElementById(
        "things-to-share-photo-number"
    );

    const photoDate = document.getElementById(
        "things-to-share-photo-date"
    );

    const photoLocation = document.getElementById(
        "things-to-share-photo-location"
    );

    const photoCaption = document.getElementById(
        "things-to-share-photo-caption"
    );

    const previousButton = document.getElementById(
        "things-to-share-previous"
    );

    const nextButton = document.getElementById(
        "things-to-share-next"
    );

    const lightboxClose = document.getElementById(
        "things-to-share-lightbox-close"
    );

    if (
        !overlay ||
        !closeButton ||
        !galleryGrid ||
        !lightbox ||
        !lightboxImage
    ) {
        console.error(
            "Things to Share elements were not found."
        );
        return;
    }

    let currentPhotoIndex = 0;
    let previousBodyOverflow = "";

    // 5.8.4 — Photo transition state
    let photoTransitionAnimation = null;
    let photoTransitionToken = 0;

    const photos = thingsToShare.photos;

    /* ===================================
    PHOTO NUMBER
    =================================== */

    function getPhotoNumber(index) {
        return String(index + 1).padStart(2, "0");
    }


    /* ===================================
    DATE FORMATTER
    =================================== */

    function formatPhotoDate(dateString) {

        if (!dateString) {
            return "";
        }

        const months = [
            "Januari",
            "Februari",
            "Maret",
            "April",
            "Mei",
            "Juni",
            "Juli",
            "Agustus",
            "September",
            "Oktober",
            "November",
            "Desember"
        ];

        const [year, month, day] = dateString.split("-");

        const monthIndex = Number(month) - 1;

        if (
            !year ||
            !day ||
            monthIndex < 0 ||
            monthIndex > 11 ||
            !Number.isInteger(Number(day)) ||
            Number(day) < 1 ||
            Number(day) > 31
        ) {
            console.warn("Invalid photo date:", dateString);
            return dateString;
        }

        return `${Number(day)} ${months[monthIndex]} ${year}`;
    }

    /* ===================================
       IMAGE FALLBACK
    =================================== */

    function createImageFallback(filename) {
        const fallback = document.createElement("div");

        fallback.className = "things-to-share-card-fallback";

        const title = document.createElement("strong");
        title.textContent = "Image unavailable";

        const file = document.createElement("span");
        file.textContent = filename;

        fallback.append(title, file);

        return fallback;
    }

    /* ===================================
       RENDER GALLERY
    =================================== */

    function renderGallery() {
        galleryGrid.innerHTML = "";

        photoCount.textContent =
            `${photos.length} PHOTOS`;

        if (photos.length === 0) {
            const emptyMessage = document.createElement("p");

            emptyMessage.className =
                "things-to-share-empty";

            emptyMessage.textContent =
                "The collection is waiting for its first little moment.";

            galleryGrid.appendChild(emptyMessage);
            return;
        }

        photos.forEach((photo, index) => {
            const card = document.createElement("button");

            card.type = "button";
            card.className = "things-to-share-card";

            card.style.setProperty(
                "--things-to-share-delay",
                `${index * 90}ms`
            );

            card.setAttribute(
                "aria-label",
                `Open photo ${getPhotoNumber(index)}`
            );

            const imageWrapper = document.createElement("div");

            imageWrapper.className =
                "things-to-share-card-image";

            const image = document.createElement("img");

            image.src =
                `./assets/images/${photo.filename}`;

            image.alt = photo.caption || `Photo ${index + 1}`;

            image.loading = "lazy";

            image.addEventListener("error", () => {
                image.hidden = true;

                if (!imageWrapper.querySelector(
                    ".things-to-share-card-fallback"
                )) {
                    imageWrapper.appendChild(
                        createImageFallback(photo.filename)
                    );
                }
            });

            imageWrapper.appendChild(image);

            const info = document.createElement("div");

            info.className = "things-to-share-card-info";

            const number = document.createElement("span");

            number.className = "things-to-share-card-number";

            number.textContent =
                `PHOTO ${getPhotoNumber(index)}`;

            const date = document.createElement("span");

            date.className = "things-to-share-card-date";

            date.textContent = formatPhotoDate(photo.date);

            const caption = document.createElement("p");

            caption.className = "things-to-share-card-caption";

            caption.textContent = photo.caption || "";

            info.append(number);

            if (photo.date) {
                info.append(date);
            }

            if (photo.caption) {
                info.append(caption);
            }

            card.append(imageWrapper, info);

            card.addEventListener("click", () => {
                openLightbox(index);
            });

            galleryGrid.appendChild(card);
        });
    }

    /* ===================================
       OPEN DOCUMENT
    =================================== */

    function openDocument() {
        previousBodyOverflow = document.body.style.overflow;

        playPaperSound();

        renderGallery();

        // Tampilkan overlay.
        overlay.hidden = false;
        overlay.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        overlay.scrollTop = 0;

        // Reset animasi agar bisa diputar setiap kali dibuka.
        overlay.classList.remove("is-opening");

        // Paksa browser menerapkan kondisi awal animasi.
        void overlay.offsetWidth;

        // Jalankan animasi pembukaan.
        overlay.classList.add("is-opening");

        closeButton.focus();
    }

    /* ===================================
       CLOSE DOCUMENT
    =================================== */

    function closeDocument() {
        if (!lightbox.hidden) {
            closeLightbox();
        }

        // Kembalikan fokus ke tombol File 09
        const shareButton = document.querySelector(
            '[data-share="things-to-share"]'
        );

        if (shareButton) {
            shareButton.focus();
        }

        // Sembunyikan overlay setelah fokus dipindahkan
        overlay.setAttribute("aria-hidden", "true");
        overlay.hidden = true;

        document.body.style.overflow =
            previousBodyOverflow;
    }

    /* ===================================
    UPDATE LIGHTBOX CONTENT
    =================================== */

    function updateLightboxContent(index) {
        currentPhotoIndex = index;

        const photo = photos[currentPhotoIndex];

        const number = getPhotoNumber(currentPhotoIndex);

        lightboxImage.hidden = false;
        lightboxFallback.hidden = true;

        lightboxImage.src =
            `./assets/images/${photo.filename}`;

        lightboxImage.alt =
            photo.caption || `Photo ${number}`;

        photoNumber.textContent = `PHOTO ${number}`;

        photoDate.textContent = formatPhotoDate(photo.date);

        photoLocation.textContent = photo.location
            ? `LOCATION · ${photo.location}`
            : "";

        photoCaption.textContent = photo.caption || "";

        updateNavigation();
    }


    /* ===================================
    OPEN LIGHTBOX
    =================================== */

    function openLightbox(index) {
        if (
            index < 0 ||
            index >= photos.length
        ) {
            return;
        }

        // Batalkan transisi sebelumnya jika masih berjalan.
        photoTransitionToken++;

        if (photoTransitionAnimation) {
            photoTransitionAnimation.cancel();
            photoTransitionAnimation = null;
        }

        // Isi konten foto.
        updateLightboxContent(index);

        // Tampilkan lightbox.
        lightbox.hidden = false;
        lightbox.setAttribute("aria-hidden", "false");

        // Reset animasi pembukaan.
        lightbox.classList.remove("is-opening");

        void lightbox.offsetWidth;

        // Jalankan animasi pembukaan.
        lightbox.classList.add("is-opening");

        lightboxClose.focus();
    }

    /* ===================================
    5.8.4 — PHOTO CHANGE TRANSITION
    =================================== */

    async function changeLightboxPhoto(index) {
        if (
            index < 0 ||
            index >= photos.length ||
            lightbox.hidden
        ) {
            return;
        }

        const figure = lightbox.querySelector(
            ".things-to-share-lightbox-figure"
        );

        if (!figure) return;

        // Tandai transisi terbaru.
        const transitionToken = ++photoTransitionToken;

        // Batalkan animasi sebelumnya jika ada.
        if (photoTransitionAnimation) {
            photoTransitionAnimation.cancel();
            photoTransitionAnimation = null;
        }

        // Lepaskan animasi pembukaan agar tidak bertabrakan
        // dengan animasi pergantian foto.
        lightbox.classList.remove("is-opening");

        // FADE OUT
        const fadeOut = figure.animate(
            [
                {
                    opacity: 1,
                    transform: "translateY(0) scale(1)"
                },
                {
                    opacity: 0,
                    transform: "translateY(8px) scale(0.985)"
                }
            ],
            {
                duration: 160,
                easing: "ease",
                fill: "forwards"
            }
        );

        photoTransitionAnimation = fadeOut;

        try {
            await fadeOut.finished;
        } catch {
            return;
        }

        // Abaikan transisi lama jika sudah ada klik baru.
        if (transitionToken !== photoTransitionToken) {
            return;
        }

        // Ganti foto dan seluruh metadata.
        updateLightboxContent(index);

        // FADE IN
        const fadeIn = figure.animate(
            [
                {
                    opacity: 0,
                    transform: "translateY(8px) scale(0.985)"
                },
                {
                    opacity: 1,
                    transform: "translateY(0) scale(1)"
                }
            ],
            {
                duration: 220,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                fill: "forwards"
            }
        );

        photoTransitionAnimation = fadeIn;

        try {
            await fadeIn.finished;
        } catch {
            return;
        }

        if (transitionToken === photoTransitionToken) {
            fadeIn.cancel();
            photoTransitionAnimation = null;
        }
    }

    /* ===================================
       IMAGE ERROR IN LIGHTBOX
    =================================== */

    lightboxImage.addEventListener("error", () => {
        lightboxImage.hidden = true;
        lightboxFallback.hidden = false;

        fallbackFilename.textContent =
            photos[currentPhotoIndex]?.filename || "";
    });

    lightboxImage.addEventListener("load", () => {
        lightboxImage.hidden = false;
        lightboxFallback.hidden = true;
    });

    /* ===================================
    CLOSE LIGHTBOX
    =================================== */

    function closeLightbox() {

        // Batalkan seluruh transisi yang masih berjalan.
        photoTransitionToken++;

        if (photoTransitionAnimation) {
            photoTransitionAnimation.cancel();
            photoTransitionAnimation = null;
        }

        lightbox.classList.remove("is-opening");

        lightbox.hidden = true;
        lightbox.setAttribute("aria-hidden", "true");

        lightboxImage.src = "";
        lightboxImage.alt = "";

        lightboxFallback.hidden = true;

        // Kembalikan fokus ke foto yang sebelumnya dibuka.
        const photoButton = galleryGrid.children[currentPhotoIndex];

        if (photoButton) {
            photoButton.focus();
        }
    }

    /* ===================================
       NAVIGATION
    =================================== */

    function updateNavigation() {
        previousButton.disabled =
            currentPhotoIndex <= 0;

        nextButton.disabled =
            currentPhotoIndex >= photos.length - 1;
    }

    /* ===================================
    NAVIGATION
    =================================== */

    function updateNavigation() {
        previousButton.disabled =
            currentPhotoIndex <= 0;

        nextButton.disabled =
            currentPhotoIndex >= photos.length - 1;
    }


    function showPrevious() {
        if (currentPhotoIndex <= 0) return;

        changeLightboxPhoto(currentPhotoIndex - 1);
    }


    function showNext() {
        if (currentPhotoIndex >= photos.length - 1) return;

        changeLightboxPhoto(currentPhotoIndex + 1);
    }

    /* ===================================
       EVENT LISTENERS
    =================================== */

    document
        .querySelectorAll("[data-share='things-to-share']")
        .forEach(node => {
            node.addEventListener("click", openDocument);
        });

    closeButton.addEventListener("click", closeDocument);

    lightboxClose.addEventListener(
        "click",
        closeLightbox
    );

    previousButton.addEventListener(
        "click",
        showPrevious
    );

    nextButton.addEventListener(
        "click",
        showNext
    );

    lightbox.addEventListener("click", event => {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            if (!lightbox.hidden) {
                closeLightbox();
            } else if (!overlay.hidden) {
                closeDocument();
            }
        }

        if (!lightbox.hidden) {
            if (event.key === "ArrowLeft") {
                showPrevious();
            }

            if (event.key === "ArrowRight") {
                showNext();
            }
        }
    });
}
