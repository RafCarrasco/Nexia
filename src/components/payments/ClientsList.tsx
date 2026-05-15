"use client";
import { Users } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/utils";
import type { Client } from "@/types";

export default function ClientsList({ clients }: { clients: Client[] }) {
  if (clients.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="Nenhum cliente cadastrado"
        description="Adicione clientes para começar a criar pedidos"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {clients.map((c) => (
        <div key={c.id} className="card p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="w-10 h-10 bg-brand-50 rounded-lg flex items-center justify-center">
              <span className="text-brand-700 font-medium text-sm">
                {c.company.slice(0, 2).toUpperCase()}
              </span>
            </div>
            <span className="text-xs text-neutral-400 font-mono">{c.country}</span>
          </div>
          <p className="font-medium text-neutral-900">{c.company}</p>
          <p className="text-sm text-neutral-500 mt-0.5">{c.name}</p>
          <p className="text-xs text-neutral-400 mt-2 truncate">{c.email}</p>
          <p className="text-xs text-neutral-400 mt-3">Desde {formatDate(c.created_at)}</p>
        </div>
      ))}
    </div>
  );
}
