const API_URL = "http://localhost:5000/tasks";

// Global variables
let currentFilter = "all";   // all, completed, pending
let currentSort = "newest";  // newest, oldest
let searchQuery = "";        // search input

// Fetch tasks and display
async function fetchTasks() {
  const res = await fetch(API_URL);
  const tasks = await res.json();
  const taskList = document.getElementById("taskList");
  taskList.innerHTML = "";

  tasks
    .filter(task => {
      // Filter by status
      if (currentFilter === "completed" && !task.completed) return false;
      if (currentFilter === "pending" && task.completed) return false;

      // Filter by search query
      if (searchQuery.trim() === "") return true;
      const q = searchQuery.toLowerCase();
      return task.title.toLowerCase().includes(q) || 
             (task.description && task.description.toLowerCase().includes(q));
    })
    .sort((a, b) => {
      if (currentSort === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
      else return new Date(a.createdAt) - new Date(b.createdAt);
    })
    .forEach(task => {
      const li = document.createElement("li");
      li.innerHTML = `<strong>${task.title}</strong>: ${task.description || ''}`;
      
      // Strike-through completed tasks
      if (task.completed) li.classList.add("completed");

      // Toggle complete on click
      li.addEventListener("click", () => toggleComplete(task._id, !task.completed));

      // Delete button
      const delBtn = document.createElement("button");
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", e => {
        e.stopPropagation();
        deleteTask(task._id);
      });
      li.appendChild(delBtn);

      // Edit button
      const editBtn = document.createElement("button");
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", e => {
        e.stopPropagation();
        editTask(task._id, task.title, task.description);
      });
      li.appendChild(editBtn);

      taskList.appendChild(li);
    });
}

// Add new task
async function addTask(title, description) {
  await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, description })
  });
  fetchTasks();
}

// Toggle complete
async function toggleComplete(id, completed) {
  await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed })
  });
  fetchTasks();
}

// Delete task
async function deleteTask(id) {
  await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  fetchTasks();
}

// Edit task
async function editTask(id, currentTitle, currentDesc) {
  const newTitle = prompt("Edit Task Title:", currentTitle);
  if (newTitle === null) return;
  const newDesc = prompt("Edit Task Description:", currentDesc);
  await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: newTitle, description: newDesc })
  });
  fetchTasks();
}

// Handle form submission
document.getElementById("taskForm").addEventListener("submit", e => {
  e.preventDefault();
  const title = document.getElementById("title").value;
  const description = document.getElementById("description").value;
  if(title.trim()) addTask(title, description);
  document.getElementById("title").value = "";
  document.getElementById("description").value = "";
});

// Filter buttons
document.getElementById("allBtn").addEventListener("click", () => {
  currentFilter = "all";
  fetchTasks();
});
document.getElementById("completedBtn").addEventListener("click", () => {
  currentFilter = "completed";
  fetchTasks();
});
document.getElementById("pendingBtn").addEventListener("click", () => {
  currentFilter = "pending";
  fetchTasks();
});

// Sorting buttons
document.getElementById("newestBtn").addEventListener("click", () => {
  currentSort = "newest";
  fetchTasks();
});
document.getElementById("oldestBtn").addEventListener("click", () => {
  currentSort = "oldest";
  fetchTasks();
});

// Search input
document.getElementById("searchInput").addEventListener("input", e => {
  searchQuery = e.target.value;
  fetchTasks();
});

// Initial fetch
fetchTasks();