import { createClient } from "@/lib/supabase/server";
import ClientApprovalPortal from "@/components/client/ClientApprovalPortal";

export default async function ClientApprovePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const supabase = await createClient();

  const { data: requests } = await supabase
    .rpc("get_request_by_token", { p_token: token });

  const request = requests?.[0];

  if (!request) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <div className="card p-10 max-w-md text-center">
          <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold text-neutral-900 mb-2">Link expired or invalid</h1>
          <p className="text-sm text-neutral-500">
            This approval link is no longer valid. Please contact the sender for a new one.
          </p>
        </div>
      </div>
    );
  }

  const [{ data: items }, { data: client }] = await Promise.all([
    supabase.from("payment_items").select("*").eq("request_id", request.id).order("due_date"),
    supabase.from("clients").select("*").eq("id", request.client_id).single(),
  ]);

  return (
    <ClientApprovalPortal
      request={request}
      items={items ?? []}
      client={client}
      token={token}
    />
  );
}
