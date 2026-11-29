
import myNotes from "../content/my-notes.js";
import finalNote from "../content/final-note.js";

/* ===================================
   BOOK DATA
=================================== */

const books = {
    "My Notes": myNotes,
    "The Final Note": finalNote
};

/* ===================================
   BOOK ELEMENTS
=================================== */

let overlay;
let bookStage;
let cover;
let reader;
let page;
let pageNumber;
let totalPages;
let previousButton;
let nextButton;
let openButton;
let closeButton;
let bookTitle;
let bookSubtitle;
let coverLabel;

let currentBook = null;
let currentPage = 0;
let isAnimating = false;

let touchStartX = 0;
let touchStartY = 0;
let activeAudio = null;


const FLIP_DURATION = 480;
const COVER_OPEN_DURATION = 750;
const COVER_CLOSE_DURATION = 650;
const READER_CLOSE_DURATION = 350;

/* ===================================
   HTML ESCAPE
=================================== */

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

/* ===================================
   PAPER SOUND
=================================== */

function playPaperSound() {
    const sounds = [
        "./assets/audio/1.mp3",
        "./assets/audio/2.mp3"
    ];

    const selectedSound =
        sounds[Math.floor(Math.random() * sounds.length)];

    if (activeAudio) {
        activeAudio.pause();
        activeAudio.currentTime = 0;
    }

    activeAudio = new Audio(selectedSound);
    activeAudio.volume = 0.45;

    activeAudio.play().catch(error => {
        console.warn("Book paper sound could not be played:", error);
    });
}

/* ===================================
   PAGE RENDERING
=================================== */

function renderPage(pageData) {
    if (!pageData) {
        return `
            <div class="book-empty-state">
                <p>THIS BOOK HAS NO PAGES YET.</p>
                <span>PAGE CONTENT WILL BE ADDED LATER.</span>
            </div>
        `;
    }

    const heading = pageData.heading
        ? `
            <h2 class="book-page-heading">
                ${escapeHTML(pageData.heading)}
            </h2>
        `
        : "";

    const paragraphs = (pageData.paragraphs || [])
        .map(paragraph => `
            <p class="book-paragraph">
                ${escapeHTML(paragraph)}
            </p>
        `)
        .join("");

    return `
        <div class="book-page-inner">
            ${heading}

            <div class="book-page-text">
                ${paragraphs}
            </div>
        </div>
    `;
}

/* ===================================
   UPDATE PAGE
=================================== */

function updatePage() {
    if (!currentBook) return;

    const pages = currentBook.pages || [];
    const pageCount = pages.length;

    if (pageCount === 0) {
        page.innerHTML = renderPage(null);
        pageNumber.textContent = "PAGE 00 / 00";
        totalPages.textContent = "0 PAGES";

        previousButton.disabled = true;
        nextButton.disabled = true;

        return;
    }

    page.innerHTML = renderPage(pages[currentPage]);

    pageNumber.textContent =
        `PAGE ${String(currentPage + 1).padStart(2, "0")} / ${String(pageCount).padStart(2, "0")}`;

    totalPages.textContent =
        `${pageCount} ${pageCount === 1 ? "PAGE" : "PAGES"}`;

    previousButton.disabled = currentPage === 0;
    nextButton.disabled = currentPage === pageCount - 1;
}

/* ===================================
   PAGE FLIP
=================================== */


function turnPage(direction) {
    if (!currentBook || isAnimating) return;

    const pages = currentBook.pages || [];

    if (pages.length === 0) return;

    const nextPage = currentPage + direction;

    if (nextPage < 0 || nextPage >= pages.length) {
        return;
    }

    isAnimating = true;

    playPaperSound();

    // Simpan halaman lama sebagai lembaran animasi.
    const flipSheet = page.cloneNode(true);

    // Hindari ID HTML yang duplikat.
    flipSheet.removeAttribute("id");

    flipSheet.className = "book-page-flip-sheet";

    flipSheet.setAttribute("aria-hidden", "true");

    // Tentukan arah pembalikan.
    flipSheet.classList.add(
        direction > 0
            ? "flip-next"
            : "flip-previous"
    );

    // Letakkan lembaran di atas halaman baru.
    page.parentElement.appendChild(flipSheet);

    // Tampilkan halaman tujuan di belakangnya.
    currentPage = nextPage;

    updatePage();

    // Bersihkan lembaran setelah animasi selesai.
    const finishFlip = () => {
        if (!flipSheet.isConnected) return;

        flipSheet.remove();

        isAnimating = false;
    };

    flipSheet.addEventListener(
        "animationend",
        finishFlip,
        { once: true }
    );

    // Fallback jika animationend tidak terpanggil.
    window.setTimeout(finishFlip, FLIP_DURATION + 100);
}


/* ===================================
   NEXT AND PREVIOUS
=================================== */

function nextPage() {
    turnPage(1);
}

function previousPage() {
    turnPage(-1);
}

/* ===================================
   OPEN BOOK COVER
=================================== */

function openBookContent() {
    if (!currentBook || isAnimating) return;

    isAnimating = true;

    playPaperSound();

    // Siapkan halaman pertama di belakang cover.
    currentPage = 0;
    updatePage();

    reader.hidden = false;

    reader.classList.remove(
        "reader-visible",
        "reader-opening",
        "reader-closing"
    );

    // Restart animasi halaman pertama.
    void reader.offsetWidth;

    // Halaman mulai muncul.
    reader.classList.add("reader-opening");

    // Cover mulai terbuka.
    cover.classList.add("cover-opening");

    window.setTimeout(() => {
        cover.hidden = true;
        cover.classList.remove("cover-opening");

        isAnimating = false;

    }, COVER_OPEN_DURATION + 100);
}

/* ===================================
   OPEN BOOK
=================================== */

export function openBook(bookName) {
    const selectedBook = books[bookName];

    if (!selectedBook) {
        console.warn(`Book not found: ${bookName}`);
        return;
    }

    if (!overlay) {
        console.error("Book overlay elements were not initialized.");
        return;
    }

    currentBook = selectedBook;
    currentPage = 0;
    isAnimating = false;

    bookTitle.textContent = selectedBook.title;
    bookSubtitle.textContent = selectedBook.subtitle;
    coverLabel.textContent = selectedBook.coverLabel;

    cover.hidden = false;
    cover.classList.remove("cover-opening");

    reader.hidden = true;
    reader.classList.remove("reader-visible");

    page.classList.remove("flip-next", "flip-previous");

    overlay.hidden = false;
    overlay.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";
}

/* ===================================
   CLOSE BOOK
=================================== */

export function closeBook() {
    if (!overlay || overlay.hidden || isAnimating) return;

    isAnimating = true;

    if (activeAudio) {
        activeAudio.pause();
        activeAudio.currentTime = 0;
        activeAudio = null;
    }

    // Kalau masih di tampilan sampul,
    // langsung tutup overlay.
    if (!cover.hidden) {
        finishBookClose();
        return;
    }

    // Hilangkan halaman terlebih dahulu.
    reader.classList.remove("reader-visible");
    reader.classList.add("reader-closing");

    window.setTimeout(() => {

        reader.hidden = true;
        reader.classList.remove("reader-closing");

        // Munculkan sampul untuk animasi menutup.
        cover.hidden = false;
        cover.classList.remove("cover-opening");
        cover.classList.add("cover-closing");

        window.setTimeout(() => {
            cover.classList.remove("cover-closing");

            finishBookClose();

        }, COVER_CLOSE_DURATION);

    }, READER_CLOSE_DURATION);
}

function finishBookClose() {
    overlay.hidden = true;
    overlay.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

    currentBook = null;
    currentPage = 0;
    isAnimating = false;

    cover.classList.remove("cover-opening", "cover-closing");
    reader.classList.remove("reader-visible", "reader-closing");
}

/* ===================================
   KEYBOARD NAVIGATION
=================================== */

function handleKeyboard(event) {
    if (!overlay || overlay.hidden) return;

    if (event.key === "ArrowRight") {
        event.preventDefault();

        if (!cover.hidden) {
            openBookContent();
        } else {
            nextPage();
        }
    }

    if (event.key === "ArrowLeft") {
        event.preventDefault();

        if (!cover.hidden) return;

        previousPage();
    }

    if (event.key === "Escape") {
        closeBook();
    }
}

/* ===================================
   MOBILE SWIPE
=================================== */

function handleTouchStart(event) {
    if (!overlay || overlay.hidden || !cover.hidden) return;

    const touch = event.changedTouches[0];

    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
}

function handleTouchEnd(event) {
    if (!overlay || overlay.hidden || !cover.hidden) return;

    const touch = event.changedTouches[0];

    const differenceX = touch.clientX - touchStartX;
    const differenceY = touch.clientY - touchStartY;

    const minimumSwipe = 55;

    if (
        Math.abs(differenceX) < minimumSwipe ||
        Math.abs(differenceX) < Math.abs(differenceY) * 1.3
    ) {
        return;
    }

    if (differenceX < 0) {
        nextPage();
    } else {
        previousPage();
    }
}

/* ===================================
   INITIALIZE BOOK SYSTEM
=================================== */

export function initBook() {
    overlay = document.getElementById("book-overlay");
    bookStage = document.getElementById("book-stage");

    cover = document.getElementById("book-cover");
    reader = document.getElementById("book-reader");

    page = document.getElementById("book-page");
    pageNumber = document.getElementById("book-page-number");
    totalPages = document.getElementById("book-total-pages");

    previousButton = document.getElementById("book-previous");
    nextButton = document.getElementById("book-next");

    openButton = document.getElementById("book-open");
    closeButton = document.getElementById("book-close");

    bookTitle = document.getElementById("book-title");
    bookSubtitle = document.getElementById("book-subtitle");
    coverLabel = document.getElementById("book-cover-label");

    const requiredElements = [
        overlay,
        bookStage,
        cover,
        reader,
        page,
        pageNumber,
        totalPages,
        previousButton,
        nextButton,
        openButton,
        closeButton,
        bookTitle,
        bookSubtitle,
        coverLabel
    ];

    if (requiredElements.some(element => !element)) {
        console.error(
            "Book system is incomplete. Check the book HTML IDs."
        );
        return;
    }

    openButton.addEventListener("click", openBookContent);

    previousButton.addEventListener("click", previousPage);
    nextButton.addEventListener("click", nextPage);

    closeButton.addEventListener("click", closeBook);

    overlay.addEventListener("click", event => {
        if (event.target === overlay) {
            closeBook();
        }
    });

    document.addEventListener("keydown", handleKeyboard);

    bookStage.addEventListener("touchstart", handleTouchStart, {
        passive: true
    });

    bookStage.addEventListener("touchend", handleTouchEnd, {
        passive: true
    });

    overlay.hidden = true;
    overlay.setAttribute("aria-hidden", "true");

    console.log("Book system initialized.");
}
