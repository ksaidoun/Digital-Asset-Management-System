class Task {
    constructor(id, text, subtasks) {
        this.id = id;
        this.text = text;
        this.subtasks = subtasks;
    }
}

class Subtask {
    constructor(id, text, assets) {
        this.id = id;
        this.text = text;
        this.assets = assets;
    }
}

var tasks = [];
var activeTaskId = null;

const workflowModal = document.getElementById("modal");
const taskInput = document.getElementById("taskInput");
const subtaskInput = document.getElementById("subtaskInput");
const taskList = document.getElementById("taskList");
const subtaskList = document.getElementById("subtaskList");

function getTask(taskId) {
    return tasks.find(function(task) {
        return task.id === Number(taskId);
    }) || null;
}

function renderTasks() {
    taskList.innerHTML = "";

    if (!tasks.length) {
        const emptyState = document.createElement("li");
        emptyState.className = "workflow-empty";
        emptyState.textContent = "No workflow tasks yet. Add a task to start organizing content work.";
        taskList.appendChild(emptyState);
        return;
    }

    tasks.forEach(function(task) {
        const taskItem = document.createElement("li");
        taskItem.className = "workflow-task";

        const header = document.createElement("div");
        header.className = "workflow-task-header";

        const textWrap = document.createElement("div");
        const title = document.createElement("h3");
        title.className = "workflow-task-title";
        title.textContent = task.text;
        const meta = document.createElement("p");
        meta.className = "workflow-task-meta";
        meta.textContent = task.subtasks.length === 1 ? "1 subtask" : task.subtasks.length + " subtasks";
        textWrap.appendChild(title);
        textWrap.appendChild(meta);

        const actionRow = document.createElement("div");
        actionRow.className = "workflow-actions";

        const openButton = document.createElement("button");
        openButton.type = "button";
        openButton.textContent = "Manage Subtasks";
        openButton.addEventListener("click", function() {
            openModal(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "secondary-action";
        deleteButton.textContent = "Delete Task";
        deleteButton.addEventListener("click", function() {
            tasks = tasks.filter(function(existingTask) {
                return existingTask.id !== task.id;
            });

            if (activeTaskId === task.id) {
                closeModal();
            }

            renderTasks();
        });

        actionRow.appendChild(openButton);
        actionRow.appendChild(deleteButton);
        header.appendChild(textWrap);
        header.appendChild(actionRow);
        taskItem.appendChild(header);

        if (task.subtasks.length) {
            const previewList = document.createElement("div");
            previewList.className = "workflow-subtask-preview";

            task.subtasks.slice(0, 4).forEach(function(subtask) {
                const pill = document.createElement("span");
                pill.className = "workflow-subtask-pill";
                pill.textContent = subtask.text;
                previewList.appendChild(pill);
            });

            taskItem.appendChild(previewList);
        }

        taskList.appendChild(taskItem);
    });
}

function renderSubtasks(task) {
    subtaskList.innerHTML = "";

    if (!task.subtasks.length) {
        const emptyState = document.createElement("li");
        emptyState.className = "workflow-empty";
        emptyState.textContent = "No subtasks yet. Add one to break this task into actionable steps.";
        subtaskList.appendChild(emptyState);
        return;
    }

    task.subtasks.forEach(function(subtask) {
        const subtaskRow = document.createElement("li");
        subtaskRow.className = "workflow-subtask-row";

        const text = document.createElement("p");
        text.textContent = subtask.text;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "secondary-action";
        deleteButton.textContent = "Remove";
        deleteButton.addEventListener("click", function() {
            task.subtasks = task.subtasks.filter(function(existingSubtask) {
                return existingSubtask.id !== subtask.id;
            });
            renderSubtasks(task);
            renderTasks();
        });

        subtaskRow.appendChild(text);
        subtaskRow.appendChild(deleteButton);
        subtaskList.appendChild(subtaskRow);
    });
}

function addTask() {
    const taskText = taskInput.value.trim();

    if (!taskText) {
        return;
    }

    // New tasks are shown first so recent work stays closest to the input.
    tasks.unshift(new Task(Date.now(), taskText, []));
    taskInput.value = "";
    renderTasks();
}

function openModal(taskId) {
    const task = getTask(taskId);

    if (!task) {
        return;
    }

    activeTaskId = task.id;
    workflowModal.dataset.taskId = task.id;
    renderSubtasks(task);
    workflowModal.style.display = "block";
    subtaskInput.focus();
}

function closeModal() {
    workflowModal.style.display = "none";
    workflowModal.dataset.taskId = "";
    activeTaskId = null;
    subtaskInput.value = "";
}

function addSubtask() {
    const task = getTask(workflowModal.dataset.taskId);
    const subtaskText = subtaskInput.value.trim();

    if (!task || !subtaskText) {
        return;
    }

    task.subtasks.push(new Subtask(Date.now(), subtaskText, []));
    subtaskInput.value = "";
    renderSubtasks(task);
    renderTasks();
    subtaskInput.focus();
}

taskInput.addEventListener("keyup", function(event) {
    if (event.key === "Enter") {
        addTask();
    }
});

subtaskInput.addEventListener("keyup", function(event) {
    if (event.key === "Enter") {
        addSubtask();
    }
});

workflowModal.addEventListener("click", function(event) {
    if (event.target === workflowModal) {
        closeModal();
    }
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape" && workflowModal.style.display === "block") {
        closeModal();
    }
});

renderTasks();
