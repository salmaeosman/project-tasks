import React, { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { Link, useParams } from "react-router-dom";
import { sqSetCache } from "../App.jsx";

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function ProgressRing({ percent = 0 }) {
  const p = Math.max(0, Math.min(100, Number(percent) || 0));
  const r = 18;
  const c = 2 * Math.PI * r;
  const dash = (p / 100) * c;

  return (
    <div className="flex items-center gap-3">
      <svg width="44" height="44" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r={r} stroke="rgba(148,163,184,0.35)" strokeWidth="6" fill="none" />
        <circle
          cx="22"
          cy="22"
          r={r}
          stroke="rgb(16 185 129)"
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c - dash}`}
          transform="rotate(-90 22 22)"
        />
      </svg>
      <div>
        <div className="text-xs font-semibold text-slate-500">Progress</div>
        <div className="text-sm font-black text-slate-900">{p}%</div>
      </div>
    </div>
  );
}

function TaskBadge({ completed }) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        completed ? "bg-emerald-100 text-emerald-900" : "bg-slate-100 text-slate-700",
      ].join(" ")}
    >
      {completed ? "Completed" : "Active"}
    </span>
  );
}

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const pid = Number(projectId);

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [progress, setProgress] = useState({
    totalTasks: 0,
    completedTasks: 0,
    progressPercent: 0,
  });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState(todayISO());

  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const sortedTasks = useMemo(() => tasks, [tasks]);

  function updateWidgetsCache(tasksList, pr) {
    sqSetCache("sq_task_stats", {
      totalTasks: pr?.totalTasks ?? 0,
      completedTasks: pr?.completedTasks ?? 0,
      progressPercent: pr?.progressPercent ?? 0,
    });

    const recent = [...(tasksList || [])]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10)
      .map((x) => ({
        id: x.id,
        title: x.title,
        dueDate: x.dueDate,
        completed: x.completed,
      }));

    sqSetCache("sq_recent_tasks", recent);
  }

  async function load() {
    setErr("");
    setLoading(true);
    try {
      const [p, t, pr] = await Promise.all([api.getProject(pid), api.listTasks(pid), api.getProgress(pid)]);
      setProject(p);
      setTasks(t);
      setProgress(pr);
      updateWidgetsCache(t, pr);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    setDueDate(todayISO());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pid]);

  async function createTask(e) {
    e.preventDefault();
    setErr("");

    if (!title.trim() || !description.trim() || !dueDate) {
      setErr("All fields are required (title, description, due date).");
      return;
    }
    if (dueDate < todayISO()) {
      setErr("The due date cannot be in the past.");
      return;
    }

    try {
      await api.createTask(pid, { title: title.trim(), description: description.trim(), dueDate });
      setTitle("");
      setDescription("");
      setDueDate(todayISO());
      await load();
    } catch (e2) {
      setErr(e2.message);
    }
  }

  async function toggle(task) {
    setErr("");
    try {
      await api.updateTaskStatus(pid, task.id, !task.completed);
      await load();
    } catch (e) {
      setErr(e.message);
    }
  }

  async function remove(task) {
    if (!confirm("Delete this task?")) return;
    setErr("");
    try {
      await api.deleteTask(pid, task.id);
      await load();
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-4xl bg-white/70 backdrop-blur border border-slate-200 p-5 shadow-soft">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Link to="/projects" className="text-xs font-semibold text-slate-500 hover:text-slate-700">
              ← Back to projects
            </Link>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 mt-1 truncate">
              {project ? project.title : "Project"}
            </h1>
            {project?.description ? <p className="text-sm text-slate-600 mt-1">{project.description}</p> : null}
          </div>

          <button
            onClick={load}
            className="shrink-0 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-soft"
            type="button"
          >
            Refresh
          </button>
        </div>
      </div>

      {err ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>
      ) : null}

      {loading ? (
        <div className="rounded-4xl bg-white/70 backdrop-blur border border-slate-200 p-5 shadow-soft text-slate-600">
          Loading...
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <div className="space-y-4">
            <div className="rounded-4xl bg-white/70 backdrop-blur border border-slate-200 p-5 shadow-soft">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-slate-500">Overview</div>
                  <div className="text-lg font-black text-slate-900 mt-0.5">My Task</div>
                  <div className="text-sm text-slate-600 mt-1">
                    {progress.completedTasks} / {progress.totalTasks} tasks completed
                  </div>
                </div>
                <ProgressRing percent={progress.progressPercent} />
              </div>

              <div className="mt-4 h-3 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-3 rounded-full bg-emerald-500"
                  style={{ width: `${Math.max(0, Math.min(100, progress.progressPercent))}%` }}
                />
              </div>
            </div>

            <form onSubmit={createTask} className="rounded-4xl bg-white/70 backdrop-blur border border-slate-200 p-5 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-black text-slate-900">Create Task</h2>
                <span className="text-xs font-semibold text-slate-500">All fields required</span>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Title</label>
                <input
                  className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  maxLength={200}
                  placeholder="e.g. Wireframe UI"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Description</label>
                <textarea
                  className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  required
                  maxLength={2000}
                  placeholder="Required details…"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Due date</label>
                <input
                  className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  type="date"
                  required
                  min={todayISO()}
                />
                <div className="mt-1 text-xs text-slate-500">Default: today. Past dates are not allowed.</div>
              </div>

              <button className="rounded-2xl bg-slate-900 text-white px-4 py-3 font-semibold hover:bg-slate-800 shadow-soft" type="submit">
                Add Task
              </button>
            </form>
          </div>

          <div className="rounded-4xl bg-white/70 backdrop-blur border border-slate-200 shadow-soft overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-black text-slate-900">Tasks</h2>
              <span className="text-xs font-semibold text-slate-500">{sortedTasks.length} item(s)</span>
            </div>

            {sortedTasks.length === 0 ? (
              <div className="p-5 text-slate-600">No tasks yet.</div>
            ) : (
              <ul className="divide-y divide-slate-200">
                {sortedTasks.map((t) => (
                  <li key={t.id} className="p-5 hover:bg-white/60">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-start gap-3">
                          <input type="checkbox" checked={t.completed} onChange={() => toggle(t)} className="h-4 w-4 mt-1" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <div
                                className={[
                                  "font-bold truncate",
                                  t.completed ? "line-through text-slate-500" : "text-slate-900",
                                ].join(" ")}
                              >
                                {t.title}
                              </div>
                              <TaskBadge completed={t.completed} />
                            </div>
                            {t.description ? <div className="text-sm text-slate-600 mt-1">{t.description}</div> : null}
                            <div className="text-xs text-slate-500 mt-2">
                              {t.dueDate ? `Due: ${t.dueDate}` : "No due date"} • Created:{" "}
                              {new Date(t.createdAt).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => remove(t)}
                        className="shrink-0 rounded-2xl border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                        type="button"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}