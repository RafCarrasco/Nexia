import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DashboardHome from "@/components/layout/DashboardHome";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  // Busca resumo do dashboard
  const [{ count: totalRequests }, { count: pendingItems }] = await Promise.all([
    supabase.from("approval_requests").select("*", { count: "exact", head: true }),
    supabase.from("payment_items").select("*", { count: "exact", head: true })
      .in("status", ["pending_review", "awaiting_docs", "ready"]),
  ]);

  return (
    <DashboardHome
      totalRequests={totalRequests ?? 0}
      pendingItems={pendingItems ?? 0}
    />
  );
}
