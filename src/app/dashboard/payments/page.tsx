import { createClient } from "@/lib/supabase/server";
import PaymentsTable from "@/components/payments/PaymentsTable";

export default async function PaymentsPage() {
  const supabase = await createClient();
  const { data: payments } = await supabase
    .from("payment_items")
    .select("*")
    .order("due_date", { ascending: true });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-neutral-900">Pagamentos</h1>
        <p className="text-neutral-500 text-sm mt-1">Todos os itens de pagamento cadastrados</p>
      </div>
      <PaymentsTable payments={payments ?? []} />
    </div>
  );
}
