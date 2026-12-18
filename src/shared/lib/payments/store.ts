export type PaymentRecord = {
  chargeId: string;
  userId: number;
  productId: string;
  stars: number;
  paidAt: Date;
};

export type PaymentStore = {
  /** Returns false if this chargeId was already saved (Telegram may resend updates). */
  saveIfNew: (record: PaymentRecord) => Promise<boolean>;
  listByUser: (userId: number) => Promise<PaymentRecord[]>;
};

/**
 * In-memory store for local dev only. Serverless instances do not share memory
 * and lose it on restart: replace with Postgres/Redis before going live.
 * Keep chargeId unique: you need it for refundStarPayment.
 */
export const createMemoryPaymentStore = (): PaymentStore => {
  const byChargeId = new Map<string, PaymentRecord>();
  return {
    saveIfNew: async (record) => {
      if (byChargeId.has(record.chargeId)) return false;
      byChargeId.set(record.chargeId, record);
      return true;
    },
    listByUser: async (userId) => [...byChargeId.values()].filter((r) => r.userId === userId),
  };
};

export const paymentStore: PaymentStore = createMemoryPaymentStore();
