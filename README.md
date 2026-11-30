# MR Store v1.3

Static storefront hosted on GitHub Pages with Supabase as its database.

## Current setup
- Store: MR Store
- Supabase project: connected
- Store WhatsApp: +92 315 6282150
- Support email: lurob1000@gmail.com
- Supplier markup target: 40%
- Supplier publishing: approval-first; pending products are not visible in the storefront.
- Customer help: free scripted FAQ widget (no OpenAI API or paid credits required).

## Admin dashboard
- Open `admin.html`.
- Sign in with the Supabase Auth **email and password** for an account that is listed in `public.admin_users`.
- Products tab: add/edit products and manage visibility.
- Supplier approvals tab: manually add supplier/Markaz items to a pending queue, review cost and suggested selling price, then approve or reject.
- Approving an item creates a live product at supplier cost + 40% in one database transaction.
- Rejecting an item marks it rejected and does not publish it.
- The current admin approval panel does not automatically import from Markaz. Markaz API access has not been verified.

## Deploy / configuration
1. GitHub Pages serves the repository's main branch.
2. `js/config.js` contains only the Supabase project URL and public publishable key. Never place a service-role key, OpenAI key, or Markaz secret in browser code or this public repository.
3. Existing Supabase upgrades `upgrade_v1_1.sql`, `upgrade_v1_2_security.sql`, and `upgrade_v1_3_admin_approval.sql` have been applied to the connected project. Do not rerun them on this project.
4. Admin authorization is checked server-side by Supabase RLS and the `is_current_user_admin()` function. The signed-in Auth user must also exist in `public.admin_users`.

## Free customer-help mode
- `js/support-widget.js` adds a no-API FAQ helper to the public pages.
- It can answer basic questions about products, prices, delivery, returns/refunds, payments, and order tracking.
- It is a scripted FAQ helper, NOT an OpenAI-powered AI chatbot. Unknown and order-specific questions are handed off to WhatsApp/email.
- Since OpenAI API credits are currently zero, no paid AI calls are configured or made.

## Markaz supplier workflow
- Automatic Markaz API sync is not enabled; official API access has not been verified.
- Add supplier details manually in the Supplier approvals tab until a supported integration is available.
- Suggested price is calculated using the agreed 40% markup.
- Only approved products appear in the public catalogue.

## Future AI setup
When API credits are available, implement and deploy a secured Supabase Edge Function first, then add `OPENAI_API_KEY` to Supabase Edge Function Secrets. Add rate limiting and abuse protection. Never expose that key in HTML, JavaScript, GitHub, or chat.
