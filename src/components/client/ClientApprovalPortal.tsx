"use client";
import { useState } from "react";
import { Check, X, HelpCircle, FileText, CheckCircle2 } from "lucide-react";
import { formatCurrency, formatDate, formatDateLong, cn } from "@/lib/utils";
import type { ApprovalRequest, PaymentItem, Client } from "@/types";

type ItemDecision = "approved" | "questioned" | "cancelled" | null;

interface Props {
  request: ApprovalRequest;
  items: PaymentItem[];
  client: Client | null;
  token: string;
}

export default function ClientApprovalPortal({ request, items, client, token }: Props) {
  const [decisions, setDecisions] = useState<Record<string, ItemDecision>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const total = items.reduce((s, i) => s + Number(i.amount), 0);
  const decidedCount = Object.values(decisions).filter(Boolean).length;

  function setDecision(itemId: string, d: ItemDecision) {
    setDecisions((prev) => ({ ...prev, [itemId]: d }));
  }

  async function submitDecisions() {
    setSubmitting(true);
    try {
      const payload = items.map((i) => ({
        id: i.id,
        decision: decisions[i.id],
        comment: comments[i.id] ?? null,
      }));
      const res = await fetch(`/api/client/${token}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decisions: payload }),
      });
      if (res.ok) setSubmitted(true);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <div className="card p-10 max-w-md text-center">
          <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-7 h-7 text-emerald-600" />
          </div>
          <h1 className="text-xl font-semibold text-neutral-900 mb-2">Thank you</h1>
          <p className="text-sm text-neutral-500">
            Your decisions have been recorded. The team has been notified and will proceed accordingly.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200">
        <div className="max-w-3xl mx-auto px-6 py-5 flex items-center gap-2">
          <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-bold">N</span>
          </div>
          <span className="font-semibold text-neutral-900 tracking-tight">Nexia</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10">
        {/* Intro */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-neutral-900">{request.title}</h1>
          <p className="text-sm text-neutral-500 mt-1.5">
            {client && `Hi ${client.name}. `}
            Review each item below and approve, question, or decline individually.
          </p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          <div className="card p-4">
            <p className="text-xs text-neutral-500 uppercase tracking-wide mb-1">Items</p>
            <p className="text-xl font-semibold">{items.length}</p>
          </div>
          <div className="card p-4">
            <p className="text-xs text-neutral-500 uppercase tracking-wide mb-1">Total</p>
            <p className="text-xl font-semibold">{formatCurrency(total)}</p>
          </div>
          <div className="card p-4">
            <p className="text-xs text-neutral-500 uppercase tracking-wide mb-1">Decided</p>
            <p className="text-xl font-semibold">{decidedCount} / {items.length}</p>
          </div>
        </div>

        {/* Items list */}
        <div className="space-y-3 mb-8">
          {items.map((item) => {
            const d = decisions[item.id];
            return (
              <div key={item.id} className={cn(
                "card p-5 transition-colors",
                d === "approved" && "ring-2 ring-emerald-500 ring-offset-1",
                d === "questioned" && "ring-2 ring-amber-500 ring-offset-1",
                d === "cancelled" && "ring-2 ring-red-500 ring-offset-1"
              )}>
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-neutral-900">{item.vendor}</p>
                    <p className="text-sm text-neutral-600 mt-0.5">{item.description}</p>
                    <p className="text-xs text-neutral-400 mt-2">
                      Due {formatDateLong(item.due_date)}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-lg font-semibold">
                      {formatCurrency(Number(item.amount), item.currency)}
                    </p>
                  </div>
                </div>

                {item.document_url && (
                  <a href={item.document_url} target="_blank" rel="noopener"
                    className="inline-flex items-center gap-1.5 text-xs text-brand-600 hover:underline mb-3">
                    <FileText className="w-3.5 h-3.5" />
                    View document
                  </a>
                )}

                <div className="flex gap-2 pt-3 border-t border-neutral-100">
                  <button
                    onClick={() => setDecision(item.id, "approved")}
                    className={cn(
                      "flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1.5",
                      d === "approved"
                        ? "bg-emerald-600 text-white"
                        : "bg-neutral-100 text-neutral-700 hover:bg-emerald-50 hover:text-emerald-700"
                    )}
                  >
                    <Check className="w-3.5 h-3.5" />
                    Approve
                  </button>
                  <button
                    onClick={() => setDecision(item.id, "questioned")}
                    className={cn(
                      "flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1.5",
                      d === "questioned"
                        ? "bg-amber-500 text-white"
                        : "bg-neutral-100 text-neutral-700 hover:bg-amber-50 hover:text-amber-700"
                    )}
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    Question
                  </button>
                  <button
                    onClick={() => setDecision(item.id, "cancelled")}
                    className={cn(
                      "flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1.5",
                      d === "cancelled"
                        ? "bg-red-500 text-white"
                        : "bg-neutral-100 text-neutral-700 hover:bg-red-50 hover:text-red-700"
                    )}
                  >
                    <X className="w-3.5 h-3.5" />
                    Decline
                  </button>
                </div>

                {(d === "questioned" || d === "cancelled") && (
                  <input
                    type="text"
                    placeholder="Add a note (optional)"
                    value={comments[item.id] ?? ""}
                    onChange={(e) => setComments({ ...comments, [item.id]: e.target.value })}
                    className="input mt-3 text-sm"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Submit */}
        <div className="sticky bottom-4 card p-4 flex items-center justify-between shadow-lg">
          <p className="text-sm text-neutral-600">
            <strong>{decidedCount}</strong> of {items.length} items decided
          </p>
          <button
            onClick={submitDecisions}
            disabled={decidedCount !== items.length || submitting}
            className="btn-primary"
          >
            {submitting ? "Submitting..." : "Submit decisions"}
          </button>
        </div>
      </main>
    </div>
  );
}
