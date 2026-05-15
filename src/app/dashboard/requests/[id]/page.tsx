import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import RequestDetail from "@/components/payments/RequestDetail";

export default async function RequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: request } = await supabase
    .from("approval_requests")
    .select("*, client:clients(*), items:payment_items(*)")
    .eq("id", id).single();

  if (!request) notFound();
  return <RequestDetail request={request} />;
}
