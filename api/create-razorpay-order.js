// Optional Razorpay one-time payment order creator.
// Install razorpay in package.json before enabling this endpoint.
// Never expose RAZORPAY_KEY_SECRET in browser code.
import Razorpay from 'razorpay';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return res.status(503).json({ error: 'Razorpay is not configured. Use order-request mode until credentials are added.' });
  }
  try {
    const { amount, receipt } = req.body || {};
    const rupees = Number(amount);
    if (!Number.isFinite(rupees) || rupees < 1 || rupees > 100000) return res.status(400).json({ error: 'Invalid amount' });
    const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
    const order = await razorpay.orders.create({ amount: Math.round(rupees * 100), currency: 'INR', receipt: String(receipt || `forme_${Date.now()}`).slice(0,40) });
    return res.status(200).json({ id: order.id, amount: order.amount, currency: order.currency, key: process.env.RAZORPAY_KEY_ID });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not create payment order' });
  }
}
