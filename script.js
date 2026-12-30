
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const progressPercent = document.getElementById("progressPercent");
const progressFill = document.getElementById("progressFill");

const taskCount = document.getElementById("taskCount");
const taskSectionTitle = document.getElementById("taskSectionTitle");
const emptyState = document.getElementById("emptyState");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const todayDate = document.getElementById("todayDate");

let tasks = [];
let currentFilter = "all";

const savedTasks = localStorage.getItem("tasks");

if (savedTasks !== null) {
    try {
        const parsedTasks = JSON.parse(savedTasks);

        if (Array.isArray(parsedTasks)) {
            tasks = parsedTasks.map(function(task, index) {
                if (typeof task === "string") {
                    return {
                        id: Date.now() + index,
                        text: task,
                        completed: false
                    };
                }

                return {
                    id: task.id || Date.now() + index,
                    text: task.text || "",
                    completed: Boolean(task.completed)
                };
            });
        }
    } catch (error) {
        console.error("Could not load saved tasks:", error);
    }
}

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function displayDate() {
    const date = new Date();

    todayDate.textContent = date.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function updateStatistics() {
    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalTasks.textContent = total;
    pendingTasks.textContent = pending;
    completedTasks.textContent = completed;

    progressPercent.textContent = percentage + "%";
    progressFill.style.width = percentage + "%";
}

function getFilteredTasks() {
    if (currentFilter === "pending") {
        return tasks.filter(function(task) {
            return !task.completed;
        });
    }

    if (currentFilter === "completed") {
        return tasks.filter(function(task) {
            return task.completed;
        });
    }

    return tasks;
}

function displayTasks() {
    taskList.innerHTML = "";

    const filteredTasks = getFilteredTasks();

    taskCount.textContent = filteredTasks.length +
        (filteredTasks.length === 1 ? " task" : " tasks");

    emptyState.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    filteredTasks.forEach(function(task) {
        const li = document.createElement("li");

        const span = document.createElement("span");
        span.textContent = task.text;
        span.classList.add("task-text");

        if (task.completed) {
            span.classList.add("completed");
        }

        span.addEventListener("click", function() {
            task.completed = !task.completed;

            saveTasks();
            displayTasks();
        });

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.classList.add("edit-btn");

        editBtn.addEventListener("click", function() {
            startEditing(task, li);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.classList.add("delete-btn");

        deleteBtn.addEventListener("click", function() {
            tasks = tasks.filter(function(item) {
                return item.id !== task.id;
            });

            saveTasks();
            displayTasks();
        });

        li.appendChild(span);
        li.appendChild(editBtn);
        li.appendChild(deleteBtn);

        taskList.appendChild(li);
    });

    updateStatistics();
}

function startEditing(task, li) {
    li.innerHTML = "";

    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.value = task.text;
    editInput.classList.add("edit-input");

    const saveBtn = document.createElement("button");
    saveBtn.textContent = "Save";
    saveBtn.classList.add("save-btn");

    const cancelBtn = document.createElement("button");
    cancelBtn.textContent = "Cancel";
    cancelBtn.classList.add("cancel-btn");

    function saveEdit() {
        const updatedText = editInput.value.trim();

        if (updatedText === "") {
            alert("Task cannot be empty!");
            editInput.focus();
            return;
        }

        task.text = updatedText;

        saveTasks();
        displayTasks();
    }

    saveBtn.addEventListener("click", saveEdit);

    cancelBtn.addEventListener("click", function() {
        displayTasks();
    });

    editInput.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            saveEdit();
        }

        if (event.key === "Escape") {
            displayTasks();
        }
    });

    li.appendChild(editInput);
    li.appendChild(saveBtn);
    li.appendChild(cancelBtn);

    editInput.focus();
}

function addTask() {
    const taskText = taskInput.value.trim();

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    const newTask = {
        id: Date.now() + Math.random(),
        text: taskText,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();

    taskInput.value = "";

    currentFilter = "all";
    updateActiveNavigation();

    displayTasks();
    taskInput.focus();
}

function updateActiveNavigation() {
    const navItems = document.querySelectorAll(".nav-item");

    navItems.forEach(function(item) {
        item.classList.remove("active");

        if (item.dataset.filter === currentFilter) {
            item.classList.add("active");
        }
    });

    if (currentFilter === "all") {
        taskSectionTitle.textContent = "All Tasks";
    } else if (currentFilter === "pending") {
        taskSectionTitle.textContent = "Pending Tasks";
    } else {
        taskSectionTitle.textContent = "Completed Tasks";
    }
}

function clearCompletedTasks() {
    const completed = tasks.filter(function(task) {
        return task.completed;
    });

    if (completed.length === 0) {
        alert("There are no completed tasks to clear.");
        return;
    }

    const confirmation = confirm(
        "Are you sure you want to delete all completed tasks?"
    );

    if (!confirmation) {
        return;
    }

    tasks = tasks.filter(function(task) {
        return !task.completed;
    });

    saveTasks();
    displayTasks();
}

const navItems = document.querySelectorAll(".nav-item");

navItems.forEach(function(item) {
    item.addEventListener("click", function() {
        currentFilter = item.dataset.filter;

        updateActiveNavigation();
        displayTasks();
    });
});

addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addTask();
    }
});

clearCompletedBtn.addEventListener("click", clearCompletedTasks);

displayDate();
updateActiveNavigation();
displayTasks();
