"use client";
import { CreditCard } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate, formatCurrency, isOverdue, cn } from "@/lib/utils";
import type { PaymentItem } from "@/types";

export default function PaymentsTable({ payments }: { payments: PaymentItem[] }) {
  if (payments.length === 0) {
    return (
      <EmptyState
        icon={CreditCard}
        title="Nenhum pagamento cadastrado"
        description="Pagamentos aparecerão aqui quando criados dentro de um pedido"
      />
    );
  }

  return (
    <div className="card overflow-hidden">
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
          {payments.map((p) => {
            const overdue = p.status !== "paid" && p.status !== "cancelled" && isOverdue(p.due_date);
            return (
              <tr key={p.id} className="table-row-hover">
                <td className="px-5 py-3.5 font-medium text-neutral-900">{p.vendor}</td>
                <td className="px-5 py-3.5 text-sm text-neutral-600 max-w-xs truncate">{p.description}</td>
                <td className={cn("px-5 py-3.5 text-sm", overdue ? "text-red-600 font-medium" : "text-neutral-500")}>
                  {formatDate(p.due_date)}
                </td>
                <td className="px-5 py-3.5 text-right font-medium text-neutral-900">
                  {formatCurrency(Number(p.amount), p.currency)}
                </td>
                <td className="px-5 py-3.5"><StatusBadge status={p.status} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
