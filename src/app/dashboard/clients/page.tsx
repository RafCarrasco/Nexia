import { createClient } from "@/lib/supabase/server";
import ClientsList from "@/components/payments/ClientsList";

export default async function ClientsPage() {
  const supabase = await createClient();
  const { data: clients } = await supabase
    .from("clients").select("*").order("created_at", { ascending: false });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-neutral-900">Clientes</h1>
        <p className="text-neutral-500 text-sm mt-1">Empresas estrangeiras atendidas</p>
      </div>
      <ClientsList clients={clients ?? []} />
    </div>
  );
}
