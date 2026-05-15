import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, isAfter, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { PaymentItemStatus, RequestStatus, StatusConfig } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "BRL"): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: string): string {
  return format(parseISO(date), "dd/MM/yyyy", { locale: ptBR });
}

export function formatDateLong(date: string): string {
  return format(parseISO(date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
}

export function isOverdue(dueDate: string): boolean {
  return isAfter(new Date(), parseISO(dueDate));
}

export const PAYMENT_STATUS_CONFIG: Record<PaymentItemStatus, StatusConfig> = {
  draft:          { label: "Rascunho",           color: "text-neutral-500",  bg: "bg-neutral-100",  dot: "bg-neutral-400" },
  awaiting_docs:  { label: "Aguard. docs",        color: "text-amber-700",   bg: "bg-amber-50",     dot: "bg-amber-400" },
  pending_review: { label: "Em revisão",          color: "text-blue-700",    bg: "bg-blue-50",      dot: "bg-blue-400" },
  ready:          { label: "Pronto",              color: "text-indigo-700",  bg: "bg-indigo-50",    dot: "bg-indigo-400" },
  approved:       { label: "Aprovado",            color: "text-emerald-700", bg: "bg-emerald-50",   dot: "bg-emerald-400" },
  scheduled:      { label: "Agendado",            color: "text-teal-700",    bg: "bg-teal-50",      dot: "bg-teal-400" },
  awaiting_bank:  { label: "Aguard. banco",       color: "text-violet-700",  bg: "bg-violet-50",    dot: "bg-violet-400" },
  paid:           { label: "Pago",                color: "text-green-700",   bg: "bg-green-50",     dot: "bg-green-500" },
  cancelled:      { label: "Cancelado",           color: "text-red-700",     bg: "bg-red-50",       dot: "bg-red-400" },
  questioned:     { label: "Questionado",         color: "text-orange-700",  bg: "bg-orange-50",    dot: "bg-orange-400" },
};

export const REQUEST_STATUS_CONFIG: Record<RequestStatus, StatusConfig> = {
  draft:              { label: "Rascunho",          color: "text-neutral-500",  bg: "bg-neutral-100", dot: "bg-neutral-400" },
  sent_for_approval:  { label: "Enviado",           color: "text-blue-700",    bg: "bg-blue-50",     dot: "bg-blue-400" },
  approved:           { label: "Aprovado",          color: "text-emerald-700", bg: "bg-emerald-50",  dot: "bg-emerald-400" },
  partially_approved: { label: "Parcialmente",      color: "text-amber-700",   bg: "bg-amber-50",    dot: "bg-amber-400" },
  questioned:         { label: "Questionado",       color: "text-orange-700",  bg: "bg-orange-50",   dot: "bg-orange-400" },
  completed:          { label: "Concluído",         color: "text-green-700",   bg: "bg-green-50",    dot: "bg-green-500" },
};
