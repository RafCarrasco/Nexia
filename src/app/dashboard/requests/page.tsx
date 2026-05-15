import { createClient } from "@/lib/supabase/server";
import RequestsTable from "@/components/payments/RequestsTable";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function RequestsPage() {
  const supabase = await createClient();
  const { data: requests } = await supabase
    .from("approval_requests")
    .select("*, client:clients(*), items:payment_items(*)")
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Pedidos</h1>
          <p className="text-neutral-500 text-sm mt-1">Aprovações enviadas aos clientes</p>
        </div>
        <Link href="/dashboard/requests/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Novo pedido
        </Link>
      </div>
      <RequestsTable requests={requests ?? []} />
    </div>
  );
}
