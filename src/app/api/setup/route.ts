import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient as createSessionClient } from "@/lib/supabase/server";

const SETUP_COOKIE = "nx_setup";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 48) || "firma";
}

export async function POST(req: Request) {
  const session = await createSessionClient();
  const { data: { user } } = await session.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const tenantName: string = (body?.name ?? "").toString().trim();
  if (!tenantName) {
    return NextResponse.json({ error: "name required" }, { status: 400 });
  }

  // Service role bypass: cliente admin sem cookies (RLS bypass)
  const admin = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  // Idempotência: se já tem tenant_id, retorna sucesso imediato
  const { data: existingProfile } = await admin
    .from("profiles")
    .select("tenant_id")
    .eq("id", user.id)
    .maybeSingle();

  if (existingProfile?.tenant_id) {
    const res = NextResponse.json({ success: true, already_setup: true });
    res.cookies.set(SETUP_COOKIE, "1", {
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      sameSite: "lax",
    });
    return res;
  }

  // Tenta criar tenant com slug único (5 tentativas)
  const baseSlug = slugify(tenantName);
  let tenantId: string | null = null;
  let lastError: string | null = null;
  let lastErrorCode: string | null = null;
  for (let i = 0; i < 5; i++) {
    const slug = i === 0 ? baseSlug : `${baseSlug}-${i + 1}`;
    const { data, error } = await admin
      .from("tenants")
      .insert({ name: tenantName, slug })
      .select("id")
      .single();
    if (data?.id) {
      tenantId = data.id;
      break;
    }
    lastError = error?.message ?? "unknown";
    lastErrorCode = error?.code ?? null;
    console.error("[/api/setup] insert tenant attempt", i, "slug=", slug, "error=", error);
    // Conflito em slug unique -> tenta próximo
    if (!(error?.code === "23505" || error?.message?.toLowerCase().includes("duplicate"))) {
      break;
    }
  }

  if (!tenantId) {
    return NextResponse.json(
      { error: "could not create tenant", detail: lastError, code: lastErrorCode },
      { status: 409 }
    );
  }

  // Garante profile existe (auth.users existe; profiles pode não ter row se trigger não criou)
  const { error: upsertError } = await admin
    .from("profiles")
    .upsert(
      {
        id: user.id,
        email: user.email ?? "",
        tenant_id: tenantId,
        role: "admin",
        full_name: user.user_metadata?.full_name ?? null,
      },
      { onConflict: "id" }
    );

  if (upsertError) {
    console.error("[/api/setup] upsert profile error=", upsertError);
    return NextResponse.json(
      { error: "could not link profile", detail: upsertError.message, code: upsertError.code },
      { status: 500 }
    );
  }

  const res = NextResponse.json({ success: true, tenant_id: tenantId });
  res.cookies.set(SETUP_COOKIE, "1", {
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    sameSite: "lax",
  });
  return res;
}
