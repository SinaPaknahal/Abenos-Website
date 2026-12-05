# Abnoos — corporate website (design foundation)

Persian (RTL) corporate site for **آبنوس**, an industrial water-treatment and RO company.
The home page uses the selected industrial design with an interactive 3D RO model.
The shared store includes a product catalogue, product details, cart and checkout.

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
colour, motion and spacing use shared CSS custom properties.

## Structure

```
app/                      Next.js routes: /, /products, /products/[slug]
src/content/              site copy (site.ts) and product data (products.ts)  ← edit content here
src/templates/immersive/ selected home-page composition
src/components/           shared UI: header, footer, the one product card, overlays (inquiry/search), 3D hero
src/site/                 shared page views: shop, product detail, cart, checkout, login/register, account
src/store/                cart and account state (React context + localStorage), pricing rules (pricing.ts)
src/three/roScene.ts      procedural 3D RO skid (three.js, no external assets)
src/lib/                  navigation, Persian formatting
src/styles/               tokens.css → base.css → pages.css → templates/immersive.css → store.css
preview/                  hash-routed entry used for the single-file preview build
```

### Store styles

The catalogue, product pages and shared product cards use `src/styles/store.css`.
The home page reuses the same product cards for featured equipment.

### Store pages and how they connect
| Route | View | Notes |
|---|---|---|
| `/products?cat=&sub=` | `CatalogView` | categories + subcategories, search, price/stock/sale filters, sorting; filter sheet on phones |
| `/products/<slug>` | `ProductView` | gallery, buy box (qty, Add to Cart, quick buy), tabs: overview / specs / applications / delivery |
| `/cart` | `CartView` | qty change, remove, summary (subtotal, discount, shipping, 10% VAT), free-shipping progress |
| `/checkout` | `CheckoutView` | receiver, delivery, payment (online / pro-forma / transfer); saves the order locally |
| `/login`, `/register` | `AuthViews` | validation, `?next=` return path, personal or company account |
| `/account?tab=orders\|profile` | `AccountView` | overview, orders with status, editable profile, sign out |

The header shows a cart badge and an account icon throughout the site; any Add to Cart shows a short
"added to cart" panel (`src/site/CartFlash.tsx`).

**Backend hand-off.** Cart and account state live in `src/store/cart.tsx` and `src/store/account.tsx` and persist
through `src/store/persist.ts` (localStorage). Replace `signIn` / `register` / `placeOrder` and the persist helpers
with API calls; the views don't need to change. Prices are always read from the catalogue, never from storage.

### Add or edit a product
Edit `src/content/products.ts`: the descriptive part goes in `baseProducts`/`extraProducts`, and the commerce part
(SKU, subcategory, price in Toman, `oldPrice`, stock, lead time, specs, `images`) in `commerce`. Set `images` to real
photo URLs to replace the drawings. `npm test` checks unique slugs/SKUs, valid subcategories, prices and cart math.

## Content status — what must be replaced before launch

The home-page company products, selected clients and office contact details are sourced from abnoos-p.com.

- The store catalogue is **sample data** (`SAMPLE_CATALOGUE = true` in `src/content/products.ts`): 23 realistic
  products with sample prices, stock and specs. A visible note says so on store pages; set the flag to `false`
  once real prices and specs are in.
- Anything still in `[ … ]` is a placeholder, including certificates and statistics.
- The logo is a neutral placeholder mark (`Logo` in `src/components/ui.tsx`).
- Product images are clean equipment drawings (`src/components/ProductArt.tsx`) until real photos are supplied.
- Copy for services/approach (e.g. "طراحی بر پایه آنالیز آب", the proposed delivery steps) is proposed wording; confirm with the company.

## Not implemented (frontend only)

- The inquiry form validates and shows a success state but **sends nothing**. Wire `submitInquiry`
  in `src/components/overlays.tsx` to an API route or CRM.
- Cart, sign-in, accounts and orders are a frontend mock in the browser (localStorage): no passwords are stored,
  no payment is taken, nothing is sent. Search and filters run client-side over local data.

## 3D hero notes

- Built procedurally (frame, 6 pressure vessels with labels and bolted end caps, cartridge housings, multistage pump
  with finned motor, piping/valves, gauges, rotameters, control panel with HMI and nameplate, chequer-plate deck).
  Swap in a GLB later by replacing the geometry section of `roScene.ts`; the hotspot/colour/controls API can stay.
- The initial view uses a compact WebP render of the same 3D geometry. After the page loads, the interactive engine starts during browser idle time while the stage is visible. On slow connections, low-resource devices, or with reduced motion enabled, the interactive view can be started manually.
- Part callouts are numbered markers on the model plus a legend under it (not floating text), so Persian labels never
  overlap the model or the copy; tapping either opens a short info card with a link to the product.
- Performance: renders on interaction, resize or part highlighting. The scene stays idle when stationary, offscreen or in a background tab. It uses capped pixel ratios, a single static shadow map on desktop, and no shadow maps on low-end devices.

## داشبورد فروشگاه

- مسیر عمومی فروشگاه و کامپوننت های آن در `src/site` و مسیر مدیریت در `app/admin` با ماژول های `src/dashboard` قرار دارد.
- فایل `.env.example` را به `.env.local` کپی کنید. برای مدیر یک رمز تصادفی دست کم ۱۶ کاراکتری و یک کلید نشست مستقل دست کم ۳۲ کاراکتری تعیین کنید. کلید و رمز فقط در محیط سرور قرار می گیرند.
- در PostgreSQL فایل `src/dashboard/schema.sql` را روی پایگاه داده اجرا کنید و رشته اتصال را به `DATABASE_URL` بدهید. بدون آن سایت از کاتالوگ اولیه استفاده می کند و ذخیره در داشبورد غیرفعال است.
- برای استقرار از `npm run build` و `npm start` در محیط Node.js استفاده کنید. در هاست اشتراکی مسیر اجرای اختصاصی پنل را جداگانه تست کنید. پیش نمایش مستقل همچنان با `npm run build:preview` ساخته می شود.
- مدیر از `/admin/` نام، توضیحات، قیمت، وضعیت موجودی و متادیتای سئوی محصولات فعلی را ویرایش می کند. تغییرات در PostgreSQL و با شناسه نشانی محصول ذخیره می شوند.

### ورود کارکنان

کارکنان نام کاربری خود را در همان صفحهٔ `/login/` وارد می‌کنند. برای محیط محلی، پس از راه‌اندازی PostgreSQL، دستور `node --env-file=.env.local scripts/seed-staff.mjs` جدول‌های لازم و سه حساب توسعه را ایجاد می‌کند. رمزها در فایل محلیِ نادیده‌گرفته‌شده توسط Git ذخیره می‌شوند. اجرای دوبارهٔ seed رمز حساب‌های موجود را تغییر نمی‌دهد.

قبل از استقرار، `schema.sql` را روی پایگاه‌دادهٔ مقصد اجرا و حساب‌های تولید را با رمزهای مجزا و هش‌شده ایجاد کنید. کاربران توسعه و فایل اعتبارنامه را منتقل نکنید. برای ورود کارکنان فقط `DATABASE_URL` لازم است. نشست‌ها در PostgreSQL نگهداری می‌شوند و HTTPS در محیط تولید لازم است.
