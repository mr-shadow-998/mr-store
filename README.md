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
- Hero artwork: local lightweight SVG; no third-party hero image request.
- Fonts: system font stack to reduce render-blocking external requests.

## Current features
- Product catalogue, search, category filter, sort, ratings, cart and WhatsApp order handoff.
- Admin login, product add/edit/delete, store settings and password update.
- Supplier import approval queue: pending items do not appear on the public storefront. Admin can approve and publish or reject.
- Generic CSV importer: imported supplier rows remain pending until owner approval. This is not a live Markaz API connector.
- Free scripted FAQ fallback for customer support.
- Global click acknowledgement, progress indicator and form feedback.
- Custom premium category showcase and local SVG hero art.
- The connected catalogue currently contains 0 products. No fake/demo inventory was inserted; the storefront displays a branded WhatsApp enquiry state until real products are imported.

## Supabase customer-support agent
- Edge Function: `mr-store-agent`
- Live endpoint: `https://mloaepvdcnnmsmaewasc.supabase.co/functions/v1/mr-store-agent`
- Deployed version: 9
- Source: `supabase/functions/mr-store-agent/index.ts`
- Uses Gemini 3.5 Flash only when the server-side secret `GEMINI_API_KEY` is configured.
- Uses the private `ai_rate_limits` table and `consume_ai_rate_limit` RPC for per-IP limits (12 requests/minute and 100/day).
- Order, payment, delivery, return/refund and personal-data questions are handed to human support instead of being sent to the model.
- The Gemini key has NOT been configured yet. Until it is added, the widget uses the free scripted FAQ fallback and makes no model requests.

### Activate Gemini (when ready)
1. Open Google AI Studio: https://aistudio.google.com/app/apikey
2. Create a Gemini API key under the user's own Google account.
3. In Supabase Dashboard, open Edge Functions → Secrets.
4. Add the secret name `GEMINI_API_KEY` and paste the key value.
5. Never place this key in GitHub, browser JavaScript, HTML, public files or chat.

Google's Gemini API lists a free tier for selected models, with changing quotas and terms. Google states free-tier content may be used to improve its products. Do not send customer personal/order data to the model. See https://ai.google.dev/gemini-api/docs/pricing.

## Markaz supplier integration
- Official Markaz export workflows are available:
  - https://www.markaz.app/export-to-store
  - https://www.markaz.app/export-product-data
- Public reseller API documentation and account access have not been verified.
- An email asking Markaz for official API/partner documentation was SENT to hello@markaz.app from the connected Gmail account on 2026-11-30.
- Until Markaz confirms an approved integration, supplier products must be imported manually through CSV and reviewed in the approval queue.
- Markaz order placement, live stock checks and shipment tracking remain manual.

## Security
- Browser config contains only the Supabase public URL and publishable key.
- Never add Supabase service-role, Gemini, OpenAI or Markaz secrets to this repository.
- The rate-limit table has RLS enabled with a service_role-only policy; anon and authenticated users have no access.
- Admin users authenticate with Supabase Auth and must exist in `public.admin_users`.
- The only remaining Supabase security warning is leaked-password protection disabled; enable it in Authentication → Settings → Password Security.

## Deployment
GitHub Pages is configured for the repository's `main` branch. Commits to `main` publish automatically after GitHub Pages finishes its build.


## Local Desktop queue helper (optional)
- Scripts: `tools/setup-queue-agent.ps1` and `tools/queue-agent.ps1`.
- Once a Gemini API key is created in Google AI Studio, copy it to the clipboard and run the setup script in PowerShell. The script stores the key encrypted with Windows DPAPI for the current Windows user; it does not write the key to the repository or text files.
- A Windows logon task then checks Desktop `que.txt` every 60 seconds. It calls Gemini only when the queue content changes, appends Roman Urdu replies to `ans.txt`, and writes blockers/errors to `help.txt`.
- The same free-tier Gemini key can be used by the website Edge Function and the local queue helper; the setup script stores the local copy encrypted with Windows DPAPI. The local agent is intentionally restricted: it can read/write text files only inside its MR-Store-Agent workspace, create folders there, open approved HTTPS sites, and check the public store. It cannot run shell commands, access Gmail, publish GitHub changes, change Supabase, make purchases, or wake/send messages to ChatGPT.
- The PC must be powered on and the Windows user logged in. To stop it, create Desktop\MR-Store-Agent\STOP_AGENT. Existing queue content is preserved during setup and is not processed until the user edits it after setup.
- The Gemini API free tier has changing quotas and may use submitted content to improve Google products. Do not put customer personal/order details or secrets in `que.txt`.
