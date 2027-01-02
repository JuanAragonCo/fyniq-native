# Backend changes for repeat and skipped fixed payments

The mobile app supports **Pay again**, **Skip this month**, and **Pay now** after a skip. The backend needs to accept multiple transactions per fixed payment and return the records used to calculate monthly status. This document describes the target contract. The backend implementation has not been verified.

## Monthly status

Use the transactions linked to each fixed payment as the single source of truth. Evaluate the following rules in order for the current calendar month, using `paymentDate`.

| Condition | Card status |
| --- | --- |
| At least one positive payment | Paid |
| At least one zero payment and no positive payments | Skipped |
| No payments | Pending |

Do not persist an `isSkipped` flag. The updated app ignores `isPayed`. If older clients still consume it, keep returning it during rollout and derive it from the transaction records.

History labels apply to individual transactions. A zero entry remains **Skipped** even after a later positive payment changes the card to **Paid**.

## Write endpoints

### POST /payments

Accept this request to skip a fixed payment. IDs and dates are illustrative.

```json
{
  "householdId": "hh-1",
  "categoryId": "housing",
  "fixedPaymentId": "rent",
  "name": "Rent",
  "amount": 0,
  "paymentDate": "2026-12-10T15:00:00.000Z"
}
```

- Allow zero only when the request links to a valid fixed payment. Keep ordinary payments strictly positive and reject negative amounts.
- Validate household access and ensure the fixed payment and category belong to that household.
- For **Pay again** or **Pay now**, accept the same payload with a positive amount. The amount can differ from the scheduled amount.
- Insert a separate transaction with a unique ID for each intentional payment, including payments on the same day. Preserve existing rows and the scheduled amount.
- Check request validators, service guards, database constraints and unique indexes for restrictions on zero amounts or multiple payments per period. Preserve retry protections that distinguish duplicate requests from intentional repeat payments.
- The mobile client only requires a successful HTTP response. It refetches the affected lists and summary.

### DELETE /payments/{householdId}/{id}

Delete only the identified transaction within the authorized household. Exclude it from subsequent list and summary responses. Deleting the last positive payment reveals any remaining skip for the month. Deleting the sole skip makes the card pending again.

## Read endpoints

### GET /fixed-payment/{householdId}

Return the existing array of fixed payments. Include a complete `payments` array for each item covering at least the current month, independent of history pagination. Include existing transactions from before deployment. Return an empty array when there are no matching entries.

```json
[
  {
    "id": "rent",
    "name": "Rent",
    "amount": 900,
    "category": { "id": "housing", "name": "Housing", "color": "#64748B" },
    "cron": "0 0 1 * *",
    "reference": null,
    "url": null,
    "lastPaymentDate": "2026-12-12T15:00:00.000Z",
    "payments": [
      { "id": "p1", "amount": 0, "paymentDate": "2026-12-10T15:00:00.000Z" },
      { "id": "p2", "amount": 900, "paymentDate": "2026-12-12T15:00:00.000Z" }
    ]
  }
]
```

Use stable transaction IDs matching history and deletion, numeric amounts, and ISO 8601 timestamps with an explicit offset. The example yields a **Paid** card and two history rows. Mobile also checks linked transactions in the household summary’s `todayPayments`. A missing array still leaves earlier days uncovered.

**Month boundaries need coordination.** The app compares dates in the device's local timezone. The fixed payment request currently sends no timezone. If the server cannot determine the same local month, return a wider date range that covers the boundary and let the app filter it. For example, a payment at `2027-01-01T02:00:00Z` belongs to December in Bogotá. A UTC-only January query could omit it while the device is still in December.

### History and household summary

| Endpoint | Required behavior |
| --- | --- |
| `GET /payments/recent/{householdId}` | Include skips and repeat payments as individual rows in the recent array. |
| `GET /payments/{householdId}` | Preserve the paginated response with `data`, `nextCursor` and `hasMore`. Include zero rows when filtering by `fixedPaymentId`. |
| `GET /households/summary/{householdId}?tzOffset=…` | Count each positive payment once in `amountSpent`. Skips contribute zero. Neither type changes `nonFixedSpent`. Include skips in `todayPayments`. Return the latest positive transaction in `lastPayment`, or null if none exists. |

For linked transactions, return the existing nested `fixedPayment` summary, including its category. The app identifies a skipped history row by `amount === 0` and a non-null `fixedPayment` object. Returning only `fixedPaymentId` would display a numeric zero. The nested summary does not need its own payments array.

## Acceptance checklist

Start with a fixed payment with no transactions this month. Refetch after each operation to verify persisted results.

- [ ] Record a skip. The card shows **Skipped**, history shows **Skipped**, and spending is unchanged.
- [ ] Pay 900, then 50 on the same day. The card shows **Paid**, history retains all three rows, and spending increases by 950.
- [ ] Delete the 900 payment. The card remains **Paid** and the spending increase falls to 50.
- [ ] Delete the 50 payment. The card returns to **Skipped** and spending returns to baseline.
- [ ] Delete the skip. The card returns to **Pending**.
- [ ] Verify an existing payment outside the first history page still determines card status.
- [ ] Verify a new local month starts pending even when the previous month contains payments or skips.
- [ ] Reject an ordinary zero payment, a negative amount and a link to another household's fixed payment.

## Mobile references

- [Fixed payment response transformer](../modules/fixed-payment/tns/index.ts)
- [Monthly status and history label logic](../modules/fixed-payment/utils/status.ts)
- [Payment repository](../modules/payments/repositories/payment.repository.ts) and [payment response transformer](../modules/payments/tns/index.ts)
- [Household summary repository](../modules/households/repositories/index.ts)
