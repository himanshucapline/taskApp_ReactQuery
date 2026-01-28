import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3001/tasks",
});

export const fetchTasks = async () => {
  const { data } = await api.get("?_limit=10"); // Limiting to 10 for demo
  return data;
};

export const fetchTaskById = async (id) => {
  const { data } = await api.get(`/${id}`);
  return data;
};

export const addTask = async (newTask) => {
  const { data } = await api.post("/", newTask);
  return data;
};

export const updateTask = async (task) => {
  const { data } = await api.patch(`/${task.id}`, task);
  return data;
};

export const deleteTask = async (id) => {
  await api.delete(`/${id}`);
  return id;
};
