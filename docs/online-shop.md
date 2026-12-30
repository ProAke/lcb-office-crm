# Online shop: request-to-order MVP

## Implemented in source

- `/shop` adds catalog products with valid public prices to a browser-local cart; cart is stored in that device/browser only.
- `/cart` reloads current active products/prices from `tb_products`, gathers name, phone, pickup/delivery address when relevant, and an explicit purpose-limited data-use consent.
- `POST /api/shop/orders` validates all fields and the consent server-side, locks active product rows, checks the quoted prices have not changed, then stores immutable price/name snapshots in `crm_web_orders` and `crm_web_order_items` in one transaction. A UUID idempotency key prevents duplicate orders on retries.
- Admin-only `/shop-orders` reviews requests and can mark a request received, cancel it, or mark it fulfilled. Only the staff admin can read customer contact/address details. It now shows the server feature-flag state separately from whether the database order table is readable, and distinguishes a missing table from other DB failures without exposing credentials.
- The checkout is gated by `SHOP_ORDERS_ENABLED=true`; default is disabled. Database migration is manual, not run at boot/deploy.

## Not included / not claimed

- This is a request-to-order flow, **not online payment**. No payment credentials, payment provider, or charge is collected.
- Inventory columns were not confirmed in the public `tb_products` schema, so the system does not promise stock, reserve/decrement stock, or record a sale. Staff must verify inventory and price before accepting a request.
- Shipping rate, payment method, taxes, returns, discounts, and invoices are not configured. Cart subtotal excludes shipping; staff contacts the customer before final confirmation/payment.
- Loyalty points are not automatically issued from orders. After a sale is actually completed and policy is approved, authorized staff may record points using the order code in `/loyalty`.
- There is no customer order-status portal, email/SMS notification, abuse rate-limit service, or order retention scheduler yet.

## Manual staging rollout

1. Review actual product schema, price precision, inactive-product conventions, and order retention/privacy needs.
2. Back up the target database and apply `web/migrations/004_web_orders.sql` only to a staging copy; test foreign keys, transaction permissions, and snapshot totals.
3. Configure `SHOP_ORDERS_ENABLED=true` only in staging. Test product deactivation and price changes between quote/submit, duplicate submissions, concurrent requests, invalid consent, pickup/delivery validation, order cancellation and completion.
4. Review the customer privacy notice and consent language with the owner/legal reviewer, including retention, access, and deletion. The public privacy page is currently a draft.
5. Before production, approve the payment/collection/shipping process, store stock integration, refunds/cancellation policy, rate limiting, alerts and backups. No live deployment or schema change has been made by this code change.
