import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getSession, type SessionUser } from "../../../shared/auth/session";
import { apiRequest } from "../../../shared/lib/api-client";

export function DashboardPage() {
  const [session, setSession] = useState<SessionUser | null>(null);
  const targetDashboard = useMemo(() => {
    if (!session) {
      return "/dashboard/user";
    }
    return session.roles.includes("ADMIN") || session.roles.includes("MANAGER") ? "/dashboard/admin" : "/dashboard/user";
  }, [session]);

  useEffect(() => {
    void getSession().then(setSession);
  }, []);

  async function logout() {
    await apiRequest("/v1/auth/logout", { method: "POST" });
    setSession(null);
  }

  return (
    <div className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white/90 p-8 shadow-xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <button className="rounded-md border border-slate-300 px-3 py-2 text-sm" onClick={logout}>
          Sair
        </button>
      </div>
      {!session ? (
        <p className="mt-4 text-slate-700">
          Sessao nao encontrada. <Link className="text-sea hover:underline" to="/login">Entrar</Link>
        </p>
      ) : (
        <div className="mt-4 space-y-2 text-slate-800">
          <p><strong>Email:</strong> {session.email}</p>
          <p><strong>Status:</strong> {session.status}</p>
          <p><strong>Roles:</strong> {session.roles.join(", ")}</p>
          <p>
            <strong>Area recomendada:</strong>{" "}
            <Link className="text-sea hover:underline" to={targetDashboard}>
              {targetDashboard}
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}
