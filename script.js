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