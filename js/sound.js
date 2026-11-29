
/* =========================================
   CENTRAL AUDIO MANAGER
   STAGE 6.2 — 6.4
========================================= */

// Menyimpan audio yang sedang aktif.
let activePaperAudio = null;


/* =========================================
   PAPER SOUND
========================================= */

export function playPaperSound() {

    // Daftar suara yang tersedia.
    const sounds = [
        "./assets/audio/1.mp3",
        "./assets/audio/2.mp3"
    ];

    // Pilih salah satu suara secara acak.
    const selectedSound = sounds[
        Math.floor(Math.random() * sounds.length)
    ];

    // Hentikan suara sebelumnya jika masih aktif.
    if (activePaperAudio) {

        activePaperAudio.pause();

        activePaperAudio.currentTime = 0;

        activePaperAudio = null;
    }

    // Buat objek audio baru.
    const audio = new Audio(selectedSound);

    // Pertahankan volume sebelumnya.
    audio.volume = 0.45;

    // Simpan sebagai audio yang sedang aktif.
    activePaperAudio = audio;

    // Bersihkan referensi ketika audio selesai.
    audio.addEventListener("ended", () => {

        if (activePaperAudio === audio) {
            activePaperAudio = null;
        }

    }, { once: true });

    // Putar audio.
    audio.play().catch(error => {

        // Jangan menghapus referensi audio yang lebih baru.
        if (activePaperAudio === audio) {
            activePaperAudio = null;
        }

        console.warn(
            "Paper sound could not be played:",
            error
        );

    });

}
