# MR Store

MR Store is a responsive electronics, accessories and everyday-tech marketplace hosted on GitHub Pages with Supabase database and admin authentication.

## Live store
https://mr-shadow-998.github.io/mr-store/

## Brand and settings
- Store name: MR Store
- WhatsApp: +92 315 6282150
- Support email: lurob1000@gmail.com
- Currency: PKR
- Target markup: 40%
- Design: fresh emerald/white marketplace theme with warm orange accents, responsive product cards, swipeable mobile category cards and subtle motion.

## Current features
- Product catalogue, search, category filter, sorting, ratings, cart and WhatsApp order handoff.
- Admin login, product add/edit/delete, product photo upload, store settings and password update.
- Supplier approval queue: imported products stay pending until the owner approves them.
- Out-of-stock items are blocked from public listings.
- Generic Shopify/WooCommerce-style CSV importer; supplier name is specified by the owner.
- Free scripted FAQ fallback. It does not require a paid API.
- Touch-friendly controls, swipe-to-close cart, reveal motion and desktop hover depth.
- Current live catalogue has 0 real products. No fake/demo products are inserted.

## Supplier sourcing — not connected yet
Initial supplier shortlist:
- MobiMart Wholesale (Pakistan mobile accessories): https://mobimartwholesale.com/
- QS Enterprise (Pakistan mixed wholesale categories): https://qsenterprise.com/
- 1688 (China domestic wholesale, low prices may require a sourcing agent): https://www.1688.com/
- Alibaba (international bulk suppliers): https://www.alibaba.com/

No supplier has been selected or connected yet. Compare actual landed cost, minimum order quantity, delivery, returns, product quality and stock confirmation before importing. Supplier products remain pending until the owner approves them. Do not scrape private endpoints or assume a website has an API; use only the supplier's documented API or permitted CSV export once selected.

## Customer support agent
- Supabase Edge Function: mr-store-agent
- Endpoint: https://mloaepvdcnnmsmaewasc.supabase.co/functions/v1/mr-store-agent
- Server-side Gemini integration is prepared with per-IP rate limits (12 requests/minute and 100/day).
- The Gemini secret is not configured. The customer widget therefore uses the free scripted FAQ fallback and does not make paid model calls.
- If the owner later chooses to activate Gemini, create a key only if Google AI Studio offers a free tier for the account/project. Do not enable billing. Store it only as Supabase Edge Function Secret GEMINI_API_KEY.
- Do not send customer private/order/payment information to an LLM. Sensitive cases are routed to human support.

## Desktop workspace
- Main working copy: D:\New Folder\MR-Store-Workspace
- Agent scripts archive: D:\New Folder\Agent-Tools\MR-Store-Agent
- Backups: D:\New Folder\Backups
- Project notes: D:\New Folder\PROJECT-NOTES.txt
- Desktop queue agent currently has no Gemini key and is not running. It is monitor-only until an eligible free-tier key is configured. Do not paste secrets into text files, chat or GitHub.

## Security
- Browser config contains only the Supabase URL and public publishable key.
- Never add service-role, Gemini, OpenAI or supplier API secrets to browser code or this public repository.
- Admin users authenticate with Supabase Auth and must exist in public.admin_users.
- The database exposes only active, approved and in-stock products to anonymous visitors.
- Enable Supabase leaked-password protection in Authentication > Settings > Password Security.

## Deployment
GitHub Pages deploys the main branch. Changes may take a short time to appear after commits.
