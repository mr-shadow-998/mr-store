# Supplier CSV import — MR Store

Yeh importer common Shopify/WooCommerce style CSV files aur milte-julte supplier exports ke liye hai.

## CSV mein zaroori columns
- Product name: `Product Name`, `Title`, `Name`, `Product` ya `Item Name`
- Supplier cost: `Supplier Cost`, `Cost`, `Wholesale Price`, `Purchase Price`, `Regular Price`, `Variant Price` ya `Price`

## Optional columns
- SKU / product code
- Category
- Description
- Image URL / image link
- Supplier URL / source URL / product URL (order handoff link)
- Stock / availability / quantity
- Handle / slug
- Option1 / Option2 values for variants

## Import process
1. Supplier se CSV export/download karein, ya supplier se poochhein ke CSV export available hai.
2. MR Store Admin > Supplier approvals > Bulk import supplier CSV kholein.
3. Supplier ka naam likhein aur CSV file select karein.
4. Import dabayein. Har item Pending state mein approval queue mein jayega.
5. Cost, suggested 40% markup price, photo, SKU aur stock khud verify karein.
6. Sirf confirmed stock aur theek product details wale items approve karein. Baqi reject karein.

## Important
- Importer supplier ki website par login nahi karta aur na hi private API ko scrape karta hai.
- CSV ka price delivery, tax ya COD fee include karta ho to 40% markup se pehle landed cost ko samjhein.
- Unknown stock ko live stock na samjhein.
- Import hona product ko public website par publish nahi karta. Owner approval lazmi hai.
