import "jsr:@supabase/functions-js/edge-runtime.d.ts";
const PUBLIC_KEY = "sb_publishable_5XzfmWuKnrHF8QzaOAMYUg_wIOWXAkU";
const MODEL = "gemini-3.8-flash";
const allowedOrigins = new Set(["https://mr-shadow-998.github.io", "http://localhost:5500", "http://127.0.0.1:5500"]);
const cors = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && allowedOrigins.has(origin) ? origin : "https://mr-shadow-998.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
});
const json = (body: unknown, status: number, origin: string | null) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(origin), "Content-Type": "application/json", "Cache-Control": "no-store" } });
async function hashIp(ip: string, pepper: string): Promise<string> {
  const bytes = new TextEncoder().encode(ip + ":" + pepper);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function allowRequest(url: string, serviceRole: string, ipHash: string, bucket: string, seconds: number, limit: number): Promise<boolean> {
  const response = await fetch(url + "/rest/v1/rpc/consume_ai_rate_limit", {
    method: "POST",
    headers: { apikey: serviceRole, Authorization: "Bearer " + serviceRole, "Content-Type": "application/json" },
    body: JSON.stringify({ p_bucket: bucket, p_ip_hash: ipHash, p_window_seconds: seconds, p_limit: limit })
  });
  if (!response.ok) throw new Error("Rate limit service unavailable");
  return await response.json() === true;
}
Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405, origin);
  if (!origin || !allowedOrigins.has(origin)) return json({ error: "Origin not allowed" }, 403, origin);
  if (req.headers.get("apikey") !== PUBLIC_KEY) return json({ error: "Invalid public app key" }, 401, origin);
  const length = Number(req.headers.get("content-length") || 0);
  if (length > 8_000) return json({ error: "Request too large." }, 413, origin);
  let body: { message?: string; history?: Array<{ role: string; text: string }> };
  try { body = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400, origin); }
  if (JSON.stringify(body).length > 8_000) return json({ error: "Request too large." }, 413, origin);
  const message = String(body.message || "").trim();
  if (!message || message.length > 1200) return json({ error: "Please enter a message of 1–1200 characters." }, 400, origin);
  const privateCase = /(order|tracking|track|parcel|delivery address|address|phone number|mobile number|refund|return|exchange|payment|bank|account|otp|password|cnic|card number|personal details|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|(?:\+?92|0)?3\d{9}|\b\d{10,13}\b|\b\d{5}-\d{7}-\d\b)/i;
  if (privateCase.test(message)) return json({ answer: "Is mamlay mein aapki privacy aur order details ki wajah se human support behtar rahegi. Meherbani karke WhatsApp par rabta karein: +92 315 6282150. Email: lurob1000@gmail.com.", handoff: true }, 200, origin);
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) return json({ error: "AI is not activated yet. Free quick-help remains available." }, 503, origin);
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRole = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRole) return json({ error: "Secure rate limiter is not configured." }, 503, origin);
  const ip = (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  try {
    const ipHash = await hashIp(ip, serviceRole);
    const minuteAllowed = await allowRequest(supabaseUrl, serviceRole, ipHash, "minute", 60, 12);
    const dayAllowed = await allowRequest(supabaseUrl, serviceRole, ipHash, "day", 86400, 100);
    if (!minuteAllowed || !dayAllowed) return json({ error: "You have reached the free chat limit. Please contact us on WhatsApp." }, 429, origin);
  } catch { return json({ error: "Secure rate limiter is temporarily unavailable." }, 503, origin); }
  let catalogue = "No live catalogue data available.";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (anonKey) {
    try {
      const response = await fetch(supabaseUrl + "/rest/v1/products?select=name,category,price,description,stock_status,active,approval_status&active=eq.true&approval_status=eq.approved&stock_status=neq.out_of_stock&limit=40", {
        headers: { apikey: anonKey, Authorization: "Bearer " + anonKey }
      });
      if (response.ok) catalogue = JSON.stringify(await response.json());
    } catch { /* continue with store policy context only */ }
  }
  const history = Array.isArray(body.history)
    ? body.history.slice(-6).filter((m) => m && typeof m.text === "string" && !privateCase.test(m.text))
      .map((m) => ({ role: m.role === "model" ? "model" : "user", parts: [{ text: String(m.text || "").slice(0, 700) }] }))
    : [];
  const system = "You are MR Store's customer support assistant. Answer politely in the language the customer uses (Roman Urdu or English). Use only the product catalogue below for exact names/prices/stock. Never invent product availability, delivery dates, warranty, refunds, payment methods or order status. Store WhatsApp is +92 315 6282150; support email is lurob1000@gmail.com. For order-specific, payment, return, refund, delivery address, account, or personal-data matters, direct customers to human support. Never ask them to share private details in this chat. Never request passwords, OTPs, CNIC, or bank/card details. Product publishing is owner-approved. Markaz supplier API integration is not active. If uncertain, clearly say a human must confirm. Keep answers concise. Catalogue: " + catalogue;
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [...history, { role: "user", parts: [{ text: message }] }],
        generationConfig: { temperature: 0.25, maxOutputTokens: 450 }
      }),
      signal: AbortSignal.timeout(15_000)
    });
    const data = await response.json();
    if (!response.ok) return json({ error: "AI service temporarily unavailable." }, 502, origin);
    const answer = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("").trim();
    if (!answer) return json({ error: "No answer returned." }, 502, origin);
    return json({ answer }, 200, origin);
  } catch { return json({ error: "AI service temporarily unavailable." }, 502, origin); }
});
