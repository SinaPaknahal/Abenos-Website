# Abnoos — corporate website (design foundation)

Persian (RTL) corporate site for **آبنوس**, an industrial water-treatment and RO company.
Four design templates, six colour palettes, a procedural 3D RO hero, product catalogue,
product detail pages and an inquiry flow — all on one shared design system.

## Run

```bash
npm install
npm run dev            # http://localhost:3000, also reachable from phones on the same Wi-Fi
npm run dev:local      # localhost only
npm run build          # static export to ./out (any static host / CDN)
npm test               # palette contrast, product data integrity, Persian formatting
npm run typecheck
npm run build:preview  # dist-preview/abnoos.html — single-file shareable preview (hash routes)
```

### Preview on a phone (same Wi-Fi)
`npm run dev` listens on `0.0.0.0` and prints the address to open, e.g. `http://192.168.1.23:3000`.
The IP is read from the computer at start-up (`scripts/lan-url.mjs`); nothing machine-specific is stored.
On Windows, allow Node.js through the firewall for **Private networks** when prompted (or later in
Windows Security → Firewall → Allow an app). `allowedDevOrigins` in `next.config.mjs` only affects the dev server.

### Deploy (Vercel)
Import the GitHub repository at vercel.com/new. Vercel detects Next.js; the defaults are correct
(build `next build`, output handled by the framework preset). No environment variables are needed.

Stack: Next.js 15 (App Router, static export), React 19, TypeScript, three.js. No CSS framework:
colour and layout come from CSS custom properties so palettes and templates can be swapped at runtime.

## Structure

```
app/                      Next.js routes: /, /products, /products/[slug], /templates
src/content/              site copy (site.ts) and product data (products.ts)  ← edit content here
src/design/palettes.ts    colour palettes (single source of truth for colour)
src/design/templates.ts   template registry metadata
src/templates/<id>/       each template's home-page composition
src/templates/index.tsx   template → landing-page component
src/components/           shared UI: header, footer, the one product card, overlays (inquiry/search), studio dock, 3D hero
src/site/                 shared page views: shop, product detail, cart, checkout, login/register, account, template gallery
src/store/                cart and account state (React context + localStorage), pricing rules (pricing.ts)
src/three/roScene.ts      procedural 3D RO skid (three.js, no external assets)
src/lib/                  studio state (template/palette persistence), navigation, Persian formatting
src/styles/               tokens.css → base.css → pages.css → studio.css → templates/<id>.css → store.css
preview/                  hash-routed entry used for the single-file preview build
```

### Add a template
1. Add metadata to `src/design/templates.ts`.
2. Create `src/templates/<id>/Home.tsx`.
3. Register it in `src/templates/index.tsx`.
4. Add `src/styles/templates/<id>.css`, scoping every rule with `[data-template="<id>"]`, and import it in `src/styles/index.css`.

### The store is shared, on purpose
Templates own only the landing page. The catalogue (`/products`), product pages and the product card
(`ProductCard`, `ProductGrid`) are one design system in `src/styles/store.css`, scoped to `.store` with its own
`st-` classes, so it looks identical under every template and follows only the visitor's palette and corner setting.
Landing pages may place `ProductCard`s in their own layouts, but must not restyle them; `npm test` fails if a
template stylesheet targets store classes.

### Store pages and how they connect
| Route | View | Notes |
|---|---|---|
| `/products?cat=&sub=` | `CatalogView` | categories + subcategories, search, price/stock/sale filters, sorting; filter sheet on phones |
| `/products/<slug>` | `ProductView` | gallery, buy box (qty, Add to Cart, quick buy), tabs: overview / specs / applications / delivery |
| `/cart` | `CartView` | qty change, remove, summary (subtotal, discount, shipping, 10% VAT), free-shipping progress |
| `/checkout` | `CheckoutView` | receiver, delivery, payment (online / pro-forma / transfer); saves the order locally |
| `/login`, `/register` | `AuthViews` | validation, `?next=` return path, personal or company account |
| `/account?tab=orders\|profile` | `AccountView` | overview, orders with status, editable profile, sign out |

The header shows a cart badge and an account icon on every template; any Add to Cart shows a short
"added to cart" panel (`src/site/CartFlash.tsx`).

**Backend hand-off.** Cart and account state live in `src/store/cart.tsx` and `src/store/account.tsx` and persist
through `src/store/persist.ts` (localStorage). Replace `signIn` / `register` / `placeOrder` and the persist helpers
with API calls; the views don't need to change. Prices are always read from the catalogue, never from storage.

### Add or edit a product
Edit `src/content/products.ts`: the descriptive part goes in `baseProducts`/`extraProducts`, and the commerce part
(SKU, subcategory, price in Toman, `oldPrice`, stock, lead time, specs, `images`) in `commerce`. Set `images` to real
photo URLs to replace the drawings. `npm test` checks unique slugs/SKUs, valid subcategories, prices and cart math.

### Add a palette
Append an entry to `palettes` in `src/design/palettes.ts`. `npm test` checks WCAG contrast for every palette.

## Content status — what must be replaced before launch

The reference site (abnoos-p.com) could not be reached while this was built, so **no company data is verified**.

- The store catalogue is **sample data** (`SAMPLE_CATALOGUE = true` in `src/content/products.ts`): 23 realistic
  products with sample prices, stock and specs. A visible note says so on store pages; set the flag to `false`
  once real prices and specs are in.
- Anything in `[ … ]` is a placeholder: phone, email, address, hours, projects, certificates, statistics.
- The logo is a neutral placeholder mark (`Logo` in `src/components/ui.tsx`).
- Product images are clean equipment drawings (`src/components/ProductArt.tsx`) until real photos are supplied.
- Copy for services/approach (e.g. "طراحی بر پایه آنالیز آب", delivery steps in template 03) is proposed wording; confirm with the company.

## Not implemented (frontend only)

- The inquiry form validates and shows a success state but **sends nothing**. Wire `submitInquiry`
  in `src/components/overlays.tsx` to an API route or CRM.
- Cart, sign-in, accounts and orders are a frontend mock in the browser (localStorage): no passwords are stored,
  no payment is taken, nothing is sent. Search and filters run client-side over local data.
- Template/palette choices persist in the visitor's browser (localStorage) only.

## 3D hero notes

- Built procedurally (frame, 6 pressure vessels with labels and bolted end caps, cartridge housings, multistage pump
  with finned motor, piping/valves, gauges, rotameters, control panel with HMI and nameplate, chequer-plate deck).
  Swap in a GLB later by replacing the geometry section of `roScene.ts`; the hotspot/colour/controls API can stay.
- Loading sequence: the stage box is sized by CSS (no layout shift). An SVG drawing shows first with a progress line.
  three.js is imported only when the stage is on screen and the browser is idle; the scene is compiled and rendered
  twice while invisible, then the poster fades out and the finished model fades in. Part markers appear after the
  camera settles. Nothing pops in piece by piece.
- Part callouts are numbered markers on the model plus a legend under it (not floating text), so Persian labels never
  overlap the model or the copy; tapping either opens a short info card with a link to the product.
- Performance: renders only while visible, pauses in background tabs, caps pixel ratio (1.75 desktop / 1.5 phones),
  ~30 fps and no shadow maps on phones and low-end devices, drag disabled on touch so the page scrolls, no auto motion
  for `prefers-reduced-motion`. The SVG stays as the fallback without WebGL, on Save-Data, or in "نمای ساده".
