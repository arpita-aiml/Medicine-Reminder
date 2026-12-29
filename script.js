
const form = document.querySelector("#reminder-form");
const nameInput = document.querySelector("#medicine-name");
const timeInput = document.querySelector("#medicine-time");
const reminderList = document.querySelector("#reminder-list");

let reminders =
  JSON.parse(localStorage.getItem("medicineReminders")) || [];

const alerted = new Set();
let audioContext;

function saveReminders() {
  localStorage.setItem(
    "medicineReminders",
    JSON.stringify(reminders)
  );
}

function showReminders() {
  reminderList.innerHTML = "";

  reminders.forEach(function (reminder, index) {
    const item = document.createElement("li");
    const details = document.createElement("span");
    const removeButton = document.createElement("button");

    details.textContent = `${reminder.name} — ${reminder.time}`;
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

async function enableNotifications() {
  if (!("Notification" in window)) return;

  if (Notification.permission === "default") {
    await Notification.requestPermission();
  }
}

async function showNotification(reminder) {
  if (!("serviceWorker" in navigator)) return;
  if (Notification.permission !== "granted") return;

  const registration =
    await navigator.serviceWorker.ready;

  await registration.showNotification("Medicine Reminder", {
    body: "Time for: " + reminder.name,
    tag: reminder.name + reminder.time
  });
}

function playAlarm() {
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

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    gain.gain.value = 0.2;

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 1);
  } catch (error) {
    console.log("Sound unavailable:", error);
  }
}

// Activate sound after a user interaction.
document.addEventListener("click", function () {
  if (!audioContext) {
    audioContext = new (
      window.AudioContext ||
      window.webkitAudioContext
    )();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
}, { once: true });

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  await enableNotifications();

  reminders.push({
    name: nameInput.value.trim(),
    time: timeInput.value
  });

  saveReminders();
  showReminders();

  form.reset();
  nameInput.focus();
});

async function checkReminders() {
  const now = new Date();

  const currentTime =
    String(now.getHours()).padStart(2, "0") + ":" +
    String(now.getMinutes()).padStart(2, "0");

  reminders.forEach(function (reminder) {
    const key =
      now.toDateString() +
      reminder.name +
      reminder.time;

    if (
      reminder.time === currentTime &&
      !alerted.has(key)
    ) {
      alerted.add(key);
      showNotification(reminder);
      playAlarm();
    }
  });
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js")
    .then(function () {
      console.log("Service worker registered");
    })
    .catch(function (error) {
      console.log("Service worker error:", error);
    });
}

showReminders();

setInterval(checkReminders, 5000);


