import { PAYMENT_STATUS_CONFIG, REQUEST_STATUS_CONFIG, cn } from "@/lib/utils";
import type { PaymentItemStatus, RequestStatus } from "@/types";

interface Props {
  status: PaymentItemStatus | RequestStatus;
  type?: "payment" | "request";
}

export default function StatusBadge({ status, type = "payment" }: Props) {
  const config = type === "payment"
    ? PAYMENT_STATUS_CONFIG[status as PaymentItemStatus]
    : REQUEST_STATUS_CONFIG[status as RequestStatus];

  if (!config) return null;

  return (
    <span className={cn("status-badge", config.bg, config.color)}>
      <span className={cn("w-1.5 h-1.5 rounded-full", config.dot)} />
      {config.label}
    </span>
  );
}
