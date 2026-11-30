# MR Store v1.2

Static storefront hosted on GitHub Pages with Supabase as its database.

## Current setup
- Store: MR Store
- Supabase project: connected
- Store WhatsApp: +92 315 6282150
- Support email: lurob1000@gmail.com
- Supplier markup target: 40%
- Product publishing: owner approval is required before a supplier item is published.
- Customer help: free scripted FAQ widget (no OpenAI API or paid credits required).

## Deploy / configuration
1. GitHub Pages serves the repository's main branch.
2. `js/config.js` contains only the Supabase project URL and public publishable key. Never place a service-role key, OpenAI key, or Markaz secret in browser code or this public repository.
3. The existing Supabase project has already received `supabase/upgrade_v1_1.sql`. Do not run it again unless setting up another project.
4. Admin access uses Supabase Auth email/password. The signed-in Auth user must also exist in `public.admin_users`.
5. Add and manage store products from the admin page after signing in.

## Free customer-help mode
- `js/support-widget.js` adds a no-API FAQ helper to the public pages.
- It can answer basic questions about products, prices, delivery, returns/refunds, payments, and order tracking.
- It is a scripted FAQ helper, NOT an OpenAI-powered AI chatbot. Unknown and order-specific questions are handed off to WhatsApp/email.
- Since OpenAI API credits are currently zero, no paid AI calls are configured or made.

## Markaz supplier workflow
- Automatic Markaz API sync is not enabled; official API access has not been verified.
- The database has a supplier import queue with a 40% suggested markup and pending approval status.
- Do not publish supplier products without the owner's approval.
- Markaz export/import and order handling may need to remain manual until verified API access is available.

## Future AI setup
When API credits are available, implement and deploy a secured Supabase Edge Function first, then add `OPENAI_API_KEY` to Supabase Edge Function Secrets. Add rate limiting and abuse protection. Never expose that key in HTML, JavaScript, GitHub, or chat.
