import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SetupForm from "@/components/setup/SetupForm";

export default async function SetupPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  // Se já tem profile com tenant_id, manda pro dashboard
  const { data: profile } = await supabase
    .from("profiles")
    .select("tenant_id")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.tenant_id) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-xs font-bold">N</span>
            </div>
            <span className="text-xl font-semibold tracking-tight">Nexia</span>
          </div>
          <h1 className="text-lg font-semibold text-neutral-900 mt-6">Vamos configurar sua firma</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Você é o primeiro usuário do seu workspace. Defina o nome da firma para começar.
          </p>
        </div>
        <SetupForm userEmail={user.email ?? ""} />
      </div>
    </div>
  );
}
