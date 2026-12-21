# NOIR — Atelier 07

An immersive fashion-store concept inspired by the supplied reference clip: a dark street-facing entrance opens into a warm, softly glowing boutique with a single clothing rail. Clothing is displayed only as **flat 2D editorial cutout images**; there are no 3D garments, shoes, or non-clothing products.

## Run locally

From the project folder, run with PHP 8 or newer:

```bash
php -S localhost:8000
```

Open <http://localhost:8000>. `index.php` serves the page in `index.html`; scene code, styling, and original garment images are in `assets/`.

Three.js and typefaces load from public CDNs, so use a modern browser with WebGL and an internet connection. Store/cart state is saved in browser local storage. The checkout screen is a payment-provider integration point only; no real payments are processed.

## Experience

Enter the atelier from the cinematic storefront, drag to look around, use the clothing zone shortcuts, and click one of the three 2D garment displays to inspect details, sizes, colour variants, and add clothing to the persistent bag. Search, clothing-only category filters, wishlist, and recently viewed items are included.
