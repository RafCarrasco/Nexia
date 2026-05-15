import { createClient } from "@/lib/supabase/server";
import NewRequestForm from "@/components/payments/NewRequestForm";

export default async function NewRequestPage() {
  const supabase = await createClient();
  const { data: clients } = await supabase.from("clients").select("*").order("name");

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-neutral-900">Novo pedido</h1>
        <p className="text-neutral-500 text-sm mt-1">Agrupar itens de pagamento para aprovação</p>
      </div>
      <NewRequestForm clients={clients ?? []} />
    </div>
  );
}
