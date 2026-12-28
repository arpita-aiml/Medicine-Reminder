const form = document.querySelector("#reminder-form");
const nameInput = document.querySelector("#medicine-name");
const timeInput = document.querySelector("#medicine-time");
const reminderList = document.querySelector("#reminder-list");

let reminders = JSON.parse(localStorage.getItem("medicineReminders")) || [];

function saveReminders() {
  localStorage.setItem("medicineReminders", JSON.stringify(reminders));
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

form.addEventListener("submit", function (event) {
  event.preventDefault();

  reminders.push({
    name: nameInput.value.trim(),
    time: timeInput.value
  });

  saveReminders();
  showReminders();
  form.reset();
  nameInput.focus();
});

showReminders();
// Notification and alarm system

let audioContext;

function playAlarm() {
    try {
        audioContext = audioContext ||
            new (window.AudioContext || window.webkitAudioContext)();

        audioContext.resume();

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
// Request notification permission when adding a reminder
form.addEventListener("submit", async function () {
if ("Notification" in window &&
Notification.permission === "default") {
await Notification.requestPermission();
}
});
const alerted = new Set();

setInterval(function () {

    const now = new Date();

    const currentTime =
        String(now.getHours()).padStart(2, "0") + ":" +
        String(now.getMinutes()).padStart(2, "0");

    reminders.forEach(function (reminder) {

        const key = now.toDateString() + reminder.name + reminder.time;

        if (reminder.time === currentTime && !alerted.has(key)) {

            alerted.add(key);

            if ("Notification" in window &&
                Notification.permission === "granted") {

                new Notification("Medicine Reminder", {
                    body: "Time for: " + reminder.name
                });
            }

            playAlarm();
        }
    });

}, 15000);
