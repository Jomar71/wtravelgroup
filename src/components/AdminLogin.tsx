"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export function AdminLogin({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "No se pudo iniciar sesión.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Error inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4">
      <form onSubmit={handleSubmit} className="gold-frame w-full rounded-sm p-8">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-sm border border-gold/60 bg-gold/10 text-gold-light">
          <Lock size={20} aria-hidden="true" />
        </span>
        <p className="section-eyebrow mt-5">Acceso restringido</p>
        <h1 className="section-title mt-2 text-2xl">Panel administrativo</h1>
        <p className="mt-3 text-xs leading-6 text-pearl/65">
          Edita precios, fechas, itinerarios, enlaces de pago y contacto sin tocar código.
        </p>
        {!configured && (
          <p className="mt-4 rounded-sm border border-amber-400/40 bg-amber-400/10 p-3 text-xs text-amber-200">
            Configura <code className="font-mono">ADMIN_PASSWORD</code> (mínimo 8 caracteres) en{" "}
            <code className="font-mono">.env.local</code> y reinicia el servidor.
          </p>
        )}
        <label htmlFor="admin-password" className="mt-6 block text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light">
          Contraseña
        </label>
        <input
          id="admin-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="input-dark mt-2"
        />
        {error && <p role="alert" className="mt-3 text-xs text-red-300">{error}</p>}
        <button type="submit" disabled={loading || !configured} className="btn-gold mt-6 w-full disabled:opacity-50">
          {loading ? "Verificando..." : "Ingresar"}
        </button>
      </form>
    </div>
  );
}
