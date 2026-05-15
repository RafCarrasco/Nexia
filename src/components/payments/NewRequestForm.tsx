"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Plus, Trash2 } from "lucide-react";
import type { Client } from "@/types";

interface ItemDraft {
  vendor: string;
  description: string;
  amount: string;
  due_date: string;
  currency: string;
}

const emptyItem: ItemDraft = {
  vendor: "", description: "", amount: "", due_date: "", currency: "BRL"
};

export default function NewRequestForm({ clients }: { clients: Client[] }) {
  const router = useRouter();
  const supabase = createClient();
  const [title, setTitle] = useState("");
  const [clientId, setClientId] = useState("");
  const [items, setItems] = useState<ItemDraft[]>([{ ...emptyItem }]);
  const [loading, setLoading] = useState(false);

  function updateItem(idx: number, field: keyof ItemDraft, value: string) {
    const next = [...items];
    next[idx] = { ...next[idx], [field]: value };
    setItems(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("not authenticated");

      const { data: profile } = await supabase
        .from("profiles").select("tenant_id").eq("id", user.id).single();
      if (!profile) throw new Error("profile missing");

      const { data: request, error: reqErr } = await supabase
        .from("approval_requests")
        .insert({
          tenant_id: profile.tenant_id,
          client_id: clientId,
          title,
          status: "draft",
          created_by: user.id,
        })
        .select().single();
      if (reqErr) throw reqErr;

      const itemsPayload = items.map((i) => ({
        request_id: request.id,
        tenant_id: profile.tenant_id,
        vendor: i.vendor,
        description: i.description,
        amount: Number(i.amount),
        currency: i.currency,
        due_date: i.due_date,
        status: "draft",
      }));

      const { error: itemsErr } = await supabase.from("payment_items").insert(itemsPayload);
      if (itemsErr) throw itemsErr;

      router.push(`/dashboard/requests/${request.id}`);
    } catch (err) {
      console.error(err);
      alert("Erro ao criar pedido. Verifique o console.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="card p-6">
        <h2 className="font-medium text-neutral-900 mb-4">Informações do pedido</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">Título</label>
            <input
              type="text" value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Pagamentos fornecedores — Novembro"
              required className="input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">Cliente</label>
            <select value={clientId} onChange={(e) => setClientId(e.target.value)} required className="input">
              <option value="">Selecione...</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.company}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium text-neutral-900">Itens de pagamento</h2>
          <button
            type="button"
            onClick={() => setItems([...items, { ...emptyItem }])}
            className="btn-ghost flex items-center gap-1.5 text-brand-600"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar item
          </button>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={idx} className="p-4 bg-neutral-50 rounded-lg border border-neutral-200">
              <div className="flex items-start justify-between mb-3">
                <span className="text-xs font-medium text-neutral-500">ITEM {idx + 1}</span>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setItems(items.filter((_, i) => i !== idx))}
                    className="text-neutral-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  placeholder="Vendor / Fornecedor"
                  value={item.vendor}
                  onChange={(e) => updateItem(idx, "vendor", e.target.value)}
                  required className="input"
                />
                <input
                  placeholder="Descrição"
                  value={item.description}
                  onChange={(e) => updateItem(idx, "description", e.target.value)}
                  required className="input"
                />
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={item.currency}
                    onChange={(e) => updateItem(idx, "currency", e.target.value)}
                    className="input"
                  >
                    <option>BRL</option>
                    <option>USD</option>
                    <option>EUR</option>
                  </select>
                  <input
                    type="number" step="0.01" placeholder="Valor"
                    value={item.amount}
                    onChange={(e) => updateItem(idx, "amount", e.target.value)}
                    required className="input col-span-2"
                  />
                </div>
                <input
                  type="date"
                  value={item.due_date}
                  onChange={(e) => updateItem(idx, "due_date", e.target.value)}
                  required className="input"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button type="button" onClick={() => router.back()} className="btn-secondary">
          Cancelar
        </button>
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Criando..." : "Criar pedido"}
        </button>
      </div>
    </form>
  );
}
