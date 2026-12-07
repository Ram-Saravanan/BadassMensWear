# Badass Menswear Production Implementation Map

## Goal

Turn the existing React storefront into a real India-first clothing and perfume shop while preserving its visual direction. This repository is currently a frontend prototype: products are mock data, login is simulated, admin data is browser-local, and checkout confirms an order without creating or charging for one.

## Recommended system map

```text
Customer browser
  ├── Storefront: home, search, collections, product details, cart
  ├── Shopify commerce: catalog, variants, inventory, cart, hosted checkout
  └── Customer account: profile and order history

Shop owner / staff
  └── Shopify Admin: product, stock, customer, order management

Payment provider (India) ── verified by Shopify checkout
Shipping provider ── chosen after service and perfume acceptance are confirmed
```

Shopify is the recommended commerce system because it provides a merchant dashboard and hosted checkout. The current React design can remain the storefront and connect to Shopify. This keeps payment-card handling out of this app. A merchant store, payment account, and delivery setup are required before live checkout can be enabled.

## Site map

| Area | Routes / screens | Main behavior |
|---|---|---|
| Storefront | `/`, `/products`, `/collections/:slug` | Browse, search, filter and sort active catalog |
| Product | `/products/:slug` | Images, description, price, options, stock state, add to cart |
| Cart and checkout | `/cart`, `/checkout` | Change quantities, show accurate totals, proceed to provider checkout |
| Customer | `/auth/*`, `/dashboard/*`, `/wishlist` | Sign in through commerce account flow, view profile/orders, manage wishlist |
| Admin | `/admin/*` | Merchant-only management; preferably use Shopify Admin instead of a custom panel |
| Policies | shipping, returns, privacy, terms, contact | Publish approved business information and policies |

## Customer journey

1. Visit the storefront and find clothing or perfume.
2. Open a product, choose a valid variant, and see current price and availability.
3. Add the variant to cart; cart quantity and totals update.
4. Continue to Shopify hosted checkout for address, shipping, payment, and confirmation.
5. Shopify records the order and makes it visible to the merchant; customer receives the configured confirmation.

## Merchant journey

1. Add products, variants, images, prices, and stock in Shopify Admin.
2. Review incoming orders and payment status.
3. Pack and ship the order using the selected courier.
4. Update fulfillment/tracking and handle cancellation or return under the owner's approved policy.

## Phases and verification gates

### 1. Safe foundation

- Keep the existing visual design and documented production container.
- Remove demo-only access paths from any live build; do not present mock admin or checkout as real.
- Add automated test setup and CI checks for lint, production build, and key customer journeys.
- Gate: build/lint pass; demo checkout cannot claim a real order; admin is not publicly usable as a real management system.

### 2. Commerce connection

- Create and connect the merchant's Shopify store and storefront access.
- Replace mock catalog reads with Shopify catalog/variant/inventory data.
- Gate: catalog pages show merchant data; invalid/unavailable variants cannot be purchased; direct route refresh works.

### 3. Cart and checkout

- Replace local price authority with Shopify cart totals and Shopify hosted checkout.
- Keep card data out of the React app; verify checkout return and order state.
- Gate: sandbox order succeeds; failed/cancelled checkout does not create a paid order; repeated events do not duplicate order handling.

### 4. Customer accounts and support

- Connect secure customer account, order-history, and support journeys where needed.
- Gate: one customer cannot read another customer's data; sign-out and account recovery work.

### 5. India delivery and policy readiness

- Configure delivery regions, charges, COD if selected, GST/invoice needs, and approved return/shipping policy.
- Confirm the actual perfume products and packaging are accepted by the selected courier before enabling those destinations.
- Gate: supported delivery combinations are clear at checkout; unsupported perfume shipments are not offered.

### 6. Staging and launch

- Run mobile/desktop review, accessibility checks, security review, sandbox checkout, backups/monitoring review, and owner acceptance.
- Deploy staging first, then production after merchant credentials and domain are ready.
- Gate: signed launch checklist and a verified end-to-end order in the production configuration.

## Test plan

- **Unit:** variant selection, quantity rules, price display, empty cart, currency formatting.
- **Integration:** Shopify catalog/cart errors, unavailable stock, checkout URL creation, customer account data boundaries.
- **End to end:** browse → choose variant → add to cart → checkout handoff; mobile navigation; direct URL reloads.
- **Security:** admin routes and APIs, authorization boundaries, secret scanning, no card data storage, dependency review.
- **Launch smoke:** production domain, HTTPS, product pages, cart, hosted checkout, order visibility, confirmation message.

## Inputs required before live commerce work

- Merchant-owned Shopify store and collaborator access.
- Product catalog and photos (or confirmation that the initial catalog is being prepared).
- Payment-provider activation and payment methods.
- Delivery regions, courier, and perfume shipment acceptance.
- Approved returns/shipping/privacy wording and GST/invoice requirements.
- Domain access and launch owner approval.

Never put passwords, OTPs, private API tokens, payment credentials, or customer records in source control or chat. Use collaborator invitations and deployment secret storage.
