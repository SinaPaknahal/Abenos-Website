export const fulfillmentStates = { pending: "در انتظار تأیید", confirmed: "تأیید سفارش", packing: "آماده‌سازی", shipped: "ارسال‌شده", delivered: "تحویل‌شده", cancelled: "لغوشده" } as const;
export const paymentStates = { unpaid: "در انتظار پرداخت", partial: "پرداخت بخشی", paid: "پرداخت ثبت‌شده", refunded: "بازپرداخت ثبت‌شده" } as const;

export type OrderOperations = {
  shipping?: keyof typeof fulfillmentStates;
  tracking?: string;
  shippingNote?: string;
  payment?: keyof typeof paymentStates;
  amount?: number;
  receipt?: string;
};
