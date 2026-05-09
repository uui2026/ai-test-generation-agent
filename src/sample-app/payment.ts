export type PaymentStatus = "pending" | "authorized" | "captured" | "failed" | "refunded";

export interface PaymentRequest {
  amount: number;
  currency: "USD" | "CAD" | "GBP";
  idempotencyKey: string;
  status: PaymentStatus;
}

export interface PaymentDecision {
  nextStatus: PaymentStatus;
  shouldCharge: boolean;
  reason: string;
}

const allowedTransitions: Record<PaymentStatus, PaymentStatus[]> = {
  pending: ["authorized", "failed"],
  authorized: ["captured", "failed"],
  captured: ["refunded"],
  failed: [],
  refunded: []
};

export function validatePaymentRequest(request: PaymentRequest): void {
  if (!Number.isFinite(request.amount) || request.amount <= 0) {
    throw new Error("Payment amount must be positive.");
  }

  if (!Number.isInteger(request.amount * 100)) {
    throw new Error("Payment amount cannot have more than two decimals.");
  }

  if (!/^[a-zA-Z0-9_-]{16,64}$/.test(request.idempotencyKey)) {
    throw new Error("Idempotency key must be 16-64 URL-safe characters.");
  }
}

export function decidePaymentTransition(
  currentStatus: PaymentStatus,
  requestedStatus: PaymentStatus
): PaymentDecision {
  const allowed = allowedTransitions[currentStatus];

  if (!allowed.includes(requestedStatus)) {
    return {
      nextStatus: currentStatus,
      shouldCharge: false,
      reason: `Cannot transition from ${currentStatus} to ${requestedStatus}.`
    };
  }

  return {
    nextStatus: requestedStatus,
    shouldCharge: requestedStatus === "captured",
    reason: "Transition accepted."
  };
}
