import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("tenant_id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.tenant_id) {
    return NextResponse.json({ error: "tenant not configured" }, { status: 400 });
  }
  if (profile.role !== "admin") {
    return NextResponse.json({ error: "admin only" }, { status: 403 });
  }

  // Cria cliente demo
  const { data: client, error: clientErr } = await supabase
    .from("clients")
    .insert({
      tenant_id: profile.tenant_id,
      name: "Demo Approver",
      email: "demo@example.com",
      company: "Demo Client Co",
      country: "US",
    })
    .select("id")
    .single();

  if (clientErr || !client) {
    return NextResponse.json(
      { error: "could not create client", detail: clientErr?.message },
      { status: 500 }
    );
  }

  // Cria request demo
  const { data: request, error: reqErr } = await supabase
    .from("approval_requests")
    .insert({
      tenant_id: profile.tenant_id,
      client_id: client.id,
      title: "Pagamentos exemplo — demo",
      status: "draft",
      created_by: user.id,
    })
    .select("id")
    .single();

  if (reqErr || !request) {
    return NextResponse.json(
      { error: "could not create request", detail: reqErr?.message },
      { status: 500 }
    );
  }

  // Cria 3 items variados
  const today = new Date();
  const addDays = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };

  const items = [
    {
      vendor: "Fornecedor Alpha Ltda",
      description: "Serviços de consultoria — outubro",
      amount: 12450.0,
      currency: "BRL",
      due_date: addDays(7),
    },
    {
      vendor: "Beta Logística",
      description: "Frete internacional — fatura 8821",
      amount: 3200.5,
      currency: "USD",
      due_date: addDays(15),
    },
    {
      vendor: "Gamma Cloud Services",
      description: "Hospedagem infra — mensal",
      amount: 870.0,
      currency: "USD",
      due_date: addDays(3),
    },
  ];

  const { error: itemsErr } = await supabase.from("payment_items").insert(
    items.map((i) => ({
      ...i,
      request_id: request.id,
      tenant_id: profile.tenant_id,
      status: "draft",
    }))
  );

  if (itemsErr) {
    return NextResponse.json(
      { error: "could not create items", detail: itemsErr.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    request_id: request.id,
    client_id: client.id,
    items_count: items.length,
  });
}
