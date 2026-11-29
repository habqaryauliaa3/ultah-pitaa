import { initAuth } from "./auth.js";
import { initBoard } from "./board.js";
import { initDocuments } from "./documents.js";
import { initBook } from "./book.js";
import { initGallery } from "./gallery.js";

document.addEventListener("DOMContentLoaded", () => {

    // 1. Siapkan sistem dokumen
    initDocuments();

    // 2. Siapkan sistem buku
    initBook();

    // 3. Siapkan sistem Memory Gallery
    initGallery();

    // 4. Siapkan interaksi whiteboard
    initBoard();

    // 5. Jalankan sistem login
    initAuth();

    console.log("DESVITA CASE FILE initialized.");

});