const STORAGE_KEYS = {
  lastSeenAt: "gfTimer_lastSeenAt",
  nextSeenAt: "gfTimer_nextSeenAt",
  displayMode: "gfTimer_displayMode",
};

const untilDisplay = document.getElementById("untilDisplay");
const sinceDisplay = document.getElementById("sinceDisplay");
const lastSeenInput = document.getElementById("lastSeenInput");
const nextSeenInput = document.getElementById("nextSeenInput");
const lastSeenNowBtn = document.getElementById("lastSeenNow");
const nextSeenNowBtn = document.getElementById("nextSeenNow");
const displayModeSelect = document.getElementById("displayMode");

function timestampToLocalInputValue(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  const offsetMs = d.getTimezoneOffset() * 60 * 1000;
  const local = new Date(ts - offsetMs);
  return local.toISOString().slice(0, 16);
}

function parseInputToTimestamp(value) {
  if (!value) return null;
  const d = new Date(value);
  const ts = d.getTime();
  return Number.isNaN(ts) ? null : ts;
}

let lastSeenAt = null;
let nextSeenAt = null;
let displayMode = "dhms";

function loadState() {
  const last = localStorage.getItem(STORAGE_KEYS.lastSeenAt);
  const next = localStorage.getItem(STORAGE_KEYS.nextSeenAt);
  const mode = localStorage.getItem(STORAGE_KEYS.displayMode);

  if (last) lastSeenAt = Number(last);
  if (next) nextSeenAt = Number(next);
  if (mode) displayMode = mode;

  displayModeSelect.value = displayMode;

  lastSeenInput.value = timestampToLocalInputValue(lastSeenAt);
  nextSeenInput.value = timestampToLocalInputValue(nextSeenAt);
}

function saveState() {
  if (lastSeenAt) {
    localStorage.setItem(STORAGE_KEYS.lastSeenAt, String(lastSeenAt));
  }
  if (nextSeenAt) {
    localStorage.setItem(STORAGE_KEYS.nextSeenAt, String(nextSeenAt));
  }
  localStorage.setItem(STORAGE_KEYS.displayMode, displayMode);
}

function formatDiff(ms, mode) {
  if (ms < 0) ms = 0;
  const totalSeconds = Math.floor(ms / 1000);

  if (mode === "hours") {
    const hours = Math.floor(totalSeconds / 3600);
    return `${hours} hour${hours === 1 ? "" : "s"}`;
  }

  if (mode === "minutes") {
    const minutes = Math.floor(totalSeconds / 60);
    return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  }

  if (mode === "days") {
    const days = Math.floor(totalSeconds / 86400);
    return `${days} day${days === 1 ? "" : "s"}`;
  }

  let remaining = totalSeconds;
  const days = Math.floor(remaining / 86400);
  remaining %= 86400;
  const hours = Math.floor(remaining / 3600);
  remaining %= 3600;
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  const parts = [];
  if (days) parts.push(`${days}d`);
  if (hours || parts.length) parts.push(`${hours}h`);
  if (minutes || parts.length) parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);

  return parts.join(" ");
}

function updateDisplays() {
  const now = Date.now();

  if (!nextSeenAt) {
    untilDisplay.textContent = "Not set";
  } else {
    const diff = nextSeenAt - now;
    if (diff >= 0) {
      untilDisplay.textContent = formatDiff(diff, displayMode);
    } else {
      const overdue = formatDiff(-diff, displayMode);
      untilDisplay.textContent = `Overdue by ${overdue}`;
    }
  }

  if (!lastSeenAt) {
    sinceDisplay.textContent = "Not set";
  } else {
    const diff = now - lastSeenAt;
    sinceDisplay.textContent = formatDiff(diff, displayMode);
  }
}

lastSeenInput.addEventListener("change", () => {
  const ts = parseInputToTimestamp(lastSeenInput.value);
  if (ts) {
    lastSeenAt = ts;
    saveState();
    updateDisplays();
  }
});

nextSeenInput.addEventListener("change", () => {
  const ts = parseInputToTimestamp(nextSeenInput.value);
  if (ts) {
    nextSeenAt = ts;
    saveState();
    updateDisplays();
  }
});

lastSeenNowBtn.addEventListener("click", () => {
  lastSeenAt = Date.now();
  lastSeenInput.value = timestampToLocalInputValue(lastSeenAt);
  saveState();
  updateDisplays();
});

nextSeenNowBtn.addEventListener("click", () => {
  nextSeenAt = Date.now();
  nextSeenInput.value = timestampToLocalInputValue(nextSeenAt);
  saveState();
  updateDisplays();
});

displayModeSelect.addEventListener("change", () => {
  displayMode = displayModeSelect.value;
  saveState();
  updateDisplays();
});

loadState();
updateDisplays();
setInterval(updateDisplays, 1000);
