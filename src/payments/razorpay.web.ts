import { CheckoutOptions, PaymentCancelled, PaymentFailed, PaymentSuccess } from './types';

/** Web version: Razorpay's checkout.js (the native SDK only runs on Android/iOS). */
type RazorpayInstance = { open: () => void; on: (event: string, cb: (r: any) => void) => void };
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

let loading: Promise<void> | null = null;
function loadScript() {
  if (window.Razorpay) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve();
    s.onerror = () => {
      loading = null;
      reject(new PaymentFailed('Could not load Razorpay. Check your internet connection.'));
    };
    document.body.appendChild(s);
  });
  return loading;
}

export async function openRazorpayCheckout({ order, appName, description, method, color }: CheckoutOptions): Promise<PaymentSuccess> {
  await loadScript();
  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay!({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: appName,
      description,
      prefill: { ...order.prefill, ...(method && { method }) },
      theme: { color },
      handler: (res: PaymentSuccess) => resolve(res),
      modal: { ondismiss: () => reject(new PaymentCancelled()) },
    });
    rzp.on('payment.failed', (r) => reject(new PaymentFailed(r?.error?.description ?? 'Payment failed')));
    rzp.open();
  });
}
