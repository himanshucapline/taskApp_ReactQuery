import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchTasks, addTask, updateTask, deleteTask } from "./api";

function App() {
  const [taskTitle, setTaskTitle] = useState("");
  const queryClient = useQueryClient();

  // --- 1. READ (Get all tasks) ---
  const {
    data: tasks,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["tasks"],
    queryFn: fetchTasks,
  });

  // --- 2. CREATE (Add new task) ---
  const addMutation = useMutation({
    mutationFn: addTask,
    onSuccess: () => {
      // This triggers a fresh GET request to your db.json
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      setTaskTitle("");
    },
  });

  // --- 3. UPDATE (Edit/Toggle task) ---
  const updateMutation = useMutation({
    mutationFn: updateTask,
    onSuccess: () => queryClient.invalidateQueries(["tasks"]),
  });

  // --- 4. DELETE (Remove task) ---
  const deleteMutation = useMutation({
    mutationFn: deleteTask,
    onSuccess: () => queryClient.invalidateQueries(["tasks"]),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    addMutation.mutate({ title: taskTitle, completed: false });
  };

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error loading tasks.</div>;

  return (
    <div className="app-container">
      <h1>Task Manager</h1>

      {/* ADD TASK FORM */}
      <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="What needs to be done?"
          value={taskTitle}
          onChange={(e) => setTaskTitle(e.target.value)}
        />
        <button type="submit" disabled={addMutation.isPending}>
          {addMutation.isPending ? "Adding..." : "Add Task"}
        </button>
      </form>

      {/* TASK LIST */}
      <ul className="task-list">
        {tasks.map((task) => (
          <li key={task.id} className={task.completed ? "completed" : ""}>
            <div className="task-content">
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() =>
                  updateMutation.mutate({ ...task, completed: !task.completed })
                }
              />
              {/* EDIT LOGIC: For simplicity, we use prompt, but you can use an input field */}
              <span
                onClick={() => {
                  const newTitle = prompt("Edit Task:", task.title);
                  if (newTitle)
                    updateMutation.mutate({ ...task, title: newTitle });
                }}
              >
                {task.title}
              </span>
            </div>

            <button
              className="delete-btn"
              onClick={() => {
                if (window.confirm("Delete this task?"))
                  deleteMutation.mutate(task.id);
              }}
            >
              {deleteMutation.isPending ? "..." : "Delete"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
