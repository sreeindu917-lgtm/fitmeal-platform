# FORME — Healthy Meal Ordering & Subscription Website

Editable React + Vite website for a premium protein-forward food brand. Includes veg/non-veg bowls and wraps, customer login, cart, scheduled order requests, meal subscriptions, customer order history, and an owner dashboard.

## 1. Run in Google Antigravity

1. Download and unzip the project.
2. Open Antigravity → **Open Folder** → select `fitmeal-platform`.
3. Open its terminal and run:

```bash
npm install
npm run dev
```

4. Open the localhost URL shown in the terminal.

You can also open the same folder in VS Code or another editor. Change `src/data.js` for demo menu data, `src/style.css` for design, and `src/main.jsx` for website features.

## 2. Connect the free Supabase database (needed for real accounts and shared admin edits)

1. Create a project at [Supabase](https://supabase.com/).
2. Open **SQL Editor** and run the complete `supabase/schema.sql` file. It creates orders, meals, plans, storefront settings, access policies, and starter food items.
3. Open **Project Settings → API**. Copy the Project URL and anon/public key.
4. Copy `.env.example` to `.env` and set:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_PUBLIC_KEY
```

5. Restart `npm run dev`. Enable email sign-up in Supabase Authentication and set the allowed redirect URLs for local and deployed website URLs.

### Securely enable your owner account

1. Sign up through the website using your owner email.
2. In Supabase → Authentication → Users, confirm the account exists.
3. In the SQL Editor, run this command after replacing the email with your own:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'YOUR-OWNER-EMAIL@example.com';
```

4. Sign out and sign back in. The admin dashboard checks the trusted `app_metadata.role` claim. Never set an admin role from public signup or browser code. Do not expose the Supabase service-role key.

With Supabase connected, the public menu, subscription plans, storefront content, customer orders and admin changes use the shared cloud database. Admin edits require the admin role above.

## 3. Owner and customer notifications

The Vercel serverless function `api/notify-order.js` sends order-request emails to the owner and customer using Resend.

1. Create an account at [Resend](https://resend.com/) and verify a sending domain.
2. Add these server-only variables in Vercel project settings:

```env
RESEND_API_KEY=re_...
OWNER_EMAIL=owner@yourdomain.com
EMAIL_FROM=FORME Orders <orders@yourdomain.com>
```

3. Deploy to Vercel. The website calls `/api/notify-order` after an order request is saved.

Email delivery is best-effort; verify your domain and test delivery before launch. Add rate limiting/abuse protection before making the endpoint public at scale.

## 4. Payments and recurring subscriptions — setup still required

The site currently submits **order and subscription requests**. It does not claim that an order is paid. The API folder includes a Razorpay order-creation starter and a server-side signature-verification starter. These are not yet connected to the customer checkout UI or a complete order/payment state machine.

To accept real payments, create a Razorpay account and configure these Vercel server-only environment variables:

```env
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
```

Before going live, complete and test the hosted Razorpay Checkout flow, server-side price lookup (never trust a browser-supplied amount), payment signature verification, webhook verification, idempotency, refunds/cancellations, and update the matching order to `paid` only after server verification. Never put the Razorpay secret in a `VITE_` variable or browser code. Do not store card details.

Recurring weekly/monthly charging is a separate Razorpay Subscriptions integration and requires customer consent/mandates, server-side plan creation, webhook handling, and cancellation flows. The current subscription feature records the customer's plan and preferred delivery schedule as a request; it does not auto-charge.

## 5. Free-tier deployment

1. Push the project to a GitHub repository.
2. Create a [Vercel](https://vercel.com/) project and import the repository.
3. Build command: `npm run build`; output directory: `dist`.
4. Add the `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` build environment variables, plus the server-only Resend/Razorpay variables when configured.
5. Deploy. Add the deployed URL to Supabase Authentication's allowed redirect URLs.

Free tiers have usage limits and provider terms can change. A custom domain generally costs extra; use the free Vercel subdomain initially.

## 6. What is editable

- Meals, prices, descriptions, calories, protein, photos and availability: Admin → Meals (cloud-synced after Supabase setup).
- Subscription plans: Admin → Plans.
- Homepage headline and announcement: Admin → Storefront.
- Order status: Admin → Orders.
- Visual theme and responsive layout: `src/style.css`.
- Website behaviour: `src/main.jsx`.

## 7. Launch checklist

This is a deployable starter, not a certified production food-delivery system. Before accepting real customers, complete the payment/webhook integration, secure and rate-limit public API endpoints, validate prices on the server, configure delivery areas and fees, publish accurate allergy/nutrition details, and add privacy policy, terms, refund/cancellation policy, business contact details and customer support. Test account confirmation, password recovery, admin permissions, email delivery, mobile layouts and order lifecycle end-to-end.
