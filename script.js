
// =============================
// ASSIGNMENTS
// =============================

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const subjectInput = document.getElementById("subjectInput");
const deadlineInput = document.getElementById("deadlineInput");
const priorityInput = document.getElementById("priorityInput");
const taskList = document.getElementById("taskList");

let tasks = JSON.parse(
  localStorage.getItem("studyTasks") || "[]"
);

function saveTasks() {
  localStorage.setItem("studyTasks", JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = "";

  const priorityOrder = {
    high: 1,
    medium: 2,
    low: 3
  };

  const sortedTasks = [...tasks].sort((a, b) => {
    const difference =
      (priorityOrder[a.priority || "medium"] || 2) -
      (priorityOrder[b.priority || "medium"] || 2);

    if (difference !== 0) return difference;
    if (!a.deadline && !b.deadline) return 0;
    if (!a.deadline) return 1;
    if (!b.deadline) return -1;

    return a.deadline.localeCompare(b.deadline);
  });

  sortedTasks.forEach(task => {
    const li = document.createElement("li");

    const title = document.createElement("span");
    title.textContent =
      task.name + " — " + task.subject +
      (task.deadline ? " | Due: " + task.deadline : "");

    if (task.completed) {
      title.classList.add("completed");
    }

    const priority = task.priority || "medium";
    const priorityLabel = document.createElement("span");

    priorityLabel.textContent =
      priority.toUpperCase() + " PRIORITY";

    priorityLabel.className =
      "priority-label priority-" + priority;

    li.appendChild(title);
    li.appendChild(priorityLabel);

    const completeButton = document.createElement("button");

    completeButton.textContent =
      task.completed ? "Undo" : "Complete";

    completeButton.onclick = () => {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
    };

    li.appendChild(completeButton);

    const removeButton = document.createElement("button");
    removeButton.textContent = "Delete";

    removeButton.onclick = () => {
      tasks = tasks.filter(item => item.id !== task.id);
      saveTasks();
      renderTasks();
      renderDashboard();
    };

    li.appendChild(removeButton);
    taskList.appendChild(li);
  });

  renderDashboard();
}

function renderDashboard() {
  document.getElementById("totalTasks").textContent = tasks.length;

  document.getElementById("completedTasks").textContent =
    tasks.filter(task => task.completed).length;
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();

  tasks.push({
    id: Date.now() + Math.random(),
    name: taskInput.value.trim(),
    subject: subjectInput.value.trim(),
    deadline: deadlineInput.value,
    priority: priorityInput.value,
    completed: false
  });

  saveTasks();
  renderTasks();
  taskForm.reset();
});


// =============================
// STUDY PLANNER
// =============================

const studyForm = document.getElementById("studyForm");
const studySubject = document.getElementById("studySubject");
const studyDate = document.getElementById("studyDate");
const studyDuration = document.getElementById("studyDuration");
const studyList = document.getElementById("studyList");

let studySessions = JSON.parse(
  localStorage.getItem("studySessions") || "[]"
);

studySessions.forEach(session => {
  if (!session.id) session.id = Date.now() + Math.random();
  if (session.completed === undefined) session.completed = false;
});

function saveStudySessions() {
  localStorage.setItem(
    "studySessions",
    JSON.stringify(studySessions)
  );
}

function renderStudySessions() {
  studyList.innerHTML = "";

  const sortedSessions = [...studySessions].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  sortedSessions.forEach(session => {
    const li = document.createElement("li");

    li.textContent =
      session.subject + " | " +
      session.date + " | " +
      session.duration + " minutes ";

    const completeButton = document.createElement("button");

    completeButton.textContent =
      session.completed ? "Completed ✓" : "Mark Complete";

    completeButton.onclick = () => {
      session.completed = !session.completed;
      saveStudySessions();
      renderStudySessions();
      renderCalendar();
    };

    li.appendChild(completeButton);

    const removeButton = document.createElement("button");
    removeButton.textContent = "Delete";

    removeButton.onclick = () => {
      studySessions = studySessions.filter(
        item => item.id !== session.id
      );

      saveStudySessions();
      renderStudySessions();
      renderCalendar();
    };

    li.appendChild(removeButton);
    studyList.appendChild(li);
  });

  renderProgress();
}

studyForm.addEventListener("submit", event => {
  event.preventDefault();

  studySessions.push({
    id: Date.now() + Math.random(),
    subject: studySubject.value.trim(),
    date: studyDate.value,
    duration: studyDuration.value,
    completed: false
  });

  saveStudySessions();
  renderStudySessions();
  renderCalendar();
  studyForm.reset();
});


// =============================
// WEEKLY CALENDAR
// =============================

const calendarDays = document.getElementById("calendarDays");
const weekLabel = document.getElementById("weekLabel");

let currentWeek = new Date();

function getMonday(date) {
  const monday = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  const day = monday.getDay();

  monday.setDate(
    monday.getDate() - (day === 0 ? 6 : day - 1)
  );

  return monday;
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return year + "-" + month + "-" + day;
}

function renderCalendar() {
  calendarDays.innerHTML = "";

  const monday = getMonday(currentWeek);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  weekLabel.textContent =
    monday.toLocaleDateString("en", {
      day: "numeric",
      month: "short"
    }) + " - " +
    sunday.toLocaleDateString("en", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });

  const dayNames = [
    "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday", "Sunday"
  ];

  const today = formatDate(new Date());

  for (let i = 0; i < 7; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);

    const dateString = formatDate(date);

    const dayBox = document.createElement("div");
    dayBox.className = "calendar-day";

    if (dateString === today) {
      dayBox.classList.add("today");
    }

    const heading = document.createElement("h3");
    heading.textContent = dayNames[i] + " " + date.getDate();

    dayBox.appendChild(heading);

    const sessions = studySessions.filter(
      session => session.date === dateString
    );

    if (sessions.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "No sessions";
      dayBox.appendChild(empty);
    }

    sessions.forEach(session => {
      const item = document.createElement("p");

      item.textContent =
        session.subject + " - " +
        session.duration + " min" +
        (session.completed ? " ✓" : "");

      dayBox.appendChild(item);
    });

    calendarDays.appendChild(dayBox);
  }
}

document.getElementById("prevWeek").addEventListener("click", () => {
  currentWeek.setDate(currentWeek.getDate() - 7);
  renderCalendar();
});

document.getElementById("nextWeek").addEventListener("click", () => {
  currentWeek.setDate(currentWeek.getDate() + 7);
  renderCalendar();
});


// =============================
// STUDY PROGRESS
// =============================

function renderProgress() {
  const total = studySessions.length;

  const completed = studySessions.filter(
    session => session.completed
  ).length;

  const percentage = total === 0
    ? 0
    : Math.round((completed / total) * 100);

  const totalMinutes = studySessions.reduce(
    (sum, session) => sum + Number(session.duration),
    0
  );

  document.getElementById("progressText").textContent =
    percentage + "% completed";

  document.getElementById("progressFill").style.width =
    percentage + "%";

  document.getElementById("sessionStats").textContent =
    completed + " of " + total + " sessions completed";

  document.getElementById("studyTime").textContent =
    totalMinutes + " minutes planned";
}


// =============================
// FOCUS TIMER
// =============================

const timerDisplay = document.getElementById("timerDisplay");

let timeLeft = 25 * 60;
let timerInterval = null;

function updateTimerDisplay() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  timerDisplay.textContent =
    String(minutes).padStart(2, "0") + ":" +
    String(seconds).padStart(2, "0");
}

function startCountdown() {
  if (timerInterval !== null) return;

  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      alert("Time is up! Great work!");
    }
  }, 1000);
}

document.getElementById("startTimer").addEventListener(
  "click", startCountdown
);

document.getElementById("pauseTimer").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
});

document.getElementById("resetTimer").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  timeLeft = 25 * 60;
  updateTimerDisplay();
});

document.getElementById("breakTimer").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  timeLeft = 5 * 60;
  updateTimerDisplay();
  startCountdown();
});


// =============================
// DAILY MOTIVATION
// =============================

const motivationMessages = [
  "Small steps lead to big achievements!",
  "Believe in your ability to learn!",
  "Every study session makes progress.",
  "Stay focused. Your goals are worth it!",
  "Mistakes are part of learning.",
  "Consistency is more important than perfection.",
  "You are building your future, one day at a time!",
  "Keep learning and keep growing!"
];

function showMotivation() {
  const randomIndex = Math.floor(
    Math.random() * motivationMessages.length
  );

  document.getElementById("motivationMessage").textContent =
    motivationMessages[randomIndex];
}

document.getElementById("newMotivation").addEventListener(
  "click", showMotivation
);


// =============================
// START THE APP
// =============================

saveStudySessions();
renderTasks();
renderStudySessions();
renderCalendar();
updateTimerDisplay();
showMotivation();
