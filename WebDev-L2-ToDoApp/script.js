
// =====================================
// TASKLY - SMART TASK MANAGER
// =====================================

const taskList = document.getElementById("taskList");
const taskModal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");

const openTaskModal = document.getElementById("openTaskModal");
const closeTaskModal = document.getElementById("closeTaskModal");
const cancelTask = document.getElementById("cancelTask");

const taskName = document.getElementById("taskName");
const taskDescription = document.getElementById("taskDescription");
const taskDate = document.getElementById("taskDate");
const taskPriority = document.getElementById("taskPriority");

const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");

const pageTitle = document.getElementById("pageTitle");
const modalTitle = document.getElementById("modalTitle");
const saveTaskBtn = document.getElementById("saveTaskBtn");

let tasks = JSON.parse(localStorage.getItem("tasklyTasks")) || [];
let currentFilter = "all";
let editingTaskId = null;

// =====================================
// DATE
// =====================================

const today = new Date();
today.setHours(0, 0, 0, 0);

const todayString = getLocalDateString(today);

document.getElementById("currentDate").textContent =
    today.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric"
    });

taskDate.min = todayString;

function getLocalDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
    if (!dateString) return "No due date";

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

// =====================================
// SAVE TASKS
// =====================================

function saveTasks() {
    localStorage.setItem("tasklyTasks", JSON.stringify(tasks));
}

// =====================================
// MODAL CONTROLS
// =====================================

function showModal() {
    taskModal.classList.add("show");
    taskName.focus();
}

function hideModal() {
    taskModal.classList.remove("show");
    taskForm.reset();
    editingTaskId = null;

    modalTitle.textContent = "Create a task";
    saveTaskBtn.textContent = "Create Task";
    taskDate.min = todayString;
}

openTaskModal.addEventListener("click", () => {
    editingTaskId = null;
    taskForm.reset();

    modalTitle.textContent = "Create a task";
    saveTaskBtn.textContent = "Create Task";
    taskDate.min = todayString;

    showModal();
});

closeTaskModal.addEventListener("click", hideModal);
cancelTask.addEventListener("click", hideModal);

taskModal.addEventListener("click", (event) => {
    if (event.target === taskModal) {
        hideModal();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && taskModal.classList.contains("show")) {
        hideModal();
    }
});

// =====================================
// ADD AND EDIT TASKS
// =====================================

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = taskName.value.trim();
    const description = taskDescription.value.trim();
    const date = taskDate.value;
    const priority = taskPriority.value;

    if (!name || !date) {
        alert("Please enter a task name and due date.");
        return;
    }

    if (editingTaskId !== null) {
        const task = tasks.find(item => item.id === editingTaskId);

        if (task) {
            task.name = name;
            task.description = description;
            task.date = date;
            task.priority = priority;
        }
    } else {
        const newTask = {
            id: Date.now(),
            name,
            description,
            date,
            priority,
            completed: false
        };

        tasks.unshift(newTask);
    }

    saveTasks();
    renderTasks();
    hideModal();
});

// =====================================
// EDIT TASK
// =====================================

function editTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    editingTaskId = id;

    taskName.value = task.name;
    taskDescription.value = task.description;
    taskDate.value = task.date;
    taskDate.min = "";
    taskPriority.value = task.priority;

    modalTitle.textContent = "Edit your task";
    saveTaskBtn.textContent = "Save Changes";

    showModal();
}

// =====================================
// DELETE TASK
// =====================================

function deleteTask(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}

// =====================================
// COMPLETE TASK
// =====================================

function toggleTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    task.completed = !task.completed;

    saveTasks();
    renderTasks();
}

// =====================================
// FILTER TASKS
// =====================================

function getFilteredTasks() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedPriority = priorityFilter.value;

    return tasks.filter(task => {

        const matchesSearch =
            task.name.toLowerCase().includes(searchText) ||
            (task.description || "").toLowerCase().includes(searchText);

        const matchesPriority =
            selectedPriority === "all" ||
            task.priority === selectedPriority;

        let matchesCategory = true;

        if (currentFilter === "today") {
            matchesCategory = task.date === todayString;
        }

        if (currentFilter === "upcoming") {
            matchesCategory = task.date > todayString && !task.completed;
        }

        if (currentFilter === "completed") {
            matchesCategory = task.completed;
        }

        if (currentFilter === "all") {
            matchesCategory = true;
        }

        return matchesSearch && matchesPriority && matchesCategory;
    });
}

// =====================================
// RENDER EMPTY STATE
// =====================================

function renderEmptyState() {

    if (tasks.length === 0 && currentFilter === "all") {

        taskList.innerHTML = `
            <div class="empty-state">

                <img
                    src="assets/images/taskly-empty.jpg"
                    alt="No tasks yet illustration"
                    class="empty-state-image"
                >

                <h3>No tasks yet!</h3>

                <p>
                    Create your first task and start organizing your day.
                </p>

            </div>
        `;

    } else {

        taskList.innerHTML = `
            <div class="empty-state">

                <h3>No tasks found</h3>

                <p>
                    Try adding a new task or changing your filters.
                </p>

            </div>
        `;
    }
}

// =====================================
// RENDER TASKS
// =====================================

function renderTasks() {
    const filteredTasks = getFilteredTasks();

    if (filteredTasks.length === 0) {
        renderEmptyState();
    } else {

        taskList.innerHTML = filteredTasks.map(task => `
            <article class="task-card ${task.completed ? "is-completed" : ""}">

                <button
                    class="task-check"
                    data-action="toggle"
                    data-id="${task.id}"
                    aria-label="${task.completed ? "Mark as incomplete" : "Mark as complete"}"
                    title="Toggle completion"
                >
                    ${task.completed ? "✓" : ""}
                </button>

                <div class="task-details">

                    <h3>${escapeHTML(task.name)}</h3>

                    ${task.description ? `
                        <p>${escapeHTML(task.description)}</p>
                    ` : ""}

                    <div class="task-meta">

                        <span class="priority ${escapeHTML(task.priority)}">
                            ${escapeHTML(task.priority.toUpperCase())} PRIORITY
                        </span>

                        <span class="due-date">
                            ◷ ${formatDate(task.date)}
                        </span>

                    </div>

                </div>

                <div class="task-actions">

                    <button
                        data-action="edit"
                        data-id="${task.id}"
                        aria-label="Edit task"
                        title="Edit task"
                    >✎</button>

                    <button
                        data-action="delete"
                        data-id="${task.id}"
                        aria-label="Delete task"
                        title="Delete task"
                    >×</button>

                </div>

            </article>
        `).join("");
    }

    updateStatistics();
}

// =====================================
// SAFE HTML TEXT
// =====================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// =====================================
// TASK ACTIONS
// =====================================

taskList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === "toggle") toggleTask(id);
    if (action === "edit") editTask(id);
    if (action === "delete") deleteTask(id);
});

// =====================================
// STATISTICS
// =====================================

function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("allCount").textContent = total;

    document.getElementById("todayCount").textContent =
        tasks.filter(task => task.date === todayString).length;

    updateProgress();
}

// =====================================
// PRODUCTIVITY PROGRESS
// =====================================

function updateProgress() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    let progressSection = document.getElementById("progressSection");

    if (!progressSection) {
        const banner = document.querySelector(".welcome-banner");

        if (!banner) return;

        progressSection = document.createElement("section");
        progressSection.id = "progressSection";
        progressSection.className = "progress-section";

        progressSection.innerHTML = `
            <div class="progress-heading">

                <div>
                    <span class="progress-label">YOUR PRODUCTIVITY</span>
                    <h3>You're making progress!</h3>
                    <p>Every completed task brings you closer to your goals.</p>
                </div>

                <div class="progress-percentage" id="progressPercentage">
                    0%
                </div>

            </div>

            <div
                class="progress-track"
                role="progressbar"
                aria-label="Task completion progress"
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow="0"
            >
                <div class="progress-fill" id="progressFill"></div>
            </div>

            <div class="progress-footer">
                <span id="progressMessage">Let's get started!</span>
                <span id="progressCount">0 of 0 tasks completed</span>
            </div>
        `;

        banner.insertAdjacentElement("afterend", progressSection);
    }

    document.getElementById("progressPercentage").textContent =
        `${percentage}%`;

    document.getElementById("progressFill").style.width =
        `${percentage}%`;

    document.querySelector(".progress-track").setAttribute(
        "aria-valuenow",
        percentage
    );

    document.getElementById("progressCount").textContent =
        `${completed} of ${total} tasks completed`;

    let message = "Let's get started!";

    if (percentage === 100 && total > 0) {
        message = "Amazing! All tasks completed!";
    } else if (percentage >= 75) {
        message = "Almost there! Keep going!";
    } else if (percentage >= 50) {
        message = "Great work! You're doing well!";
    } else if (percentage > 0) {
        message = "Good start! Keep it up!";
    }

    document.getElementById("progressMessage").textContent = message;
}

// =====================================
// SIDEBAR NAVIGATION
// =====================================

const navItems = document.querySelectorAll(".nav-item");

navItems.forEach(button => {
    button.addEventListener("click", () => {

        navItems.forEach(item => item.classList.remove("active"));
        button.classList.add("active");

        currentFilter = button.dataset.filter;

        const titles = {
            all: "All Tasks",
            today: "Today",
            upcoming: "Upcoming",
            completed: "Completed"
        };

        pageTitle.innerHTML = `${titles[currentFilter]}<span>.</span>`;

        renderTasks();
    });
});

// =====================================
// SEARCH AND PRIORITY FILTER
// =====================================

searchInput.addEventListener("input", renderTasks);
priorityFilter.addEventListener("change", renderTasks);

// =====================================
// INITIALIZE APP
// =====================================

renderTasks();
