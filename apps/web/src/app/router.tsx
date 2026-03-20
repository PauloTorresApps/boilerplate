import { Navigate, Route, Routes } from "react-router-dom";
import { AdminDashboardPage } from "../modules/admin/pages/AdminDashboardPage";
import { DashboardPage } from "../modules/app/pages/DashboardPage";
import { UserDashboardPage } from "../modules/app/pages/UserDashboardPage";
import { ForgotPasswordPage } from "../modules/auth/pages/ForgotPasswordPage";
import { LoginPage } from "../modules/auth/pages/LoginPage";
import { ResetPasswordPage } from "../modules/auth/pages/ResetPasswordPage";
import { SignupPage } from "../modules/auth/pages/SignupPage";
import { VerifyEmailPage } from "../modules/auth/pages/VerifyEmailPage";
import { AuthGuard } from "../shared/auth/AuthGuard";

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate replace to="/login" />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route
        path="/dashboard"
        element={
          <AuthGuard>
            <DashboardPage />
          </AuthGuard>
        }
      />
      <Route
        path="/dashboard/admin"
        element={
          <AuthGuard allowedRoles={["ADMIN", "MANAGER"]}>
            <AdminDashboardPage />
          </AuthGuard>
        }
      />
      <Route
        path="/dashboard/user"
        element={
          <AuthGuard>
            <UserDashboardPage />
          </AuthGuard>
        }
      />
    </Routes>
  );
}
