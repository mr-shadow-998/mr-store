# MR Store

Premium accessories storefront hosted on GitHub Pages with Supabase database and admin authentication.

## Live site
https://mr-shadow-998.github.io/mr-store/

## Store configuration
- WhatsApp: +92 315 6282150
- Support email: lurob1000@gmail.com
- Markup target: 40%
- Currency: PKR
- Theme: premium dark charcoal and champagne gold

## Current features
- Product catalogue, search, category filter, sort, cart and WhatsApp order handoff.
- Admin login, product add/edit/delete, store settings, password update.
- Supplier import approval queue: pending items do not appear on the public storefront. Admin can approve and publish or reject.
- Admin supports bulk CSV import (product name + supplier cost columns required); every imported row enters the pending approval queue. This is a generic CSV importer, not a verified Markaz-specific API connector.
- Free scripted customer FAQ fallback.
- Global click acknowledgement/progress indicator on interactive controls and forms.
- Supabase Edge Function `mr-store-agent` deployed with database-backed per-IP rate limits (12/minute and 100/day), message-size limits and approved-catalogue context; ready for a Gemini API key.
- The AI rate-limit table and RPC are created by `supabase/upgrade_v1_3_ai_rate_limits.sql` and have been applied to the connected Supabase project.

## Customer AI activation (not yet active)
The Edge Function is deployed at:
`https://mloaepvdcnnmsmaewasc.supabase.co/functions/v1/mr-store-agent`

It expects a secret named `GEMINI_API_KEY` in Supabase Edge Function Secrets. The secret has NOT been configured. Until it is added, the customer-help widget automatically uses the local free FAQ fallback and the AI assistant does not make external model requests.

Google AI Studio API key creation:
https://aistudio.google.com/app/apikey

After a key is created, add it in Supabase Dashboard → Edge Functions → Secrets as `GEMINI_API_KEY`. Never place it in this public repository, browser JavaScript, HTML, or chat.

Google's Gemini API currently lists a free tier for selected models; availability, limits, and terms can change. Free-tier content may be used to improve Google's products. Check the current official pricing and terms before using customer data:
https://ai.google.dev/gemini-api/docs/pricing

## Markaz supplier integration
Markaz's official website lists an `Export to my store` workflow and a separate product-data export resource:
- https://www.markaz.app/export-to-store
- https://www.markaz.app/export-product-data

A public reseller API and credentials have NOT been verified. No private app endpoint or unofficial scraping is used. A support email draft requesting official API/export documentation was prepared but NOT sent. Until Markaz confirms an approved integration method, supplier products must be imported manually into the approval queue.

Markaz official Pakistan contact listed on its website: hello@markaz.app / +92 302 2222277.

## Security
- Browser config contains only the Supabase public URL and publishable key.
- Never add a Supabase service-role key, Gemini API key, OpenAI API key, or Markaz secret to this repository.
- Edge Function currently has a lightweight in-memory request throttle; for higher traffic, add persistent per-user/IP rate limiting and monitoring before scaling.
- Admin users authenticate with Supabase Auth and must exist in `public.admin_users`.

## Deployment
GitHub Pages is configured for the repository's main branch. Commits to main publish automatically after GitHub Pages finishes its build.


## Customer support AI (server-side)
- Supabase Edge Function: `mr-store-agent` (deployed, version 4).
- Source: `supabase/functions/mr-store-agent/index.ts`.
- The function uses a server-side `GEMINI_API_KEY` secret and the Gemini Flash API. No AI key is stored in the browser or this repository.
- Add `GEMINI_API_KEY` under Supabase Dashboard → Edge Functions → Secrets to activate AI answers. Until then, the website uses the free scripted FAQ fallback.
- The function applies per-IP minute/day limits using the private `ai_rate_limits` table. Order, payment, delivery, return/refund, and personal-data questions are handed to WhatsApp support instead of being sent to the model.
- Free Gemini API usage is quota-limited; Google states free-tier content may be used to improve Google products. Do not send customer personal or order data to the model.

## Markaz supplier workflow
- Public Markaz merchant API documentation/access has not been verified.
- The existing dashboard supports Markaz CSV import to the approval queue; items stay pending until the owner approves them.
- Markaz order placement and stock confirmation remain manual unless Markaz provides an official API for this account.
