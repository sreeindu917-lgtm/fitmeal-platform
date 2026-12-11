// Verify Razorpay Checkout signature on the server before changing an order to paid.
import crypto from 'node:crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !process.env.RAZORPAY_KEY_SECRET) {
    return res.status(400).json({ verified: false, error: 'Missing payment details or server configuration' });
  }
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(String(razorpay_signature));
  const verified = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!verified) return res.status(400).json({ verified: false, error: 'Payment signature verification failed' });
  // Do not trust the browser to choose an order ID or amount. Persist this verified
  // payment against the matching server-created order in your authenticated order flow.
  return res.status(200).json({ verified: true, razorpay_order_id, razorpay_payment_id });
}
