"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Copy, AlertTriangle, RefreshCw } from "lucide-react";

interface Props {
  url: string | null;
  expiresAt: string | null;
  requestId: string;
  onRegenerated?: (newUrl: string) => void;
}

export default function MagicLinkBanner({ url, expiresAt, requestId, onRegenerated }: Props) {
  const [copied, setCopied] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  if (!url) return null;

  const expired = expiresAt ? new Date(expiresAt).getTime() < now : false;

  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // fallback rudimentar
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function regenerate() {
    setRegenerating(true);
    try {
      const res = await fetch(`/api/requests/${requestId}/send`, { method: "POST" });
      const data = await res.json();
      if (data?.magic_url && onRegenerated) {
        onRegenerated(data.magic_url);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRegenerating(false);
    }
  }

  if (expired) {
    return (
      <div className="card p-4 mb-6 border-amber-200 bg-amber-50">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-amber-900">Link de aprovação expirou</p>
            <p className="text-xs text-amber-700 mt-0.5">
              Gere um novo link para reenviar ao cliente.
            </p>
          </div>
          <button
            onClick={regenerate}
            disabled={regenerating}
            className="btn-ghost flex items-center gap-1.5 text-amber-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? "animate-spin" : ""}`} />
            {regenerating ? "Gerando..." : "Gerar novo link"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-4 mb-6 border-emerald-200 bg-emerald-50">
      <div className="flex items-start gap-3">
        <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-emerald-900">Link de aprovação ativo</p>
          <p className="text-xs text-emerald-700 mt-0.5 truncate">{url}</p>
          {expiresAt && (
            <p className="text-[11px] text-emerald-600 mt-0.5">
              Expira em {new Date(expiresAt).toLocaleDateString("pt-BR")}
            </p>
          )}
        </div>
        <button onClick={copy} className="btn-ghost flex items-center gap-1.5 text-emerald-700">
          <Copy className="w-3.5 h-3.5" />
          {copied ? "Copiado!" : "Copiar"}
        </button>
      </div>
    </div>
  );
}
