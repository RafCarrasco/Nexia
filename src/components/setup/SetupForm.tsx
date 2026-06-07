"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SetupForm({ userEmail }: { userEmail: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        const detail = data.detail ? ` — ${data.detail}` : "";
        const code = data.code ? ` [${data.code}]` : "";
        setError(`${data.error || "Erro ao criar firma"}${detail}${code}`);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("Erro de rede");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-neutral-700 mb-1.5">
          Conectado como
        </label>
        <p className="text-sm text-neutral-500">{userEmail}</p>
      </div>
      <div>
        <label htmlFor="firma" className="block text-sm font-medium text-neutral-700 mb-1.5">
          Nome da firma
        </label>
        <input
          id="firma"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex: Lighthouse Back-office"
          required
          minLength={2}
          maxLength={64}
          className="input"
          autoFocus
        />
        <p className="text-xs text-neutral-400 mt-1">
          Você poderá editar depois nas configurações.
        </p>
      </div>
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
      <button type="submit" disabled={loading || !name.trim()} className="btn-primary w-full justify-center flex">
        {loading ? "Criando..." : "Criar firma e continuar"}
      </button>
    </form>
  );
}
