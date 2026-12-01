# MR Store

Premium electronics and accessories storefront hosted on GitHub Pages with Supabase database and admin authentication.

## Live store
https://mr-shadow-998.github.io/mr-store/

## Brand and configuration
- Store: MR Store
- WhatsApp: +92 315 6282150
- Support email: lurob1000@gmail.com
- Supplier markup target: 40%
- Currency: PKR
- Visual direction: dark emerald, charcoal and champagne gold; responsive premium storefront.
- Hero visual: premium Unsplash electronics-store photo by Jason Leung, optimized to 1600px and layered under the dark emerald/gold overlay. Free to use under the Unsplash License: https://unsplash.com/photos/smartphones-displayed-on-stands-in-a-store-8M0bVuFI7MY
- Fonts: system font stack to reduce render-blocking external requests.

## Current features
- Product catalogue, search, category filter, sort, ratings, cart and WhatsApp order handoff.
- Admin login, product add/edit/delete, store settings and password update.
- Supplier import approval queue: pending items do not appear on the public storefront. Admin can approve and publish or reject; out-of-stock items are blocked from publication.
- Generic CSV importer: imported supplier rows remain pending until owner approval. This is not a live Markaz API connector.
- Free scripted FAQ fallback for customer support.
- Global click acknowledgement, progress indicator and form feedback.
- Custom premium category showcase and local SVG hero art.
- Connected catalogue currently has 0 products. No fake/demo inventory is inserted; the storefront displays a branded WhatsApp enquiry state until real products are imported.

## Supabase customer-support agent
- Edge Function: mr-store-agent
- Live endpoint: https://mloaepvdcnnmsmaewasc.supabase.co/functions/v1/mr-store-agent
- Deployed version 11 uses the Gemini 3.8 Flash model endpoint.
- Uses Gemini only when server-side secret GEMINI_API_KEY is configured.
- Uses private ai_rate_limits table and consume_ai_rate_limit RPC for per-IP limits (12 requests/minute and 100/day).
- Order, payment, delivery, return/refund and personal-data questions are handed to human support instead of being sent to the model.
- Gemini key is not configured until the owner creates it in Google AI Studio and adds it to Supabase Edge Function Secrets. Until then the widget uses free scripted FAQ fallback and makes no model requests.

### Free Gemini activation
1. Open Google AI Studio: https://aistudio.google.com/app/apikey
2. Create a Gemini API key under the owner's own Google account. Pakistan is listed among supported AI Studio regions, but each Google project must still be eligible for the free tier.
3. Do not enable paid billing. If Google says the project is not eligible for free-tier access, stop; do not add a payment method.
4. In Supabase Dashboard, open Edge Functions → Secrets.
5. Add secret name GEMINI_API_KEY and paste the key value.
6. Never place this key in GitHub, browser JavaScript, HTML, public files, or chat.

Google lists free input/output tokens for selected Gemini models and changing quotas. Google also states free-tier content may be used to improve its products. Do not send customer personal/order details to the model. See https://ai.google.dev/gemini-api/docs/pricing.

## Markaz supplier integration
- Official Markaz Export to My Store workflow: https://www.markaz.app/export-to-store
- Official guide: https://www.markaz.app/blog-post/sell-markaz-products-on-shopify-woocommerce
- No public Markaz reseller API documentation or custom-site API access has been verified. The similarly named Markaaz developer portal is a different business-data company, not Markaz Pakistan. No unofficial/private endpoint is used.
- Markaz's dropshipping portal advertises inventory/order-tracking automation for Shopify; that is not a documented API/connector for this custom GitHub Pages site. Markaz's new inCart shop builder is a separate Markaz-hosted storefront, not an API for MR Store.
- Two API/partner access request emails were sent to hello@markaz.app from the connected Gmail account on 2026-11-30; no reply was found at the latest check.
- Markaz export allows up to 50 products per export and 100 new products per day. Product variants, images, descriptions and SKUs are included.
- For the Export to My Store CSV workflow, Markaz says each customer order is placed manually through the reseller account. Shopify portal automation is a separate integration; no custom-site live stock/order API access has been verified.
- For MR Store, export products at 0% extra profit/margin. Import the CSV in Admin → Supplier approvals → Bulk import Markaz CSV. All imported products remain pending until the owner approves them.
- Markaz export pricing can include product price, delivery fee, COD fee and profit. Review the export price breakdown before using the 40% markup so delivery/COD is not accidentally marked up twice.
- Do not assume imported stock is live. Confirm availability before accepting orders.

## Desktop queue helper
- Source scripts: tools/setup-queue-agent.ps1 and tools/queue-agent.ps1.
- The owner desktop now has a Windows Startup-folder shortcut that launches the PowerShell agent at logon; it checks Desktop que.txt every 60 seconds while the PC is powered on and the Windows user is logged in. Task Scheduler registration returned Access Denied, so the Startup shortcut is used instead.
- The Gemini key is not installed yet; the agent is currently monitor-only. Desktop\\MR-Store-Agent\\Install-Gemini-Key.cmd securely stores a copied Google AI Studio key with Windows DPAPI CurrentUser encryption and clears the clipboard. The key is never written to text files or GitHub.
- After the key is installed, the agent automatically retries queued work that was waiting for a key.
- It appends Roman Urdu results to ans.txt, records blockers in help.txt, and archives completed queue tasks under Desktop\MR-Store-Agent.
- Local tool permissions are restricted to the MR Store workspace, approved public HTTPS pages, JavaScript syntax checks and the public store health check. It cannot access Gmail, Chrome cookies, passwords, OTPs, banking data, make purchases, send emails, publish GitHub changes, or mutate Supabase.
- It can open an approved site in Chrome/default browser but cannot control authenticated Chrome tabs or click account pages.
- The PC must remain on and the user logged in. Stop it by creating Desktop\MR-Store-Agent\STOP_AGENT.
- The local agent cannot wake ChatGPT or send a new ChatGPT message. To continue work in ChatGPT, the user must return to this conversation and ask it to read the queue files.

## Security
- Browser config contains only the Supabase project URL and public publishable key.
- Never add Supabase service-role, Gemini, OpenAI or Markaz secrets to this public repository.
- The rate-limit table has RLS enabled with a service_role-only policy; anon and authenticated users have no access.
- Admin users authenticate with Supabase Auth and must exist in public.admin_users.
- Supabase security warning: leaked-password protection is disabled; enable it in Authentication → Settings → Password Security.
- Applied database hardening: public catalogue RLS only exposes active, approved, in-stock products; out-of-stock supplier items cannot be approved/published. Migration source: supabase/upgrade_v1_3_public_catalogue.sql and supabase/upgrade_v1_4_stock_guard.sql.

## Deployment
GitHub Pages serves the repository's main branch. Commits to main publish automatically after GitHub Pages completes its build.
