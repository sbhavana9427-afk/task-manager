async function fetchTasks() {
  const res = await fetch(API_URL);
  const tasks = await res.json();
  const taskList = document.getElementById("taskList");
  taskList.innerHTML = "";

  tasks
    .filter(task => {
      // Filter by current filter (all/completed/pending)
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
        e.stopPropagation(); // prevent toggle complete when deleting
        deleteTask(task._id);
      });
      li.appendChild(delBtn);

      // Edit button
      const editBtn = document.createElement("button");
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", e => {
        e.stopPropagation(); // prevent toggle complete when editing
        editTask(task._id, task.title, task.description);
      });
      li.appendChild(editBtn);

      taskList.appendChild(li);
    });
}