# Markaz CSV import — MR Store

Markaz ka verified public custom-store workflow CSV export hai; is repo mein koi unofficial/private API endpoint use nahi hota.

## Export
1. Markaz reseller account mein login karein.
2. Official Export to My Store page kholein: https://www.markaz.app/export-to-store
3. Tech/accessories ke woh products select karein jinhein aap MR Store par consider karna chahte hain.
4. Export format Shopify CSV choose karein. Is importer mein Shopify aur WooCommerce ke aam columns map hote hain.
5. Markaz export margin/profit ko 0% rakhein, kyun ke MR Store approval queue 40% suggested markup calculate karti hai.
6. CSV file download karein. Markaz export per batch up to 50 products aur 100 new products/day ki limit batata hai.

## Import and approval
1. MR Store Admin page par sign in karein.
2. Supplier approvals / Bulk import Markaz CSV section mein CSV select karein.
3. Import ke baad items pending rehte hain; public website par abhi nahi dikhte.
4. Har item ka title, photo URL, SKU, exported cost, suggested 40% price aur stock status review karein.
5. Stock unknown ho to Markaz account mein manually confirm karein. Out-of-stock items approve nahi ho sakte.
6. Sirf woh items approve karein jin ki cost, stock, photo aur product details aap verify kar chuke hon. Baqi reject karein.

## Pricing caution
Markaz export price mein product price ke saath delivery/COD fees bhi include ho sakti hain. 40% markup apply karne se pehle export breakdown dekhein, taake fees par galti se double markup na lage.

## API and stock sync
Markaz ka Shopify dropshipping portal aur inCart storefront alag products hain. Public custom API documentation/access for this GitHub Pages site verify nahi hua. CSV export ke baad stock updates aur Markaz orders manually verify/place karne honge jab tak Markaz official custom API access na de.
