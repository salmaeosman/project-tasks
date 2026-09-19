import React, { useEffect, useMemo } from "react";
import { Routes, Route, Navigate, Link, useNavigate, useLocation } from "react-router-dom";
import { SpeedInsights } from '@vercel/speed-insights/react';
import LoginPage from "./pages/LoginPage.jsx";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import ProjectDetailPage from "./pages/ProjectDetailPage.jsx";
import { getToken, clearToken } from "./api.js";

function Protected({ children }) {
  return getToken() ? children : <Navigate to="/login" replace />;
}

function NavItem({ to, label, hint }) {
  const location = useLocation();
  const active = location.pathname === to || (to !== "/" && location.pathname.startsWith(to));

  return (
    <Link
      to={to}
      className={[
        "group flex items-center justify-between rounded-2xl px-3 py-2 text-sm border",
        active
          ? "bg-slate-900 text-white border-slate-900 shadow-soft"
          : "bg-white/70 backdrop-blur text-slate-700 hover:bg-white border-slate-200",
      ].join(" ")}
    >
      <span className="font-semibold">{label}</span>
      {hint ? (
        <span
          className={[
            "text-[11px] rounded-full px-2 py-0.5",
            active ? "bg-white/15 text-white" : "bg-slate-100 text-slate-600",
          ].join(" ")}
        >
          {hint}
        </span>
      ) : null}
    </Link>
  );
}

function Pill({ children, tone = "slate" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-700",
    yellow: "bg-amber-100 text-amber-900",
    green: "bg-emerald-100 text-emerald-900",
    blue: "bg-blue-100 text-blue-900",
    red: "bg-red-100 text-red-900",
    lime: "bg-lime-100 text-lime-900",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone] || tones.slate}`}>
      {children}
    </span>
  );
}

/**
 * Reads live widget data from localStorage and re-renders automatically
 * when pages update the cache (via storage event + custom event).
 */
function useLocalStorageJSON(key, fallback) {
  const read = () => {
    try {
      const raw = localStorage.getItem(key);
      if (raw == null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  };

  const [value, setValue] = React.useState(read);

  useEffect(() => {
    const onStorage = (e) => {
      if (!e || e.key === key) setValue(read());
    };
    const onCustom = (e) => {
      if (!e?.detail || e.detail.key === key) setValue(read());
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("sq:ls", onCustom);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("sq:ls", onCustom);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return value;
}

// helper: write + notify (same tab)
export function sqSetCache(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("sq:ls", { detail: { key } }));
}
export function sqRemoveCache(key) {
  localStorage.removeItem(key);
  window.dispatchEvent(new CustomEvent("sq:ls", { detail: { key } }));
}

/**
 * Right widgets now depend on current page.
 * - Projects page: shows functional project stats (live while typing)
 * - Project detail: shows task stats and recent tasks (auto when you open project / do actions)
 */
function RightWidgets() {
  const location = useLocation();
  const path = location.pathname;

  const projectsStats = useLocalStorageJSON("sq_projects_stats", { total: null, filtered: null });
  const taskStats = useLocalStorageJSON("sq_task_stats", { totalTasks: null, completedTasks: null, progressPercent: null });
  const recentTasks = useLocalStorageJSON("sq_recent_tasks", []);

  const isProjects = path === "/projects";
  const isProjectDetail = path.startsWith("/projects/") && path !== "/projects";

  if (!isProjects && !isProjectDetail) return null;

  return (
    <aside className="lg:col-span-3 space-y-4">
      {isProjects ? (
        <div className="rounded-4xl bg-white/70 backdrop-blur border border-slate-200 p-4 shadow-soft">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-slate-900">Projects overview</div>
            <Pill tone="blue">Live</Pill>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-linear-to-br from-slate-50 to-white border border-slate-200 p-3">
              <div className="text-xs font-semibold text-slate-500">Total projects</div>
              <div className="text-2xl font-black text-slate-900">{projectsStats.total ?? "—"}</div>
            </div>
            <div className="rounded-2xl bg-linear-to-br from-emerald-50 to-white border border-slate-200 p-3">
              <div className="text-xs font-semibold text-slate-500">Shown</div>
              <div className="text-2xl font-black text-slate-900">{projectsStats.filtered ?? "—"}</div>
            </div>
          </div>

          <div className="mt-3 text-xs text-slate-500">
            Tip: la recherche met à jour ces chiffres en temps réel.
          </div>
        </div>
      ) : null}

      {isProjectDetail ? (
        <>
          {Number(taskStats.completedTasks || 0) > 0 ? (
            <div className="rounded-4xl bg-white/70 backdrop-blur border border-slate-200 p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold text-slate-900">Task Completed</div>
                <Pill tone="green">OK</Pill>
              </div>
              <div className="mt-3 rounded-2xl bg-slate-900 p-4 text-white">
                <div className="text-xs text-white/70">Summary</div>
                <div className="mt-1 text-2xl font-black">
                  {taskStats.completedTasks ?? 0} / {taskStats.totalTasks ?? 0}
                </div>
                <div className="mt-2 text-xs text-white/70">
                  Progress: {Math.round(Number(taskStats.progressPercent || 0))}%
                </div>
              </div>
            </div>
          ) : null}

          <div className="rounded-4xl bg-white/70 backdrop-blur border border-slate-200 p-4 shadow-soft">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-slate-900">Tasks overview</div>
              <Pill tone="slate">Live</Pill>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-linear-to-br from-slate-50 to-white border border-slate-200 p-3">
                <div className="text-xs font-semibold text-slate-500">Total</div>
                <div className="text-2xl font-black text-slate-900">{taskStats.totalTasks ?? "—"}</div>
              </div>
              <div className="rounded-2xl bg-linear-to-br from-amber-50 to-white border border-slate-200 p-3">
                <div className="text-xs font-semibold text-slate-500">Active</div>
                <div className="text-2xl font-black text-slate-900">
                  {typeof taskStats.totalTasks === "number" && typeof taskStats.completedTasks === "number"
                    ? taskStats.totalTasks - taskStats.completedTasks
                    : "—"}
                </div>
              </div>
            </div>

            <div className="mt-3 text-xs text-slate-500">
              Ces stats se mettent à jour automatiquement quand le projet est ouvert.
            </div>
          </div>

          <div className="rounded-4xl bg-white/70 backdrop-blur border border-slate-200 p-4 shadow-soft">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-slate-900">Recently created</div>
              <Pill tone="yellow">New</Pill>
            </div>

            {Array.isArray(recentTasks) && recentTasks.length === 0 ? (
              <div className="mt-3 text-sm text-slate-600">No recent tasks.</div>
            ) : (
              <ul className="mt-3 space-y-2">
                {recentTasks.slice(0, 5).map((t) => (
                  <li key={t.id} className="rounded-2xl border border-slate-200 bg-white p-3">
                    <div className="text-sm font-semibold text-slate-900 truncate">{t.title}</div>
                    <div className="mt-1 text-xs text-slate-500">
                      {t.completed ? "Completed" : "Active"} • Due: {t.dueDate || "—"}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      ) : null}
    </aside>
  );
}

function Shell({ children }) {
  const navigate = useNavigate();
  const token = getToken();
  const fullName = localStorage.getItem("fullName") || "User";
  const email = localStorage.getItem("email") || "";

  function logout() {
    clearToken();
    // clear per-page widgets cache
    sqRemoveCache("sq_projects_stats");
    sqRemoveCache("sq_task_stats");
    sqRemoveCache("sq_recent_tasks");
    navigate("/login");
  }

  if (!token) return <>{children}</>;

  const initials =
    fullName
      .split(" ")
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase())
      .join("") || "U";

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-slate-50 to-emerald-50">
      <div className="mx-auto max-w-7xl px-4 py-5">
        {/* Top bar (glass) */}
        <div className="rounded-4xl border border-slate-200 bg-white/70 backdrop-blur shadow-soft px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 rounded-2xl bg-lime-200 flex items-center justify-center font-black text-slate-900 shadow-soft">
                HI
              </div>
              <div className="leading-tight min-w-0">
                <div className="text-sm font-semibold text-slate-900 truncate">Hahn Software</div>
                <div className="text-xs text-slate-500 truncate">Project Tasks</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                className="hidden sm:inline-flex rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 shadow-soft"
                onClick={() => navigate("/projects")}
                type="button"
              >
                Projects
              </button>

              <div className="hidden sm:flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-soft">
                <div className="h-8 w-8 rounded-xl bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-700">
                  {initials}
                </div>
                <div className="leading-tight">
                  <div className="text-sm text-slate-700 max-w-48 truncate">{fullName}</div>
                  {email ? <div className="text-[11px] text-slate-500 max-w-48 truncate">{email}</div> : null}
                </div>
              </div>

              <button
                onClick={logout}
                className="rounded-2xl bg-slate-900 text-white px-4 py-2 text-sm font-semibold hover:bg-slate-800 shadow-soft"
                type="button"
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Main layout */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left sidebar */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="rounded-4xl bg-white/70 backdrop-blur border border-slate-200 p-3 shadow-soft">
              <div className="px-2 pt-2">
                <div className="text-xs font-semibold text-slate-500">Navigation</div>
              </div>

              <div className="mt-2 space-y-2">
                <NavItem to="/projects" label="Projects" hint="Dashboard" />
              </div>

              <div className="mt-3 rounded-2xl bg-linear-to-br from-slate-50 to-white border border-slate-200 p-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-slate-900">Quick tips</div>
                  <Pill tone="slate">Help</Pill>
                </div>
                <ul className="mt-2 text-xs text-slate-600 space-y-1">
                  <li>• Use the search to instantly filter.</li>
                  <li>• In a project: add a task, check it off, and see the progress.</li>
                  <li>• The right-hand column updates automatically.</li>
                </ul>
              </div>
            </div>

           
          </aside>

          {/* Center content */}
          <main className="lg:col-span-6">{children}</main>

          {/* Right widgets */}
          <RightWidgets />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const token = getToken();

  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Navigate to={token ? "/projects" : "/login"} replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/projects"
          element={
            <Protected>
              <ProjectsPage />
            </Protected>
          }
        />
        <Route
          path="/projects/:projectId"
          element={
            <Protected>
              <ProjectDetailPage />
            </Protected>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <SpeedInsights />
    </Shell>
  );
}
