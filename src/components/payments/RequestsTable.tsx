"use client";
import Link from "next/link";
import { FileCheck2, ChevronRight } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate, formatCurrency } from "@/lib/utils";
import type { ApprovalRequest } from "@/types";

export default function RequestsTable({ requests }: { requests: ApprovalRequest[] }) {
  if (requests.length === 0) {
    return (
      <EmptyState
        icon={FileCheck2}
        title="Nenhum pedido ainda"
        description="Crie o primeiro pedido de aprovação"
        action={<Link href="/dashboard/requests/new" className="btn-primary">Novo pedido</Link>}
      />
    );
  }

  return (
    <div className="card overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-neutral-200 text-xs text-neutral-500 uppercase tracking-wide">
            <th className="text-left px-5 py-3 font-medium">Título</th>
            <th className="text-left px-5 py-3 font-medium">Cliente</th>
            <th className="text-left px-5 py-3 font-medium">Itens</th>
            <th className="text-left px-5 py-3 font-medium">Total</th>
            <th className="text-left px-5 py-3 font-medium">Status</th>
            <th className="text-left px-5 py-3 font-medium">Criado</th>
            <th className="w-8"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {requests.map((r) => {
            const total = r.items?.reduce((sum, i) => sum + Number(i.amount), 0) ?? 0;
            return (
              <tr key={r.id} className="table-row-hover">
                <td className="px-5 py-3.5">
                  <Link href={`/dashboard/requests/${r.id}`} className="font-medium text-neutral-900 hover:text-brand-600">
                    {r.title}
                  </Link>
                </td>
                <td className="px-5 py-3.5 text-sm text-neutral-600">{r.client?.company ?? "–"}</td>
                <td className="px-5 py-3.5 text-sm text-neutral-600">{r.items?.length ?? 0}</td>
                <td className="px-5 py-3.5 text-sm font-medium text-neutral-900">{formatCurrency(total)}</td>
                <td className="px-5 py-3.5"><StatusBadge status={r.status} type="request" /></td>
                <td className="px-5 py-3.5 text-sm text-neutral-500">{formatDate(r.created_at)}</td>
                <td className="px-5 py-3.5"><ChevronRight className="w-4 h-4 text-neutral-400" /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
