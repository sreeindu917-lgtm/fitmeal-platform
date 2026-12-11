// Vercel serverless function. Sends owner + customer confirmation emails via Resend.
import { Resend } from 'resend';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { customer_name, email, phone, item_summary, amount, delivery_date, delivery_time, delivery_address, order_type } = req.body || {};
  if (!email || !item_summary) return res.status(400).json({ error: 'Missing order details' });
  if (!process.env.RESEND_API_KEY || !process.env.OWNER_EMAIL || !process.env.EMAIL_FROM) {
    return res.status(200).json({ sent: false, message: 'Email is not configured yet.' });
  }
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const safe = value => escapeHtml(value ?? '');
    const html = `<h2>FORME ${safe(order_type || 'order')} received</h2><p><b>Customer:</b> ${safe(customer_name)}</p><p><b>Email:</b> ${safe(email)}</p><p><b>Phone:</b> ${safe(phone)}</p><p><b>Items:</b> ${safe(item_summary)}</p><p><b>Amount:</b> ₹${Number(amount || 0).toFixed(2)}</p><p><b>Delivery:</b> ${safe(delivery_date)} ${safe(delivery_time)}</p><p><b>Address:</b> ${safe(delivery_address)}</p><p>Status: Request received; payment/availability is not confirmed by this email.</p>`;
    const results = await Promise.all([
      resend.emails.send({ from: process.env.EMAIL_FROM, to: [process.env.OWNER_EMAIL], subject: `New ${order_type || 'meal'} request — ${customer_name || email}`, html }),
      resend.emails.send({ from: process.env.EMAIL_FROM, to: [email], subject: 'We received your FORME request', html })
    ]);
    const failed = results.find(x => x.error);
    if (failed) throw new Error(failed.error.message);
    return res.status(200).json({ sent: true });
  } catch (error) {
    console.error('Order email error:', error);
    return res.status(500).json({ error: 'Could not send notification email' });
  }
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
