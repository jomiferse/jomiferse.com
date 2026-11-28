---
title: "WooCommerce ERP integration: how to sync orders and stock"
description: "Decide what WooCommerce and your ERP each control. Test duplicate orders, stock by variation and refunds before switching on the connector."
date: 2026-11-28
author: "José Miguel Fernández"
readingTime: "7 min"
translationSlug: "integracion-woocommerce-erp"
commercial:
  role: buyer-led
  audience: business
  cluster: api-integrations
cover:
  src: "/images/blog/covers/woocommerce-erp-integration.avif"
  alt: "An online shop linked by two arrows to a warehouse shelf stacked with boxes"
tags: [woocommerce, erp, inventory, orders, api-integrations]
---

To integrate WooCommerce with an ERP, start with two decisions: which orders the warehouse should receive, and which system calculates the stock you can sell. If the connector records an order twice or republishes the stock from before a sale, a customer may get a confirmation for an item you can no longer ship.

This guide assumes you already use WooCommerce to sell and an ERP to keep warehouse records. The example and tests work whether you're evaluating a plugin or specifying a custom integration.

## Decide what each system writes

For a single-warehouse store, I'd start with the rules below. If you sell to order, run multiple warehouses or separate fulfilment from billing, adapt the rules with the people who handle those steps.

| Data or action             | System responsible                                                           | What the connector does                                                                                                    |
| -------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Order ready for fulfilment | WooCommerce, depending on the payment method                                 | Send an order once it meets the agreed condition. Keep the store ID and order ID.                                          |
| Stock available to sell    | ERP                                                                          | Publish available stock for each variation to WooCommerce, allowing for commitments such as reservations already recorded. |
| Dispatch                   | ERP                                                                          | Return whichever status or tracking details the store needs to show.                                                       |
| Refund and physical return | WooCommerce for refunds initiated in the store. ERP for the physical return. | Identify the refund and update the ERP order. Return units to stock when the warehouse accepts them for resale.            |

Choose the export condition based on how you take payment. For a card order, it could be confirmation of payment. For cash on delivery, it might be approval for fulfilment. Test the payment methods your store actually offers and check the [WooCommerce order statuses](https://woocommerce.com/document/managing-orders/order-statuses/) before setting the trigger.

## Sync stock by variation and test the last item

Map each stocked variation to its ERP reference. For example, use `TEE-BLU-M` for a medium blue T-shirt and `TEE-BLU-L` for a large. If a variation has no reference, the connector should flag the order for review and show the reason. Falling back to the parent product can deduct the wrong size. The [WooCommerce API](https://woocommerce.github.io/woocommerce-rest-api-docs/) distinguishes products from variations and exposes SKU and stock fields.

**Fictional example.** The ERP records 10 physical units of `TEE-BLU-M`. Six are committed to other orders and two are held as a buffer. The store should show two for sale. A web order for one unit arrives and the ERP reserves it, bringing the available quantity to `10 − 7 − 2 = 1`. If WooCommerce already reduced its displayed stock from two to one during checkout, the ERP publication should leave it at one. Sending a command to subtract another unit would count the same sale twice.

Test what happens **between** the sale and its arrival in the ERP. If WooCommerce shows one while the sale is still pending export, an old quantity of two can put that unit back on sale. The connector needs a rule for that interval. For example, it can subtract web reservations the ERP hasn't yet counted from the available quantity it publishes. Mark a reservation as counted only once you can confirm the ERP figure already includes it.

If WooCommerce and a physical till share the last item, test two purchases placed almost simultaneously. A buffer can reduce incidents. If overselling is unacceptable, check whether both channels can confirm a coordinated reservation in the system that controls inventory before committing to the sale.

## Run test orders that can expose a bad integration

[WooCommerce webhooks](https://woocommerce.com/document/webhooks/) send change notifications and provide delivery logs. To accept the integration, find each test order in the ERP too. Delivery of a notification and an order ready for fulfilment are separate checks.

| Test in an isolated environment                                                      | Result you should be able to verify                                                                                         |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| The ERP saves the order, but the connector never receives a response and retries.    | The ERP keeps one order per store and WooCommerce order ID and reserves stock once.                                         |
| An order contains two sizes and one variation has no reference.                      | The order is flagged for review. You can correct the reference and resend it without duplicating anything already recorded. |
| The ERP returns an old quantity while the web order is still pending export.         | The store keeps the unit it has just sold out of the available stock.                                                       |
| One of two units is refunded and the warehouse has yet to inspect the returned item. | The refund amount is recorded and sellable stock stays the same until the warehouse accepts the unit.                       |
| The ERP is unavailable during a purchase and then comes back.                        | The pending order is visible, can be recovered and appears once in the ERP.                                                 |

Run the first test with the response lost **after the order is saved**. It shows whether the ERP supports a unique external reference or the connector has another reliable way to find the existing order. If a create request has an uncertain outcome and the ERP cannot confirm it, flag it for review before resending. The [guide to idempotent APIs](/en/blog/idempotent-apis-that-survive-retries/) explains why the distinction matters.

For the partial refund test, check how the connector detects the refund even if the order status doesn't change to Refunded. WooCommerce also offers a restock option on the refund form. If the ERP restores stock after inspection, leave that option unticked and check that any returns extension follows the same rule. [WooCommerce refund documentation](https://woocommerce.com/document/woocommerce-refunds/).

## Pilot on a few products and reconcile both systems

During the pilot, match orders that meet the export condition to the orders in the ERP by ID. Add up order totals by currency and check refunds separately. Ask for a list of orders pending beyond the agreed interval, with their age and the reason for the delay. That gives you a starting point for trouble without reading every connector notification.

For inventory, start with a small group that includes variations, a low-stock product and a return. Compare sellable quantities after each test. Agree who can pause order exports or stock updates and how they'll recover anything pending when the connector resumes.

A plugin may be enough if it passes these tests with your ERP, payment methods and variations. If failures appear when you combine warehouses or reconcile orders, use those cases to scope a [custom API integration](/en/services/api-integrations/). If the problem starts in the cart or storefront, address it as part of the [WooCommerce work](/en/services/woocommerce/) before expanding the connector's scope.
