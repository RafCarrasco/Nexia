"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Send } from "lucide-react";
import Link from "next/link";
import StatusBadge from "@/components/ui/StatusBadge";
import MagicLinkBanner from "@/components/payments/MagicLinkBanner";
import { formatDate, formatCurrency } from "@/lib/utils";
import type { ApprovalRequest } from "@/types";

function buildMagicUrl(token: string): string {
  const base = process.env.NEXT_PUBLIC_APP_URL
    ?? (typeof window !== "undefined" ? window.location.origin : "");
  return `${base}/client/approve/${token}`;
}

export default function RequestDetail({ request }: { request: ApprovalRequest }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [overrideUrl, setOverrideUrl] = useState<string | null>(null);
  const [overrideExpires, setOverrideExpires] = useState<string | null>(null);

  const total = request.items?.reduce((sum, i) => sum + Number(i.amount), 0) ?? 0;

  // URL atual: ou recém-gerada (override) ou reconstruída do token persistido
  const currentUrl = useMemo(() => {
    if (overrideUrl) return overrideUrl;
    if (request.magic_token) return buildMagicUrl(request.magic_token);
    return null;
  }, [overrideUrl, request.magic_token]);

  const currentExpires = overrideExpires ?? request.magic_token_expires_at ?? null;

  async function sendForApproval() {
    setLoading(true);
    try {
      const res = await fetch(`/api/requests/${request.id}/send`, { method: "POST" });
      const data = await res.json();
      if (data.magic_url) {
        setOverrideUrl(data.magic_url);
        // expiração: 14 dias daqui
        setOverrideExpires(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString());
        router.refresh();
      }
    } catch (err) {
      console.error(err);
      alert("Erro ao enviar");
    } finally {
      setLoading(false);
    }
  }

  const canSend = request.status === "draft" || request.status === "questioned";

  return (
    <div>
      <Link href="/dashboard/requests" className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-700 mb-4">
        <ArrowLeft className="w-3.5 h-3.5" />
        Voltar aos pedidos
      </Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">{request.title}</h1>
          <p className="text-sm text-neutral-500 mt-1">
            {request.client?.company} · Criado {formatDate(request.created_at)}
          </p>
        </div>
        <StatusBadge status={request.status} type="request" />
      </div>

      <MagicLinkBanner
        url={currentUrl}
        expiresAt={currentExpires}
        requestId={request.id}
        onRegenerated={(newUrl) => {
          setOverrideUrl(newUrl);
          setOverrideExpires(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString());
          router.refresh();
        }}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="card p-4">
          <p className="text-xs text-neutral-500 uppercase tracking-wide mb-1">Itens</p>
          <p className="text-2xl font-semibold">{request.items?.length ?? 0}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-neutral-500 uppercase tracking-wide mb-1">Valor total</p>
          <p className="text-2xl font-semibold">{formatCurrency(total)}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-neutral-500 uppercase tracking-wide mb-1">Aprovados</p>
          <p className="text-2xl font-semibold">
            {request.items?.filter(i => i.status === "approved").length ?? 0}
            <span className="text-neutral-400 text-base"> / {request.items?.length ?? 0}</span>
          </p>
        </div>
      </div>

      <div className="card overflow-hidden mb-6">
        <div className="px-5 py-3 border-b border-neutral-200">
          <h2 className="font-medium text-neutral-900">Itens do pedido</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-200 text-xs text-neutral-500 uppercase tracking-wide">
              <th className="text-left px-5 py-3 font-medium">Vendor</th>
              <th className="text-left px-5 py-3 font-medium">Descrição</th>
              <th className="text-left px-5 py-3 font-medium">Vencimento</th>
              <th className="text-right px-5 py-3 font-medium">Valor</th>
              <th className="text-left px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {request.items?.map((item) => (
              <tr key={item.id}>
                <td className="px-5 py-3.5 font-medium text-neutral-900">{item.vendor}</td>
                <td className="px-5 py-3.5 text-sm text-neutral-600">{item.description}</td>
                <td className="px-5 py-3.5 text-sm text-neutral-500">{formatDate(item.due_date)}</td>
                <td className="px-5 py-3.5 text-right font-medium">
                  {formatCurrency(Number(item.amount), item.currency)}
                </td>
                <td className="px-5 py-3.5"><StatusBadge status={item.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {canSend && (
        <div className="flex justify-end">
          <button onClick={sendForApproval} disabled={loading} className="btn-primary flex items-center gap-2">
            <Send className="w-4 h-4" />
            {loading ? "Enviando..." : currentUrl ? "Reenviar para aprovação" : "Enviar para aprovação"}
          </button>
        </div>
      )}
    </div>
  );
}
