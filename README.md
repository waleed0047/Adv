# NOIR — Atelier 07

A small clothing-shop scene inspired by the supplied references: the supplied rainy storefront photo is used as the exterior view, with a shutter-like reveal into a compact amber-lit interior. Cropped photo textures from the references are used on the plaster walls, exposed concrete ceiling, concrete floor, brick, shutter, and wet street. A central rail carries flat 2D jacket cutouts; there are no 3D garments, shoes, or non-clothing products.

## Run locally

From the project folder, run with PHP 8 or newer:

```bash
php -S localhost:8000
```

Open <http://localhost:8000>. `index.php` serves the page in `index.html`; scene code, styling, and original garment images are in `assets/`.

Three.js and typefaces load from public CDNs, so use a modern browser with WebGL and an internet connection. Store/cart state is saved in browser local storage. The checkout screen is a payment-provider integration point only; no real payments are processed.

## Experience

Enter the atelier from the cinematic storefront, drag to look around, use the clothing zone shortcuts, and click one of the three 2D garment displays to inspect details, sizes, colour variants, and add clothing to the persistent bag. Search, clothing-only category filters, wishlist, and recently viewed items are included.
