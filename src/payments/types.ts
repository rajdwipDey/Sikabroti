/** What the backend's POST /api/payments/order returns. */
export type PaymentOrder = {
  orderId: string;
  amount: number; // paise
  currency: 'INR';
  keyId: string;
  price: number;
  discount: number;
  gst: number;
  total: number;
  item: { kind: 'course' | 'batch' | 'document'; id: string; title: string };
  prefill: { name: string; email: string; contact: string };
};

/** What Razorpay Checkout hands back after a successful payment; the server checks the signature. */
export type PaymentSuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

export type CheckoutOptions = {
  order: PaymentOrder;
  appName: string;
  description: string;
  method?: 'upi' | 'card' | 'netbanking';
  color: string;
};

/** The student closed Razorpay without paying. */
export class PaymentCancelled extends Error {}
/** Razorpay reported a failed payment (declined, timed out…). */
export class PaymentFailed extends Error {}
