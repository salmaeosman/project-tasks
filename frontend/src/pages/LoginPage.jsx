import React, { useState } from "react";
import { api, setToken, getToken } from "../api.js";
import { useNavigate, Navigate } from "react-router-dom";

export default function LoginPage() {
  const navigate = useNavigate();
  const already = getToken();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  if (already) return <Navigate to="/projects" replace />;

  async function submit(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await api.login(email, password);
      setToken(res.token);
      localStorage.setItem("email", res.email);
      localStorage.setItem("fullName", res.fullName);
      navigate("/projects");
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen px-4 py-10 bg-linear-to-br from-slate-50 via-slate-50 to-emerald-50">
      <div className="mx-auto max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
        {/* Left marketing card */}
        <div className="hidden lg:block">
          <div className="rounded-4xl border border-slate-200 bg-white/70 backdrop-blur p-8 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-lime-200 flex items-center justify-center font-black text-slate-900 shadow-soft">
                HI
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900">Hahn Software</div>
                <div className="text-xs text-slate-500">Project Tasks</div>
              </div>
            </div>

            <h1 className="mt-6 text-3xl font-black tracking-tight text-slate-900">
              Project management dashboard, <span className="text-emerald-700">project tasks</span>.
            </h1>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              Log in to access your projects, create tasks, track progress, and view real-time widgets.
            </p>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-3">
                <div className="text-[11px] font-semibold text-slate-500">Live widgets</div>
                <div className="mt-1 text-sm font-black text-slate-900">Auto</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-3">
                <div className="text-[11px] font-semibold text-slate-500">Search</div>
                <div className="mt-1 text-sm font-black text-slate-900">Instant</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-3">
                <div className="text-[11px] font-semibold text-slate-500">Progress</div>
                <div className="mt-1 text-sm font-black text-slate-900">%</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right login card */}
        <div className="w-full">
          <div className="rounded-4xl border border-slate-200 bg-white/80 backdrop-blur p-6 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-amber-200 flex items-center justify-center font-black text-slate-900 shadow-soft">
                HI
              </div>
              <div>
                <h2 className="text-2xl font-black tracking-tight text-slate-900">Welcome back</h2>
                <p className="text-sm text-slate-600">Log in to continue to your workspace.</p>
              </div>
            </div>

            <form onSubmit={submit} className="mt-5 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600">Email</label>
                <input
                  className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Password</label>
                <input
                  className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                />
              </div>

              {err ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {err}
                </div>
              ) : null}

              <button
                disabled={loading}
                className="w-full rounded-2xl bg-slate-900 text-white py-3 font-semibold hover:bg-slate-800 disabled:opacity-60 shadow-soft"
                type="submit"
              >
                {loading ? "Logging in..." : "Login"}
              </button>

              <div className="text-xs text-slate-500">
                By logging in, you agree to the application’s access rules.
              </div>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}