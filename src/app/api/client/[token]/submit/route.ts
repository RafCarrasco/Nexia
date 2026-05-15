import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const cookieStore = await cookies();

  // Client com service role para bypass do RLS (o token é o que valida)
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll() {},
      },
    }
  );

  const { data: request } = await supabase
    .from("approval_requests").select("*")
    .eq("magic_token", token).single();

  if (!request) return NextResponse.json({ error: "invalid token" }, { status: 404 });
  if (new Date(request.magic_token_expires_at!) < new Date()) {
    return NextResponse.json({ error: "token expired" }, { status: 401 });
  }

  const body = await req.json();
  const decisions = body.decisions as Array<{ id: string; decision: string; comment?: string }>;

  // Atualiza cada item
  for (const d of decisions) {
    let newStatus = "pending_review";
    if (d.decision === "approved") newStatus = "approved";
    if (d.decision === "questioned") newStatus = "questioned";
    if (d.decision === "cancelled") newStatus = "cancelled";

    await supabase.from("payment_items").update({
      status: newStatus,
      client_comment: d.comment ?? null,
    }).eq("id", d.id);
  }

  // Atualiza status do request baseado nas decisões
  const allApproved = decisions.every(d => d.decision === "approved");
  const anyQuestioned = decisions.some(d => d.decision === "questioned");

  let requestStatus = "partially_approved";
  if (allApproved) requestStatus = "approved";
  else if (anyQuestioned) requestStatus = "questioned";

  await supabase.from("approval_requests").update({
    status: requestStatus,
    completed_at: allApproved ? new Date().toISOString() : null,
  }).eq("id", request.id);

  return NextResponse.json({ success: true });
}
