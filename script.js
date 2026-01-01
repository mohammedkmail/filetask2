let tasks = []
let filter = "all"
let currentAction = null
let currentTaskIndex = null

function loadTasks() {
  const savedTasks = localStorage.getItem("todoTasks")
  if (savedTasks) {
    tasks = JSON.parse(savedTasks)
  }
}

function saveTasks() {
  localStorage.setItem("todoTasks", JSON.stringify(tasks))
}

function addTask() {
  const taskInput = document.getElementById("taskInput")
  const errorMessage = document.getElementById("errorMessage")
  const taskText = taskInput.value.trim()

  errorMessage.textContent = ""

  if (!taskText) {
    errorMessage.textContent = "The task cannot be empty!"
    return
  }

  if (/^\d/.test(taskText)) {
    errorMessage.textContent = "The task cannot start with a number!"
    return
  }

  if (taskText.length < 5) {
    errorMessage.textContent = "The task must be at least 5 characters long!"
    return
  }

  // Show confirmation popup for adding task
  currentAction = { type: "add", data: taskText }
  showPopup(`Are you sure you want to add task: "${taskText}"?`)
}

function renderTasks() {
  const taskList = document.getElementById("taskList")
  taskList.innerHTML = ""

  const filteredTasks = tasks.filter((task) => {
    if (filter === "all") return true
    if (filter === "done") return task.done
    if (filter === "todo") return !task.done
  })

  filteredTasks.forEach((task, index) => {
    const li = document.createElement("li")
    li.className = "task-item"

    const span = document.createElement("span")
    span.textContent = task.text
    if (task.done) span.style.textDecoration = "line-through"

    const actions = document.createElement("div")
    actions.className = "actions"

    const editButton = document.createElement("button")
    editButton.className = "edit-btn"
    editButton.textContent = "✏️"
    editButton.onclick = () => showEditPopup(index)

    const deleteButton = document.createElement("button")
    deleteButton.className = "delete-btn"
    deleteButton.textContent = "🗑️"
    deleteButton.onclick = () => showDeletePopup(index)

    const checkbox = document.createElement("input")
    checkbox.type = "checkbox"
    checkbox.checked = task.done
    checkbox.onchange = () => toggleTaskDone(index)

    actions.appendChild(editButton)
    actions.appendChild(deleteButton)

    li.appendChild(span)
    li.appendChild(actions)
    li.appendChild(checkbox)

    taskList.appendChild(li)
  })
}

function toggleTaskDone(index) {
  tasks[index].done = !tasks[index].done
  saveTasks()
  renderTasks()
}

function showEditPopup(index) {
  currentTaskIndex = index
  document.getElementById("editInput").value = tasks[index].text
  document.getElementById("editErrorMessage").textContent = ""
  document.getElementById("editPopup").classList.add("active")
}

function confirmEdit() {
  const newText = document.getElementById("editInput").value.trim()
  const errorMessage = document.getElementById("editErrorMessage")

  errorMessage.textContent = ""

  if (!newText) {
    errorMessage.textContent = "The task cannot be empty!"
    return
  }
  if (/^\d/.test(newText)) {
    errorMessage.textContent = "The task cannot start with a number!"
    return
  }
  if (newText.length < 5) {
    errorMessage.textContent = "The task must be at least 5 characters long!"
    return
  }

  tasks[currentTaskIndex].text = newText
  saveTasks()
  renderTasks()
  cancelEdit()
}

function cancelEdit() {
  document.getElementById("editPopup").classList.remove("active")
  currentTaskIndex = null
}

// Modified showDeletePopup to set currentAction
function showDeletePopup(index) {
  currentAction = { type: "delete", index: index }
  showPopup(`Are you sure you want to delete task: "${tasks[index].text}"?`)
}

function showPopup(message) {
  document.getElementById("popupMessage").textContent = message
  document.getElementById("confirmationPopup").classList.add("active")
}

function confirmAction() {
  if (!currentAction) return

  if (currentAction.type === "add") {
    const taskInput = document.getElementById("taskInput")
    tasks.push({ text: currentAction.data, done: false })
    taskInput.value = ""
    saveTasks()
    renderTasks()
  } else if (currentAction.type === "delete") {
    tasks.splice(currentAction.index, 1)
    saveTasks()
    renderTasks()
  } else if (currentAction.type === "deleteDone") {
    tasks = tasks.filter((task) => !task.done)
    saveTasks()
    renderTasks()
  } else if (currentAction.type === "deleteAll") {
    tasks = []
    saveTasks()
    renderTasks()
  }

  cancelAction()
}

function cancelAction() {
  document.getElementById("confirmationPopup").classList.remove("active")
  currentAction = null
}

function showDeleteDonePopup() {
  const doneCount = tasks.filter((task) => task.done).length
  if (doneCount === 0) {
    alert("No completed tasks to delete!")
    return
  }
  currentAction = { type: "deleteDone" }
  showPopup(`Are you sure you want to delete ${doneCount} completed task(s)?`)
}

function showDeleteAllPopup() {
  if (tasks.length === 0) {
    alert("No tasks to delete!")
    return
  }
  currentAction = { type: "deleteAll" }
  showPopup(`Are you sure you want to delete all ${tasks.length} task(s)?`)
}

function filterTasks(type) {
  filter = type
  renderTasks()
}

loadTasks()
renderTasks()
