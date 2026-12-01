const C = MR_CONFIG;
const ready = C.supabaseUrl.startsWith("https://") && !C.supabaseAnonKey.startsWith("PASTE_") && !!window.supabase;
const db = ready ? supabase.createClient(C.supabaseUrl, C.supabaseAnonKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  global: { headers: { "X-Client-Info": "mr-store-web" } }
}) : null;
let products = [];
let settings = { whatsapp: C.whatsapp, store_name: C.storeName };
let bag = [];
try {
  const saved = JSON.parse(localStorage.getItem("mrbag") || "[]");
  if (Array.isArray(saved)) bag = saved.filter(x => x && typeof x.id === "string" && Number(x.qty) > 0 && Number(x.price) >= 0)
    .map(x => ({ id: x.id, name: String(x.name || ""), price: Number(x.price), qty: Math.max(1, Math.floor(Number(x.qty))) }));
} catch { bag = []; }

const money = n => C.currency + " " + Number(n || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 });
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const wa = m => "https://wa.me/" + String(settings.whatsapp || C.whatsapp).replace(/\D/g, "") + "?text=" + encodeURIComponent(m);

function emptyState() {
  return '<div class="empty-state"><small>THE COLLECTION IS BEING CURATED</small><h3>Something good is on its way.</h3><p>Hamari pehli product collection tayyar ho rahi hai. Aap apni pasand ka item WhatsApp par pooch sakte hain.</p><a class="btn" href="' + wa("Hello MR Store! Please tell me when your product collection is available.") + '" target="_blank" rel="noopener">Ask on WhatsApp ↗</a></div>';
}
function card(p) {
  const image = p.image_url
    ? '<img src="' + esc(p.image_url) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.hidden=true;this.parentElement.classList.add(\'photo-missing\');this.parentElement.insertAdjacentHTML(\'beforeend\',\'<span class=&quot;photo-mark&quot;>MR</span>\')">'
    : "";
  const video = p.video_url
    ? '<div class="product-video"><video controls preload="none" playsinline style="width:100%;max-height:220px;border-radius:12px;background:#000" aria-label="Product video: ' + esc(p.name) + '"><source src="' + esc(p.video_url) + '"></video></div>'
    : "";
  const hasReviews = Number(p.review_count || 0) > 0;
  const rating = hasReviews ? '<p class="stars" aria-label="Rating ' + Number(p.rating || 0) + ' out of 5">★★★★★ <span>' + Number(p.rating || 0).toFixed(1) + ' · ' + Number(p.review_count || 0) + ' reviews</span></p>' : '<p class="stars"><span>New · No reviews yet</span></p>';
  const availability = p.stock_status === "in_stock" ? '<small class="product-stock">Stock listed · confirm before dispatch</small>' : '<small class="product-stock">Pre-order · stock confirmation required</small>';
  return '<article class="product"><div class="photo">' + (image || '<span class="photo-mark">MR</span>') + '</div>' + video + '<small>' + esc(p.category) + '</small><h3>' + esc(p.name) + '</h3>' + availability + rating + '<b>' + money(p.price) + '</b><div><button data-add="' + esc(p.id) + '">Add to bag +</button><button data-rate="' + esc(p.id) + '">Rate</button></div></article>';
}
function render() {
  const featured = document.querySelector("#featured");
  if (featured) { featured.setAttribute("aria-busy", "false"); featured.innerHTML = products.slice(0, 4).map(card).join("") || emptyState(); }
  const list = document.querySelector("#products");
  if (list) {
    list.setAttribute("aria-busy", "false");
    const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
    const category = document.querySelector("#category");
    if (category) category.innerHTML = '<option value="">All categories</option>' + categories.map(c => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join("");
    filter();
  }
  document.querySelectorAll("#cartCount").forEach(x => x.textContent = String(bag.reduce((n, x) => n + x.qty, 0)));
  const contact = document.querySelector("#contactWA");
  if (contact) contact.setAttribute("href", wa("Hello MR Store! I would like to know about your products."));
}
function filter() {
  const search = document.querySelector("#search"), category = document.querySelector("#category");
  const sort = document.querySelector("#sort"), list = document.querySelector("#products");
  if (!search || !category || !sort || !list) return;
  const q = search.value.toLowerCase(), c = category.value, s = sort.value;
  const filtered = products.filter(p => (!c || p.category === c) && (String(p.name) + " " + String(p.category) + " " + String(p.description || "")).toLowerCase().includes(q));
  if (s === "low") filtered.sort((a,b) => a.price - b.price);
  if (s === "high") filtered.sort((a,b) => b.price - a.price);
  if (s === "rating") filtered.sort((a,b) => b.rating - a.rating);
  list.innerHTML = filtered.map(card).join("") || (products.length ? '<div class="empty-state"><h3>No matching products.</h3><p>Search ya category change karke dobara try karein.</p></div>' : emptyState());
  const count = document.querySelector("#count");
  if (count) count.textContent = filtered.length + " products";
}
function drawBag() {
  try { localStorage.setItem("mrbag", JSON.stringify(bag)); } catch {}
  document.querySelectorAll("#cartCount").forEach(x => x.textContent = String(bag.reduce((n, x) => n + x.qty, 0)));
  const box = document.querySelector("#cartItems");
  if (box) box.innerHTML = bag.map(x => '<p>' + esc(x.name) + ' × ' + x.qty + ' <button data-remove="' + esc(x.id) + '">Remove</button></p>').join("") || "Your bag is empty";
  const total = bag.reduce((n, x) => n + x.price * x.qty, 0);
  const totalNode = document.querySelector("#cartTotal");
  if (totalNode) totalNode.textContent = money(total);
}
const STORE_CACHE_KEY = "mrstore_public_cache_v4";
function readStoreCache() {
  try {
    const cached = JSON.parse(localStorage.getItem(STORE_CACHE_KEY) || "null");
    if (!cached || Date.now() - cached.savedAt > 5 * 60 * 1000) return false;
    if (Array.isArray(cached.products)) products = cached.products;
    if (cached.settings && typeof cached.settings === "object") settings = Object.assign({}, settings, cached.settings);
    return true;
  } catch { return false; }
}
function writeStoreCache() {
  try { localStorage.setItem(STORE_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), products, settings })); } catch {}
}
async function init() {
  const needsCatalogue = !!(document.querySelector("#featured") || document.querySelector("#products"));
  const needsSettings = !!(document.querySelector("#contactWA") || document.querySelector("#cart"));
  if (!db || (!needsCatalogue && !needsSettings)) { render(); return; }
  const hadFreshCache = readStoreCache();
  if (hadFreshCache) render();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const requests = [];
    const productIndex = needsCatalogue ? requests.push(
      db.from("products").select("id,name,category,price,rating,review_count,description,image_url,video_url,created_at,stock_status")
        .eq("active", true).eq("approval_status", "approved").neq("stock_status", "out_of_stock").order("created_at", { ascending: false }).limit(60).abortSignal(controller.signal)
    ) - 1 : -1;
    const settingsIndex = needsSettings ? requests.push(
      db.from("store_settings").select("store_name,whatsapp").eq("id", 1).maybeSingle().abortSignal(controller.signal)
    ) - 1 : -1;
    const results = await Promise.all(requests);
    if (productIndex >= 0) {
      if (results[productIndex].error) throw results[productIndex].error;
      products = results[productIndex].data || [];
    }
    if (settingsIndex >= 0 && results[settingsIndex].data) settings = Object.assign({}, settings, results[settingsIndex].data);
    writeStoreCache();
  } catch (error) {
    console.warn("MR Store data load failed:", error && error.message ? error.message : error);
    if (!hadFreshCache && window.MRNotify) window.MRNotify("Internet slow hai. Store dobara refresh karein.");
  } finally {
    clearTimeout(timeout);
  }
  render();
}
document.addEventListener("click", async e => {
  const add = e.target.closest("[data-add]");
  if (add) {
    const product = products.find(x => x.id === add.dataset.add);
    if (!product) return;
    const existing = bag.find(x => x.id === product.id);
    existing ? existing.qty++ : bag.push({ id: product.id, name: product.name, price: Number(product.price), qty: 1 });
    drawBag();
    const cart = document.querySelector("#cart");
    if (cart) cart.classList.add("show");
    if (window.MRNotify) window.MRNotify("Added to bag: " + product.name);
  }
  const rate = e.target.closest("[data-rate]");
  if (rate) {
    const value = Number(prompt("Rate this product from 1 to 5"));
    if (!Number.isFinite(value) || value < 1 || value > 5) { if (window.MRNotify) window.MRNotify("Rating 1 se 5 ke darmiyan dein."); }
    else if (!db) { if (window.MRNotify) window.MRNotify("Rating service abhi available nahi."); }
    else {
      const result = await db.from("ratings").insert({ product_id: rate.dataset.rate, rating: value });
      if (window.MRNotify) window.MRNotify(result.error ? "Rating submit nahi ho saki." : "Shukriya! Aapki rating submit ho gayi.");
    }
  }
  const remove = e.target.closest("[data-remove]");
  if (remove) {
    bag = bag.filter(x => x.id !== remove.dataset.remove);
    drawBag();
    if (window.MRNotify) window.MRNotify("Item removed from your bag.");
  }
});
["search", "category", "sort"].forEach(id => {
  const node = document.querySelector("#" + id);
  if (node) node.addEventListener(id === "search" ? "input" : "change", filter);
});
const cartOpen = document.querySelector("#cartOpen");
if (cartOpen) cartOpen.addEventListener("click", () => {
  const cart = document.querySelector("#cart");
  if (cart) cart.classList.add("show");
  if (window.MRNotify) window.MRNotify("Your bag is open.");
});
const cartClose = document.querySelector("#cartClose");
if (cartClose) cartClose.addEventListener("click", () => {
  const cart = document.querySelector("#cart");
  if (cart) cart.classList.remove("show");
  if (window.MRNotify) window.MRNotify("Your bag is closed.");
});
const checkout = document.querySelector("#checkout");
if (checkout) checkout.addEventListener("click", () => {
  if (!bag.length) { if (window.MRNotify) window.MRNotify("Your bag is empty."); return; }
  const total = bag.reduce((n, x) => n + x.price * x.qty, 0);
  if (window.MRNotify) window.MRNotify("Opening WhatsApp with your order details...");
  const lines = bag.map(x => x.name + " x " + x.qty + "\nMR Store price: " + money(x.price) + " / pc").join("\n\n");
  window.open(wa("Hello " + settings.store_name + "! New order request:\n\n" + lines + "\n\nOrder total: " + money(total) + "\nPlease confirm customer name, phone, full address, supplier stock, MOQ and delivery before accepting."), "_blank", "noopener");
});
const footer = document.querySelector("#footer");
if (footer) footer.innerHTML = "<p>MR STORE · ACCESSORIES & MORE</p><p>© " + new Date().getFullYear() + " MR Store · <a href=\"admin.html\">Admin</a></p>";
drawBag();
init();
