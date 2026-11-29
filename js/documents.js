import birthday from "../content/birthday.js";
import beginning from "../content/beginning.js";
import littleNote from "../content/little-note.js";
import wishes from "../content/wishes.js";
import memories from "../content/memories.js";
import {initBeginningScroll, initDocumentReveal, destroyBeginningScroll} from "./scroll.js";

const documents = {
"Birthday": birthday,
"The Beginning": beginning,
"A Little Note": littleNote,
"Wishes": wishes,
"Things I Remember": memories
};

let overlay;
let panel;
let content;
let closeButton;
let previousFocus = null;
let previousOverflow = "";
let closeTimer = null;
let isClosing = false;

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

function renderParagraphs(paragraphs = []) {
return paragraphs.map(paragraph => `
    <p class="document-paragraph">
    ${escapeHTML(paragraph)}
    </p>
`).join("");
}

function renderMetadata(data) {
return `
    <div class="document-meta">
    <span>${escapeHTML(data.fileNo)}</span>
    <span>${escapeHTML(data.category)}</span>
    <span>${escapeHTML(data.period)}</span>
    </div>
`;
}

function renderHeader(data) {
return `
    ${renderMetadata(data)}

    <p class="document-eyebrow">
    CONFIDENTIAL ARCHIVE
    </p>

    <h1 class="document-title">
    ${escapeHTML(data.title)}
    </h1>

    <p class="document-subtitle">
    ${escapeHTML(data.subtitle)}
    </p>

    <div class="document-divider"></div>
`;
}

function renderBirthday(data) {
const notes = data.notes.map(note => `
    <article class="birthday-note">
    <p class="birthday-note-label">
        ${escapeHTML(note.label)}
    </p>

    <p class="birthday-note-text">
        ${escapeHTML(note.text)}
    </p>
    </article>
`).join("");

const paragraphs = data.content.map(item => {
    const className = item.type === "closing"
    ? "document-closing"
    : "document-paragraph";

    return `
    <p class="${className}">
        ${escapeHTML(item.text)}
    </p>
    `;
}).join("");

return `
    ${renderHeader(data)}

    <div class="birthday-message">
    ${paragraphs}
    </div>

    <div class="birthday-notes">
    ${notes}
    </div>
`;
}

function renderBeginning(data) {
    const chapters = data.chapters.map(chapter => `
        <article
        class="timeline-entry"
        data-reveal
        data-chapter="${escapeHTML(chapter.number)}"
        >

            <div class="timeline-marker">
                <span class="timeline-marker-dot"></span>

                <span class="timeline-marker-number">
                    ${escapeHTML(chapter.number)}
                </span>
            </div>

            <div class="timeline-card">

                <div class="timeline-card-meta">
                    <span class="timeline-chapter-label">
                        CHAPTER ${escapeHTML(chapter.number)}
                    </span>

                    <span class="timeline-date">
                        <span class="timeline-month">
                            ${escapeHTML(chapter.dateLabel || chapter.period)}
                        </span>

                        <span class="timeline-year">
                            ${escapeHTML(chapter.dateYear || "")}
                        </span>
                    </span>
                
                </div>

                <h2 class="timeline-title">
                    ${escapeHTML(chapter.title)}
                </h2>

                <div class="timeline-paragraphs">
                    ${renderParagraphs(chapter.paragraphs)}
                </div>

                <div class="timeline-card-footer">
                    <span>HISTORICAL RECORD</span>
                    <span>FILE ${escapeHTML(chapter.number)}</span>
                </div>

            </div>
        </article>
`).join("");

return `
    ${renderHeader(data)}

    <div class="beginning-reading-progress">
        <div class="beginning-progress-info">
            <span>READING PROGRESS</span>
            <span
            class="beginning-progress-label"
            aria-live="polite"
            >
            0%
            </span>
        </div>

        <div
            class="beginning-progress-track"
            role="progressbar"
            aria-label="Timeline reading progress"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow="0"
        >
            <div class="beginning-progress-fill"></div>
        </div>
    </div>

    <section class="beginning-introduction">
        <p class="beginning-intro-label">
            ARCHIVE OVERVIEW
        </p>

        ${renderParagraphs(data.introduction)}
    </section>

    <div class="timeline-heading">
        <span class="timeline-heading-line"></span>

        <div>
            <p class="timeline-heading-label">
                CHRONOLOGICAL RECORD
            </p>

            <h2>Seven Chapters</h2>
        </div>

        <span class="timeline-heading-line"></span>
    </div>

    <div class="document-timeline">
        ${chapters}
    </div>

    <section
    class="beginning-ending"
    data-reveal
    >
        <p class="beginning-ending-label">
            FINAL RECORD
        </p>

        <h2 class="beginning-ending-title">
            ${escapeHTML(data.ending.title)}
        </h2>

        ${renderParagraphs(data.ending.paragraphs)}

        <div class="beginning-ending-footer">
            END OF HISTORICAL ARCHIVE
        </div>
    </section>
`;
}

function renderSections(data, style = "normal") {
const sections = data.sections.map(section => `
    <article class="${
    style === "wish" ? "wish-card" :
    style === "evidence" ? "evidence-entry" :
    "document-section"
    }">

    <div class="document-section-heading">
        <span class="document-section-number">
        ${escapeHTML(section.number)}
        </span>

        <h2 class="${
        style === "evidence"
            ? "evidence-title"
            : "document-section-title"
        }">
        ${escapeHTML(section.title)}
        </h2>
    </div>

    ${renderParagraphs(section.paragraphs)}
    </article>
`).join("");

return sections;
}

function renderLittleNote(data) {
return `
    ${renderHeader(data)}
    ${renderSections(data)}
`;
}

function renderWishes(data) {
return `
    ${renderHeader(data)}

    ${renderSections(data, "wish")}

    <div class="document-divider"></div>

    <section class="document-section">
    <h2 class="document-section-title">
        ${escapeHTML(data.reminder.title)}
    </h2>

    ${renderParagraphs(data.reminder.paragraphs)}
    </section>
`;
}

function renderMemories(data) {
return `
    ${renderHeader(data)}

    ${renderSections(data, "evidence")}

    <section class="document-section">
    <div class="document-divider"></div>

    <h2 class="document-section-title">
        ${escapeHTML(data.ending.title)}
    </h2>

    ${renderParagraphs(data.ending.paragraphs)}
    </section>
`;
}

const renderers = {
"Birthday": renderBirthday,
"The Beginning": renderBeginning,
"A Little Note": renderLittleNote,
"Wishes": renderWishes,
"Things I Remember": renderMemories
};


export function openDocument(fileName) {
    const data = documents[fileName];
    const renderer = renderers[fileName];

    if (!data || !renderer) {
        console.warn(`Document not found: ${fileName}`);
        return;
    }

    if (!overlay || !content) {
        console.error("Document overlay elements were not found.");
        return;
    }

    // Batalkan timer penutupan sebelumnya
    if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
    }

    isClosing = false;

    // Simpan elemen yang sebelumnya memiliki fokus
    previousFocus = document.activeElement;

    // Render dokumen
    content.innerHTML = renderer(data);

    // Reset sistem scroll Beginning
    destroyBeginningScroll();

    if (fileName === "The Beginning") {
        initBeginningScroll(overlay);
    } else {
        initDocumentReveal(overlay);
    }

    // Simpan kondisi scroll sebelumnya
    previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    // Aktifkan overlay
    overlay.classList.remove("is-closing");
    overlay.classList.add("is-open");

    overlay.setAttribute("aria-hidden", "false");

    // Reset posisi scroll
    content.scrollTop = 0;
    overlay.scrollTop = 0;

    // Fokus ke tombol Close
    closeButton?.focus();
}


export function closeDocument() {
    if (
        !overlay ||
        !overlay.classList.contains("is-open") ||
        isClosing
    ) {
        return;
    }

    isClosing = true;

    // Hentikan sistem scroll Beginning
    destroyBeginningScroll();

    // Kembalikan fokus sebelum overlay disembunyikan
    if (
        previousFocus &&
        typeof previousFocus.focus === "function"
    ) {
        previousFocus.focus();
    }

    // Kembalikan status aksesibilitas
    overlay.setAttribute("aria-hidden", "true");

    // Mulai animasi penutupan
    overlay.classList.remove("is-open");
    overlay.classList.add("is-closing");

    // Kembalikan scroll halaman
    document.body.style.overflow = previousOverflow;

    // Tunggu transisi selesai sebelum membersihkan class
    closeTimer = setTimeout(() => {
        overlay.classList.remove("is-closing");

        closeTimer = null;
        isClosing = false;
        previousFocus = null;
    }, 400);
}

export function initDocuments() {
overlay = document.getElementById("document-overlay");
panel = document.getElementById("document-panel");
content = document.getElementById("document-content");
closeButton = document.getElementById("document-close");

if (!overlay || !panel || !content || !closeButton) {
    console.error(
    "Document overlay is incomplete. Check the required HTML IDs."
    );
    return;
}

closeButton.addEventListener("click", closeDocument);

overlay.addEventListener("click", event => {
    if (event.target === overlay) {
    closeDocument();
    }
});

document.addEventListener("keydown", event => {
    if (
    event.key === "Escape" &&
    overlay.classList.contains("is-open")
    ) {
    closeDocument();
    }
});
}
