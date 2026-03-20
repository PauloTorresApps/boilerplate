import { FormEvent, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { apiRequest } from "../../../shared/lib/api-client";

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get("token") || "");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await apiRequest("/v1/auth/verify-email", {
        method: "POST",
        body: { token }
      });
      setMessage("Conta ativada com sucesso.");
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Falha na verificacao");
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white/90 p-8 shadow-xl">
      <h1 className="text-2xl font-bold text-slate-900">Verificar conta</h1>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <input
          className="w-full rounded-lg border border-slate-300 px-3 py-2"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="Token de verificacao"
          required
        />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
        <button className="w-full rounded-lg bg-sea px-4 py-2 font-semibold text-white" type="submit">
          Verificar
        </button>
      </form>
    </div>
  );
}
