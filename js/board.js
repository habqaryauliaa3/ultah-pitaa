import { openDocument } from "./documents.js";
import { openBook } from "./book.js";
import { openGallery } from "./gallery.js";
import { initThingsToShare } from "./things_to_share.js";
import { playPaperSound } from "./sound.js";

export function initBoard() {
  const board = document.getElementById("board-screen");
  const notice = document.getElementById("board-notice");
  const noticeTitle = document.getElementById("notice-title");

  const lightbox = document.getElementById("photo-lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const closeLightbox = document.getElementById("close-lightbox");

  if (!board) return;
  initThingsToShare();

  // Klik pada node dokumen
  
  // Klik pada node dokumen
  /* ===================================
    DOCUMENT NODE
  =================================== */

  const fileNodes = document.querySelectorAll("[data-file]");

  fileNodes.forEach((node) => {
      node.addEventListener("click", () => {
          const fileName = node.dataset.file;

          playPaperSound();
          openDocument(fileName);
      });
  });

  /* ===================================
    BOOK NODE
  =================================== */

  const bookNodes = document.querySelectorAll("[data-book]");

  bookNodes.forEach((node) => {
      node.addEventListener("click", () => {
          const bookName = node.dataset.book;

          openBook(bookName);
      });
  });

  /* ===================================
    MEMORY GALLERY NODE
  =================================== */

  const galleryNodes = document.querySelectorAll("[data-gallery]");

  galleryNodes.forEach((node) => {

      node.addEventListener("click", () => {

          playPaperSound();

          openGallery();

      });

  });


  // Klik pada node foto
  const photoNodes = document.querySelectorAll("[data-photo]");

  photoNodes.forEach((node) => {
    node.addEventListener("click", () => {
        const photoName = node.dataset.photo;
        const caption = node.dataset.caption;

        playPaperSound();

        lightboxImage.src = `./assets/images/${photoName}`;
        lightboxImage.alt = caption;
        lightboxCaption.textContent = caption;

        lightbox.hidden = false;
        document.body.style.overflow = "hidden";
    });
  });

  // Fungsi menutup lightbox
  function closePhoto() {
    lightbox.hidden = true;
    lightboxImage.src = "";
    document.body.style.overflow = "";
  }

  closeLightbox.addEventListener("click", closePhoto);

  // Klik area gelap di luar foto
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closePhoto();
    }
  });

  // Tombol Escape untuk menutup foto
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !lightbox.hidden) {
      closePhoto();
    }
  });
}
