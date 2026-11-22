const API_URL = "/api/tasks";

const taskList = document.getElementById("taskList");
const taskModal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");

const addTaskBtn = document.getElementById("addTaskBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelBtn = document.getElementById("cancelBtn");

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskCompleted = document.getElementById("taskCompleted");

const statusFilter = document.getElementById("statusFilter");
const modalTitle = document.getElementById("modalTitle");

let tasks = [];
let editingTaskId = null;


// Load tasks from Spring Boot
async function loadTasks() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load tasks");
        }

        tasks = await response.json();

        displayTasks();
        updateStatistics();

    } catch (error) {
        console.error(error);
        taskList.textContent = "Unable to load tasks. Please try again.";
    }
}


// Display tasks
function displayTasks() {
    taskList.innerHTML = "";

    const filter = statusFilter.value;

    const filteredTasks = tasks.filter(task => {
        if (filter === "completed") {
            return task.completed === true;
        }

        if (filter === "pending") {
            return task.completed !== true;
        }

        return true;
    });

    if (filteredTasks.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No tasks found.";
        taskList.appendChild(message);
        return;
    }

    filteredTasks.forEach(task => {
        const card = document.createElement("div");
        card.className = "task-card";

        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const description = document.createElement("p");
        description.textContent = task.description || "No description";

        const badge = document.createElement("span");
        badge.className = task.completed
            ? "task-status status-completed"
            : "task-status status-pending";

        badge.textContent = task.completed ? "Completed" : "Pending";

        info.append(title, description, badge);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => openEditModal(task));

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteTask(task.id));

        actions.append(editButton, deleteButton);
        card.append(info, actions);

        taskList.appendChild(card);
    });
}


// Update dashboard statistics
function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed === true).length;
    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;
}


// Open modal for a new task
function openAddModal() {
    editingTaskId = null;

    modalTitle.textContent = "Add New Task";
    taskForm.reset();

    taskModal.style.display = "flex";
}


// Open modal for editing
function openEditModal(task) {
    editingTaskId = task.id;

    modalTitle.textContent = "Edit Task";

    taskTitle.value = task.title;
    taskDescription.value = task.description || "";
    taskCompleted.value = String(task.completed);

    taskModal.style.display = "flex";
}


// Close modal
function closeModal() {
    taskModal.style.display = "none";
    taskForm.reset();
    editingTaskId = null;
}


// Create or update a task
taskForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const task = {
        title: taskTitle.value.trim(),
        description: taskDescription.value.trim(),
        completed: taskCompleted.value === "true"
    };

    if (!task.title) {
        alert("Task title is required.");
        return;
    }

    try {
        const url = editingTaskId
            ? `${API_URL}/${editingTaskId}`
            : API_URL;

        const method = editingTaskId ? "PUT" : "POST";

        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(task)
        });

        if (!response.ok) {
            throw new Error("Failed to save task");
        }

        closeModal();
        await loadTasks();

    } catch (error) {
        console.error(error);
        alert("Unable to save task.");
    }
});


// Delete a task
async function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Failed to delete task");
        }

        await loadTasks();

    } catch (error) {
        console.error(error);
        alert("Unable to delete task.");
    }
}


// Event listeners
addTaskBtn.addEventListener("click", openAddModal);
closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);

statusFilter.addEventListener("change", displayTasks);


// Load tasks when the page opens
loadTasks();
