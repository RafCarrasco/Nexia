"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileCheck2, Clock, TrendingUp, CheckCircle, Sparkles } from "lucide-react";

interface Props {
  totalRequests: number;
  pendingItems: number;
}

export default function DashboardHome({ totalRequests, pendingItems }: Props) {
  const router = useRouter();
  const [seeding, setSeeding] = useState(false);
  const [seedError, setSeedError] = useState<string | null>(null);

  async function createDemoData() {
    setSeedError(null);
    setSeeding(true);
    try {
      const res = await fetch("/api/dev/seed", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setSeedError(data.error || "Erro ao criar dados");
        return;
      }
      router.refresh();
      router.push(`/dashboard/requests/${data.request_id}`);
    } catch (err) {
      console.error(err);
      setSeedError("Erro de rede");
    } finally {
      setSeeding(false);
    }
  }

  const isEmpty = totalRequests === 0;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-neutral-900">Visão geral</h1>
        <p className="text-neutral-500 text-sm mt-1">Resumo das operações em andamento</p>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Pedidos ativos",   value: totalRequests, icon: FileCheck2,  color: "text-brand-600",   bg: "bg-brand-50" },
          { label: "Itens pendentes",  value: pendingItems,  icon: Clock,        color: "text-amber-600",   bg: "bg-amber-50" },
          { label: "Aprovados hoje",   value: 0,             icon: CheckCircle,  color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Taxa de aprovação",value: "–",           icon: TrendingUp,   color: "text-violet-600",  bg: "bg-violet-50" },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card p-5">
            <div className={`w-9 h-9 ${bg} rounded-lg flex items-center justify-center mb-3`}>
              <Icon className={`w-4.5 h-4.5 ${color}`} size={18} />
            </div>
            <p className="text-2xl font-semibold text-neutral-900">{value}</p>
            <p className="text-xs text-neutral-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {isEmpty ? (
        <div className="card p-12 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center mb-4">
            <FileCheck2 className="w-5 h-5 text-neutral-400" />
          </div>
          <p className="font-medium text-neutral-700">Nenhum pedido ainda</p>
          <p className="text-sm text-neutral-400 mt-1 max-w-sm">
            Crie um pedido do zero ou popule um exemplo para explorar o fluxo de aprovação.
          </p>
          <div className="flex items-center gap-3 mt-6">
            <a href="/dashboard/requests/new" className="btn-primary inline-flex items-center gap-2">
              Novo pedido
            </a>
            <button
              onClick={createDemoData}
              disabled={seeding}
              className="btn-secondary inline-flex items-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {seeding ? "Criando..." : "Criar dados demo"}
            </button>
          </div>
          {seedError && (
            <p className="text-xs text-red-600 mt-4 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {seedError}
            </p>
          )}
        </div>
      ) : (
        <div className="card p-8 flex flex-col items-center justify-center text-center">
          <p className="text-sm text-neutral-500">
            Use a barra lateral para navegar pelos pedidos e itens.
          </p>
          <a href="/dashboard/requests/new" className="btn-primary mt-4 inline-block">
            Novo pedido
          </a>
        </div>
      )}
    </div>
  );
}
