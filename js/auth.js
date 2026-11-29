
import { openDocument, closeDocument } from "./documents.js";

const ACCESS_CODE = "011210";
const STORAGE_KEY = "desvita_case_file_authorized";
const BIRTHDAY_AUTO_OPEN_KEY = "desvita_birthday_auto_opened";

function showMessage(message, type = "error") {
  const messageElement = document.getElementById("access-message");

  if (!messageElement) return;

  messageElement.textContent = message;
  messageElement.className = `access-message ${type}`;
}

function setupCodeInput(input) {
  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "").slice(0, 6);
  });
}

function showAuthorizedState() {
  const form = document.getElementById("access-form");
  const loginScreen = document.getElementById("login-screen");
  const boardScreen = document.getElementById("board-screen");

  if (!form || !loginScreen || !boardScreen) {
    console.error("Login screen or board screen was not found.");
    return;
  }

  form.innerHTML = `
    <p class="access-message success">
      ACCESS GRANTED
    </p>

    <p class="access-description">
      Authorization confirmed. The case file is ready to be opened.
    </p>

    <button type="button" id="continue-button">
      CONTINUE
    </button>
  `;

  const continueButton = document.getElementById("continue-button");

  continueButton.addEventListener("click", () => {
    loginScreen.hidden = true;
    boardScreen.hidden = false;

    document.body.classList.add("board-open");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

    const hasOpenedBirthday = localStorage.getItem(
      BIRTHDAY_AUTO_OPEN_KEY
    );

    if (!hasOpenedBirthday) {
      openDocument("Birthday");
      localStorage.setItem(BIRTHDAY_AUTO_OPEN_KEY, "true");
    }
  });
}


function resetCaseFile() {
  const confirmed = window.confirm(
    "RESET CASE FILE?\n\nYour authorization will be cleared and the birthday introduction will play again after your next login."
  );

  if (!confirmed) return;

  // Hapus status login
  localStorage.removeItem(STORAGE_KEY);

  // Hapus penanda Birthday otomatis
  localStorage.removeItem(BIRTHDAY_AUTO_OPEN_KEY);

  // Muat ulang website dari awal
  window.location.reload();
}


function initResetButton() {
  const resetButton = document.getElementById("reset-case-button");

  if (!resetButton) {
    console.warn("Reset button was not found.");
    return;
  }

  resetButton.addEventListener("click", resetCaseFile);
}

export function initAuth() {
  initResetButton();

  const form = document.getElementById("access-form");
  const input = document.getElementById("access-code");

  if (!form || !input) {
    console.error("Access form or input was not found.");
    return;
  }

  const isAuthorized = localStorage.getItem(STORAGE_KEY) === "true";

  if (isAuthorized) {
    showAuthorizedState();
    return;
  }

  setupCodeInput(input);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const enteredCode = input.value.trim();

    if (!/^\d{6}$/.test(enteredCode)) {
      showMessage("Please enter a valid 6-digit access code.", "error");
      input.focus();
      return;
    }

    if (enteredCode === ACCESS_CODE) {
      localStorage.setItem(STORAGE_KEY, "true");
      showAuthorizedState();
    } else {
      showMessage("Access denied. Incorrect access code.", "error");
      input.value = "";
      input.focus();
    }
  });
}
