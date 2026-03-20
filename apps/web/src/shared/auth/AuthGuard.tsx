import { ReactNode, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getSession, type SessionUser } from "./session";

type AuthGuardProps = {
  children: ReactNode;
  allowedRoles?: string[];
};

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const [session, setSession] = useState<SessionUser | null | undefined>(undefined);

  useEffect(() => {
    void getSession().then(setSession);
  }, []);

  if (session === undefined) {
    return <p className="text-sm text-slate-600">Carregando sessao...</p>;
  }

  if (!session) {
    return <Navigate replace to="/login" />;
  }

  if (allowedRoles && !session.roles.some((role) => allowedRoles.includes(role))) {
    return <Navigate replace to="/dashboard" />;
  }

  return <>{children}</>;
}
