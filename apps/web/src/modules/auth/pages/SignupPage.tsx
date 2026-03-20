import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../../shared/lib/api-client";

export function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    try {
      await apiRequest("/v1/auth/signup", { method: "POST", body: { email, password } });
      setMessage("Conta criada. Verifique seu email para ativar a conta.");
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Falha no cadastro");
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white/90 p-8 shadow-xl">
      <h1 className="text-2xl font-bold text-slate-900">Criar conta</h1>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <input
          className="w-full rounded-lg border border-slate-300 px-3 py-2"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <input
          className="w-full rounded-lg border border-slate-300 px-3 py-2"
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button className="w-full rounded-lg bg-sea px-4 py-2 font-semibold text-white" type="submit">
          Cadastrar
        </button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        Ja possui conta?{" "}
        <Link className="text-sea hover:underline" to="/login">
          Entrar
        </Link>
      </p>
    </div>
  );
}
