import React, { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { Link } from "react-router-dom";
import { sqSetCache } from "../App.jsx";

function StatPill({ label, value, tone = "slate" }) {
  const toneCls = {
    slate: "from-slate-50 to-white",
    emerald: "from-emerald-50 to-white",
    amber: "from-amber-50 to-white",
    blue: "from-blue-50 to-white",
  }[tone];

  return (
    <div className={`rounded-2xl border border-slate-200 bg-linear-to-br ${toneCls} px-3 py-2 shadow-soft`}>
      <div className="text-[11px] font-semibold text-slate-500">{label}</div>
      <div className="text-sm font-black text-slate-900">{value}</div>
    </div>
  );
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [query, setQuery] = useState("");

  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setErr("");
    setLoading(true);
    try {
      const data = await api.listProjects();
      setProjects(data);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((p) => (p.title || "").toLowerCase().includes(q));
  }, [projects, query]);

  // LIVE update while typing (depends on query + filtered)
  useEffect(() => {
    sqSetCache("sq_projects_stats", { total: projects.length, filtered: filtered.length });
  }, [projects.length, filtered.length, query]);

  async function createProject(e) {
    e.preventDefault();
    setErr("");
    try {
      await api.createProject(title, description || null);
      setTitle("");
      setDescription("");
      await load();
    } catch (e2) {
      setErr(e2.message);
    }
  }

  return (
    <div className="space-y-4">
      {/* Header card like "Delivery Tracking Overview" */}
      <div className="rounded-4xl bg-white/70 backdrop-blur border border-slate-200 p-5 shadow-soft">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-500">Dashboard</div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 mt-1">Projects</h1>
            <p className="text-sm text-slate-600 mt-1">
              Create a project, then manage tasks inside it. Widgets update live.
            </p>

            <div className="mt-4">
              <label className="text-xs font-semibold text-slate-600">Search projects</label>
              <input
                className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a project name…"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <StatPill label="Total" value={loading ? "…" : projects.length} tone="blue" />
            <StatPill label="Shown" value={loading ? "…" : filtered.length} tone="emerald" />
            <button
              onClick={load}
              className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-soft"
              type="button"
            >
              Refresh
            </button>
          </div>
        </div>
      </div>

      {err ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>
      ) : null}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <form onSubmit={createProject} className="rounded-4xl bg-white/70 backdrop-blur border border-slate-200 p-5 shadow-soft space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-black text-slate-900">Add new shipment (Project)</h2>
            <span className="text-xs font-semibold text-slate-500">Quick create</span>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">Title</label>
            <input
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={120}
              placeholder="e.g. Hero Projects"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">Description (optional)</label>
            <textarea
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={1000}
              rows={4}
              placeholder="What is this project about?"
            />
          </div>

          <button className="rounded-2xl bg-slate-900 text-white px-4 py-3 font-semibold hover:bg-slate-800 shadow-soft" type="submit">
            Create
          </button>
        </form>

        <div className="rounded-4xl bg-white/70 backdrop-blur border border-slate-200 shadow-soft overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-black text-slate-900">My Projects</h2>
            <span className="text-xs font-semibold text-slate-500">{loading ? "Loading…" : `${filtered.length} project(s)`}</span>
          </div>

          {loading ? (
            <div className="p-5 text-slate-600">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="p-5 text-slate-600">No matching projects.</div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {filtered.map((p) => (
                <li key={p.id} className="p-5 hover:bg-white/60">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <Link to={`/projects/${p.id}`} className="font-bold text-slate-900 hover:underline">
                        {p.title}
                      </Link>
                      {p.description ? <div className="text-sm text-slate-600 mt-1">{p.description}</div> : null}
                      <div className="text-xs text-slate-500 mt-2">Created: {new Date(p.createdAt).toLocaleString()}</div>
                    </div>

                    <Link
                      to={`/projects/${p.id}`}
                      className="shrink-0 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Open →
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}