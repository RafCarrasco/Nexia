import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { Resend } from "resend";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: request } = await supabase
    .from("approval_requests").select("*, client:clients(*)").eq("id", id).single();
  if (!request) return NextResponse.json({ error: "not found" }, { status: 404 });

  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

  const { error } = await supabase
    .from("approval_requests")
    .update({
      status: "sent_for_approval",
      magic_token: token,
      magic_token_expires_at: expires,
      sent_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const magicUrl = `${process.env.NEXT_PUBLIC_APP_URL}/client/approve/${token}`;

  // Envia email via Resend (se configurado)
  if (process.env.RESEND_API_KEY && request.client?.email) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL ?? "notifications@nexia.app",
        to: request.client.email,
        subject: `Approval request: ${request.title}`,
        html: buildEmailHtml(request.title, magicUrl, request.client.name),
      });
    } catch (e) {
      console.error("resend error:", e);
    }
  }

  return NextResponse.json({ success: true, magic_url: magicUrl });
}

function buildEmailHtml(title: string, url: string, clientName: string) {
  return `
    <div style="font-family: -apple-system, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px;">
      <div style="margin-bottom: 32px;">
        <div style="display: inline-flex; align-items: center; gap: 8px;">
          <div style="width: 28px; height: 28px; background: #4f52e5; border-radius: 8px; display: inline-block; text-align: center; line-height: 28px; color: white; font-weight: bold; font-size: 13px;">N</div>
          <span style="font-size: 18px; font-weight: 600; color: #171717;">Nexia</span>
        </div>
      </div>
      <h1 style="font-size: 20px; font-weight: 600; color: #171717; margin: 0 0 16px;">Hi ${clientName},</h1>
      <p style="color: #525252; line-height: 1.6; margin: 0 0 24px;">
        You have a new approval request: <strong>${title}</strong>
      </p>
      <p style="color: #525252; line-height: 1.6; margin: 0 0 32px;">
        Review each payment item individually and approve, question, or reject. No login required.
      </p>
      <a href="${url}" style="display: inline-block; background: #4f52e5; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 500;">
        Review approval request
      </a>
      <p style="color: #a3a3a3; font-size: 13px; margin-top: 32px; line-height: 1.6;">
        This link expires in 14 days. If you have questions, reply to this email.
      </p>
    </div>
  `;
}
