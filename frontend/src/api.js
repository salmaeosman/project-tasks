const API_BASE = "http://localhost:8080/api";

export function getToken() {
  return localStorage.getItem("token");
}
export function setToken(token) {
  localStorage.setItem("token", token);
}
export function clearToken() {
  localStorage.removeItem("token");
  localStorage.removeItem("email");
  localStorage.removeItem("fullName");
}

async function request(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    const message = data?.message || `HTTP ${res.status}`;
    throw new Error(message);
  }
  return data;
}

export const api = {
  login: (email, password) => request("/auth/login", { method: "POST", body: { email, password } }),

  listProjects: () => request("/projects"),
  createProject: (title, description) => request("/projects", { method: "POST", body: { title, description } }),
  getProject: (id) => request(`/projects/${id}`),
  getProgress: (id) => request(`/projects/${id}/progress`),

  listTasks: (projectId) => request(`/projects/${projectId}/tasks`),
  createTask: (projectId, task) => request(`/projects/${projectId}/tasks`, { method: "POST", body: task }),
  updateTaskStatus: (projectId, taskId, completed) =>
    request(`/projects/${projectId}/tasks/${taskId}`, { method: "PATCH", body: { completed } }),
  deleteTask: (projectId, taskId) => request(`/projects/${projectId}/tasks/${taskId}`, { method: "DELETE" })
};