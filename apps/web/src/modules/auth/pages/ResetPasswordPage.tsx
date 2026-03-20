import { FormEvent, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { apiRequest } from "../../../shared/lib/api-client";

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const token = params.get("token");
    if (!token) {
      setError("Token ausente na URL.");
      return;
    }
    setError(null);
    try {
      await apiRequest("/v1/auth/reset-password", {
        method: "POST",
        body: { token, newPassword }
      });
      setMessage("Senha atualizada com sucesso.");
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Falha ao redefinir senha");
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white/90 p-8 shadow-xl">
      <h1 className="text-2xl font-bold text-slate-900">Redefinir senha</h1>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <input
          className="w-full rounded-lg border border-slate-300 px-3 py-2"
          type="password"
          placeholder="Nova senha"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          required
        />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
        <button className="w-full rounded-lg bg-sea px-4 py-2 font-semibold text-white" type="submit">
          Atualizar senha
        </button>
      </form>
    </div>
  );
}
