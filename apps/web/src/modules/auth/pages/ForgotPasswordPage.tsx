import { FormEvent, useState } from "react";
import { apiRequest } from "../../../shared/lib/api-client";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await apiRequest("/v1/auth/forgot-password", {
      method: "POST",
      body: { email }
    });
    setMessage("Se o email existir, as instrucoes foram enviadas.");
  }

  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white/90 p-8 shadow-xl">
      <h1 className="text-2xl font-bold text-slate-900">Recuperar senha</h1>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <input
          className="w-full rounded-lg border border-slate-300 px-3 py-2"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <button className="w-full rounded-lg bg-sea px-4 py-2 font-semibold text-white" type="submit">
          Enviar link
        </button>
      </form>
      {message ? <p className="mt-4 text-sm text-slate-700">{message}</p> : null}
    </div>
  );
}
