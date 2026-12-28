import RazorpayCheckout from 'react-native-razorpay';
import { CheckoutOptions, PaymentCancelled, PaymentFailed, PaymentSuccess } from './types';

/**
 * Opens Razorpay's native checkout (UPI apps, UPI QR/ID, cards, net banking).
 * Resolves with the payment details to send to the server for verification.
 */
export async function openRazorpayCheckout({ order, appName, description, method, color }: CheckoutOptions): Promise<PaymentSuccess> {
  try {
    const data = await RazorpayCheckout.open({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: appName,
      description,
      prefill: { ...order.prefill, ...(method && { method }) },
      theme: { color },
      retry: { enabled: true, max_count: 3 },
    });
    return data as PaymentSuccess;
  } catch (err) {
    // code 0 / 2 = closed by the student (back button or "cancel"); anything else is a failed payment.
    const e = err as { code?: number; description?: string; error?: { reason?: string; description?: string } };
    const reason = e?.error?.reason ?? '';
    if (e?.code === 0 || e?.code === 2 || /cancel/i.test(`${reason} ${e?.description ?? ''}`)) throw new PaymentCancelled();
    throw new PaymentFailed(e?.error?.description ?? e?.description ?? 'Payment failed');
  }
}
