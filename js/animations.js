
/* =========================================
   THE CASE FILE: DESVITA
   5.3 — FLOATING HEARTS
========================================= */

const HEART_COUNT = 18;

let heartsContainer = null;
let motionPreference = null;


/* =========================================
   CREATE FLOATING HEARTS
========================================= */

function createFloatingHearts() {
    if (!heartsContainer) return;

    heartsContainer.replaceChildren();

    const heartColors = [
        "#91C8F2",
        "#FFFFFF",
        "#F2AFC9"
    ];

    for (let i = 0; i < HEART_COUNT; i++) {
        const heart = document.createElement("span");

        heart.className = "floating-heart";
        heart.textContent = "♥";

        // Larger and more visible hearts
        const size = Math.random() * 12 + 18;

        // Floating speed
        const duration = Math.random() * 8 + 14;

        // Different starting times
        const delay = Math.random() * -20;

        // Random horizontal position
        const horizontalPosition = Math.random() * 100;

        // Gentle horizontal movement
        const drift = Math.random() * 80 - 40;

        const color =
            heartColors[
                Math.floor(Math.random() * heartColors.length)
            ];

        heart.style.left = `${horizontalPosition}%`;
        heart.style.color = color;
        heart.style.fontSize = `${size}px`;

        heart.style.setProperty(
            "--heart-duration",
            `${duration}s`
        );

        heart.style.setProperty(
            "--heart-delay",
            `${delay}s`
        );

        heart.style.setProperty(
            "--heart-drift",
            `${drift}px`
        );

        heartsContainer.appendChild(heart);
    }
}


/* =========================================
   INITIALIZE FLOATING HEARTS
========================================= */

export function initFloatingHearts() {
    heartsContainer = document.getElementById(
        "floating-hearts"
    );

    if (!heartsContainer) {
        console.warn("Floating hearts container was not found.");
        return;
    }

    if (heartsContainer.dataset.initialized === "true") {
        return;
    }

    heartsContainer.dataset.initialized = "true";

    motionPreference = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    createFloatingHearts();

    if (motionPreference.addEventListener) {
        motionPreference.addEventListener(
            "change",
            createFloatingHearts
        );
    } else {
        motionPreference.addListener(createFloatingHearts);
    }
}


/* =========================================
   AUTOMATIC INITIALIZATION
========================================= */

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initFloatingHearts,
        { once: true }
    );
} else {
    initFloatingHearts();
}


/* =========================================
   5.3 — TWINKLING HEARTS AROUND NOTES
========================================= */

const TWINKLE_COLORS = [
    "#F2AFC9",
    "#91C8F2",
    "#FFFFFF"
];

let twinkleLayer = null;
let twinkleBoard = null;
let twinkleItems = [];


/* CREATE DECORATION LAYER */

function createTwinkleLayer() {
    if (twinkleLayer) return;

    twinkleLayer = document.createElement("div");

    twinkleLayer.id = "heart-decoration-layer";
    twinkleLayer.setAttribute("aria-hidden", "true");

    document.body.appendChild(twinkleLayer);
}


/* CREATE HEARTS AROUND EACH NOTE */

function createTwinkleHearts() {
    if (!twinkleLayer || !twinkleBoard) return;

    twinkleLayer.replaceChildren();
    twinkleItems = [];

    const notes = twinkleBoard.querySelectorAll(".case-node");

    notes.forEach((note) => {

        // Two hearts around each note
        const positions = [
            { x: -8, y: -8 },
            { x: 1, y: 1 }
        ];

        positions.forEach((position) => {

            const heart = document.createElement("span");

            heart.className = "twinkling-heart";
            heart.textContent = "♥";

            const color =
                TWINKLE_COLORS[
                    Math.floor(Math.random() * TWINKLE_COLORS.length)
                ];

            const size = Math.random() * 5 + 11;
            const duration = Math.random() * 2.5 + 2.5;
            const delay = Math.random() * -5;

            heart.style.color = color;
            heart.style.fontSize = `${size}px`;

            heart.style.setProperty(
                "--twinkle-duration",
                `${duration}s`
            );

            heart.style.setProperty(
                "--twinkle-delay",
                `${delay}s`
            );

            twinkleLayer.appendChild(heart);

            twinkleItems.push({
                note,
                heart,
                position
            });
        });
    });

    updateTwinklePositions();
}


/* UPDATE HEART POSITIONS */

function updateTwinklePositions() {
    if (!twinkleLayer || !twinkleBoard) return;

    twinkleItems.forEach((item) => {

        const rect = item.note.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        let x;
        let y;

        if (item.position.x < 0) {
            x = rect.left + item.position.x;
            y = rect.top + item.position.y;
        } else {
            x = rect.right + 8;
            y = rect.bottom + 8;
        }

        item.heart.style.left = `${x}px`;
        item.heart.style.top = `${y}px`;
    });
}


/* INITIALIZE TWINKLING HEARTS */

function initTwinklingHearts() {
    twinkleBoard = document.getElementById("board-screen");

    if (!twinkleBoard) {
        console.warn("Twinkling hearts: board not found.");
        return;
    }

    createTwinkleLayer();

    const boardObserver = new MutationObserver(() => {

        if (!twinkleBoard.hidden) {
            twinkleLayer.style.display = "block";

            if (twinkleItems.length === 0) {
                createTwinkleHearts();
            } else {
                updateTwinklePositions();
            }

        } else {
            twinkleLayer.style.display = "none";
        }
    });

    boardObserver.observe(twinkleBoard, {
        attributes: true,
        attributeFilter: ["hidden"]
    });

    window.addEventListener(
        "resize",
        updateTwinklePositions
    );

    window.addEventListener(
        "scroll",
        updateTwinklePositions,
        { passive: true }
    );

    if (!twinkleBoard.hidden) {
        createTwinkleHearts();
    } else {
        twinkleLayer.style.display = "none";
    }
}


/* START TWINKLING SYSTEM */

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initTwinklingHearts,
        { once: true }
    );
} else {
    initTwinklingHearts();
}
