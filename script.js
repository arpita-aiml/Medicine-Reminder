const form = document.querySelector("#reminder-form");
const nameInput = document.querySelector("#medicine-name");
const timeInput = document.querySelector("#medicine-time");
const reminderList = document.querySelector("#reminder-list");

let reminders = JSON.parse(
  localStorage.getItem("medicineReminders")
) || [];

const alerted = new Set();
let audioContext = null;

// Unlock sound during a user interaction.
function unlockAudio() {
  try {
    if (!audioContext) {
      audioContext = new (
        window.AudioContext ||
        window.webkitAudioContext
      )();
    }

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }
  } catch (error) {
    console.error("Audio error:", error);
  }
}

// Play alarm sound.
function playAlarm() {
  try {
    unlockAudio();

    if (!audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = "sine";
    oscillator.frequency.value = 800;

    gain.gain.setValueAtTime(
      0.2,
      audioContext.currentTime
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 2);
  } catch (error) {
    console.error("Alarm error:", error);
  }
}

// Save reminders.
function saveReminders() {
  localStorage.setItem(
    "medicineReminders",
    JSON.stringify(reminders)
  );
}

// Display reminders.
function showReminders() {
  reminderList.innerHTML = "";

  reminders.forEach(function (reminder, index) {
    const item = document.createElement("li");
    const details = document.createElement("span");
    const removeButton = document.createElement("button");

    details.textContent =
      reminder.name + " — " + reminder.time;

    removeButton.textContent = "Remove";
    removeButton.type = "button";

    removeButton.addEventListener("click", function () {
      reminders.splice(index, 1);
      saveReminders();
      showReminders();
    });

    item.append(details, " ", removeButton);
    reminderList.appendChild(item);
  });
}

// Register service worker.
async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    console.error("Service workers are not supported.");
    return;
  }

  try {
    await navigator.serviceWorker.register("./sw.js");
    console.log("Service worker registered.");
  } catch (error) {
    console.error("Service worker registration failed:", error);
  }
}

// Ask permission for notifications.
async function requestNotificationPermission() {
  if (!("Notification" in window)) return;

  if (Notification.permission === "default") {
    await Notification.requestPermission();
  }
}

// Display notification.
async function sendNotification(reminder) {
  if (!("Notification" in window)) return;

  if (Notification.permission !== "granted") return;

  try {
    const registration = await navigator.serviceWorker.ready;

    await registration.showNotification("Medicine Reminder", {
      body: "Time for: " + reminder.name,
      icon: "./icon.png",
      tag: reminder.name + "-" + reminder.time
    });
  } catch (error) {
    console.error("Notification failed:", error);
  }
}

// Add reminder.
form.addEventListener("submit", async function (event) {
  event.preventDefault();

  unlockAudio();

  const medicineName = nameInput.value.trim();
  const medicineTime = timeInput.value;

  if (!medicineName || !medicineTime) {
    alert("Please enter the medicine name and time.");
    return;
  }

  await requestNotificationPermission();

  reminders.push({
    name: medicineName,
    time: medicineTime
  });

  saveReminders();
  showReminders();

  form.reset();
  nameInput.focus();
});

// Check reminder times.
function checkReminders() {
  const now = new Date();

  const currentTime =
    String(now.getHours()).padStart(2, "0") +
    ":" +
    String(now.getMinutes()).padStart(2, "0");

  reminders.forEach(function (reminder) {
    const key =
      now.toDateString() +
      "-" +
      reminder.name +
      "-" +
      reminder.time;

    if (
      reminder.time === currentTime &&
      !alerted.has(key)
    ) {
      alerted.add(key);

      playAlarm();
      sendNotification(reminder);
    }
  });
}

// Start the website.
showReminders();
registerServiceWorker();

setInterval(checkReminders, 1000);


