# Collect Invoices: frontend tickets

A company creates a request link, freelancers submit invoices through it, and the company manages, pays for and exports them. The backend is built (`invoice-backend`, branch `feat/B2B-invoicing`). These tickets cover the frontend, one phase at a time.

Backend references: `docs/engineering/b2b-invoice-prd.md`, `b2b-invoice-plan.md`, `b2b-invoice-manual-tests.md`.

## How to work through this

- Build one phase, run `pnpm build` and `pnpm lint`, check it by hand, then start the next.
- Test numbers such as "MT 2.4" refer to the backend's manual test file.
- Tailwind does not scan `ui/`. A class used only there is not generated, so put new components under `app/` or `components/`.
- Follow `CLAUDE.md`: endpoints in `API_ROUTES`, keys in `QUERY_KEYS`, no hardcoded values, no auto commit.

| Phase | Ticket | Needs |
| --- | --- | --- |
| 0 | Foundations | - |
| 1 | Company setup and request link | 0 |
| 2 | Public submit and confirm | 0 (1 to get a link) |
| 3 | Received invoices | 1, 2 |
| 4 | Freelancer's My Invoices | 0, 2 |
| 5 | Company plan billing | 1 |
| 6 | Monthly export | 3 |

## Decisions

Confirmed:

- Company pages live at `/collect/*` with the dashboard sidebar and top bar, because backend emails link there.
- Everyone sees the Company plan (shown as **Business**), including signed-out visitors on `/pricing`, while Collect is on. `GET /collect/status` says whether it is. There is no per-user flag. See `company-checkout-plan.md`.
- The founding offer is dropped. The API returns `foundingOffer: null`; the frontend code for it stays but shows nothing.
- The in-app Cancel Subscription button stays hidden.

Proposed, change if you disagree:

- Branch `feat/b2b-invoice-ui` in `invoice-web`, one PR.
- Company details and link controls are at `/collect/company`.
- An invoice's detail opens in a drawer on the list page.
- A user with no company sees the Company price from one constant (`COMPANY_PRICE`, next to `STARTER_PRICE`), because the API returns prices only once a company exists.

## API basics (all phases)

- Success: `{ status: true, statusCode, result }`.
- Collect errors: the HTTP status, with `result: { code, message, fields }`.
- Errors raised before the handler (login, Collect switched off, origin check, per-IP throttle) have **no** `result.code`. Handle them by HTTP status.
- `fields` keys are dot paths, such as `freelancer.email` or `lineItems.0.quantity`. Map them onto the form fields.
- Money is an integer in the currency's smallest unit (`...Minor`). JPY has 0 decimals and KWD has 3.
- Dates such as `dueDate` are `YYYY-MM-DD` strings. Do not shift them by the browser's time zone.

## Backend environment needed

`COLLECT_INVOICES_ENABLED=true`, `PAYMENT_DETAILS_ENC_KEY` (32 random bytes, base64), `pnpm migrate:collect` run once on the database, `COLLECT_FRONTEND_URL` (the frontend origin), and the frontend origin in `CSRF_ALLOWED_ORIGINS` or `ALLOWED_ORIGINS`. Phase 5 also needs the Dodo Company product.

---

## Phase 0: Foundations

**Goal:** shared pieces in place. With Collect switched off, nothing changes for users.

**Tasks**

- [x] `API_ROUTES`: `COMPANY: '/company'`, `RECEIVED_INVOICES: '/received-invoices'`, `EXPORTS: '/exports'`, `PUBLIC_REQUEST: '/request'`, `SUBMISSIONS: '/submissions'`, `SENT_COLLECT: '/collect/sent-invoices'`.
- [x] `QUERY_KEYS` for company, received list, summary and detail, and public request.
- [x] `APP_PATHS` for `/collect/company`, `/collect/received`, `/collect/verify-email`, `/request`, `/confirm`.
- [x] Add a `useCollectStatus()` hook for `GET /collect/status`, and `useCanCollect()` for "signed in and switched on".
- [x] Add `PLAN_CODES.COMPANY`, with Starter's `PLAN_FEATURES`.
- [x] **Fix `isPremium`** in `useAuthContext.tsx`. It is true only for `STARTER`, so Company users would see ads and locked actions. Include `COMPANY`.
- [x] A Collect error helper that reads `result.code`. Do not use `sanitizeError`: it turns every 409 into "Invoice number already exist" and every 403 into the limit message.
- [x] A money helper: format, parse and total in minor units, using `Intl` for decimal places. `formatCurrency` takes major units.
- [x] Sidebar: while Collect is on, group existing items under **Send** and add **Collect** (Received Invoices, Company Details). While it is off, the sidebar is unchanged.
- [x] A `/collect` layout that reuses the dashboard shell, redirects signed-out users to `/auth`, and shows "not found" while Collect is off.

**Done when:** a Company user counts as premium, every signed-in user sees the Collect menu while Collect is on, and nobody does while it is off.

---

## Phase 1: Company setup and request link

**Goal:** an owner creates a company, verifies the invoice email and shares the link.

**Endpoints**

| Call | Body | Returns |
| --- | --- | --- |
| `GET /company` | | company (below) |
| `POST /company` | form | company. 409 `company_exists` |
| `PATCH /company` | any subset, at least one field | company |
| `POST /company/invoice-email/verify` | `{ token }` | company. 410 `confirmation_expired` |
| `POST /company/invoice-email/resend` | | 202 `{ sent }`. 429 after 5 a day |
| `PATCH /company/request-link` | `{ status: 'active' \| 'paused' }` | company |
| `POST /company/request-link/replace` | | company |

**Company:** `id, name, billingAddress, invoiceEmail, invoiceEmailVerified, pendingInvoiceEmail, taxId, timeZone, defaultCurrency, paymentTermsDays, poNumberRequired, instructions, requestLink { slug, url, status }, accepting, notAcceptingReason, trial { used, size, remaining }, plan` (see Phase 5).

**Form rules**

| Field | Rule |
| --- | --- |
| `name` | required, max 120 |
| `billingAddress` | required, max 500 |
| `invoiceEmail` | required, valid email |
| `taxId` | optional, max 50 |
| `timeZone` | IANA name, default the browser's |
| `defaultCurrency` | ISO 4217; offer only codes in `Intl.supportedValuesOf('currency')` |
| `paymentTermsDays` | whole number 0 to 180, default 30 |
| `poNumberRequired` | default off |
| `instructions` | optional, max 500, plain text |

**Tasks**

- [x] `/collect/company`: `GET /company` with `result.code = not_found` shows the create form. A 404 without a code means Collect is switched off: show "not available".
- [x] Edit form for an existing company.
- [x] Link card: URL, **Copy**, Pause or Resume, and Replace with a confirm dialog ("the old link stops working, and unconfirmed invoices sent through it can't be confirmed").
- [x] On Copy, capture PostHog `request_link_copied` with the company ID only. The backend does not send this one.
- [x] Email state: unverified (the link accepts nothing yet) with Resend; or `pendingInvoiceEmail` set (the old address is still used until the new one is verified) with Resend.
- [x] Banner from `notAcceptingReason`: `email_unverified`, `link_inactive`, `trial_used_up`.
- [x] `/collect/verify-email?token=`: verify on load for a signed-in owner; show success, expired, or "sign in as the company owner".
- [x] Return to this page after login. Check the login state **before** calling the API, save the path, and have `getPostLoginPath` use it, for both magic link and Google. A 401 runs `localStorage.clear()` and would lose a saved path.

**Backend fix needed with this phase:** `PATCH /company` used to reset `timeZone`, `paymentTermsDays` and `poNumberRequired` when they were not sent. Fixed in the backend working tree, not committed yet.

**Done when:** MT 1.1 to 1.5 pass in the UI.

---

## Phase 2: Public submit and confirm

**Goal:** a freelancer with no account sends an invoice through the link.

**Routes:** `/request/[slug]` and `/confirm?token=`. They sit outside `(public-routes)`, with a minimal layout: logo only, no header upsell, promo banner or ads.

**Endpoints**

| Call | Returns |
| --- | --- |
| `GET /request/:slug` | `{ accepting: true, company { name, billingAddress, taxId, currency, paymentTermsDays, instructions, poNumberRequired }, today }`, or `{ accepting: false, message }`. 404 for unknown or replaced links |
| `POST /request/:slug/submissions` | 202 `{ submissionId, status: 'confirmation_required' }`, or 201 `{ submissionId, status: 'delivered', invoiceNumber, pdfToken }` |
| `POST /submissions/:id/resend` | 202. 410 expired, 429 after 3 resends or the daily limit |
| `POST /submissions/preview` `{ token }` | `{ status: 'delivered', invoiceNumber }`, or the summary below |
| `POST /submissions/confirm` `{ token }` | `{ status: 'delivered', invoiceNumber, pdfToken }` |
| `GET /submissions/pdf?t=<pdfToken>` | PDF. The token lasts 1 hour |

**Preview summary:** `companyName, freelancer { name, email, address, taxId }, invoiceNumber, issueDate, dueDate, poNumber, currency, lineItems [{ description, quantity, unitPriceMinor, rowTotalMinor }], discountPercent, taxPercent, subTotalMinor, discountMinor, taxMinor, grandTotalMinor, notes, paymentDetailsMasked, expiresAt`.

**Submit body**

```ts
{
  freelancer: { name, email, address?, taxId? },     // max 120, -, 500, 50
  paymentDetails,                                    // required, max 1000
  invoiceNumber,                                     // required, max 50
  issueDate?, dueDate?,                              // YYYY-MM-DD, due >= issue
  poNumber?,                                         // max 50, required if the company asks
  currency,
  lineItems: [{ description, quantity, unitPriceMinor }], // 1-50 lines
  discountPercent, taxPercent,                       // 0-100
  notes?                                             // max 1000
}
```

Line description max 300. Quantity above 0, up to 2 decimals, at most 1,000,000. Unit price 0 or more. The total must be above 0.

**Tasks**

- [x] Request page with locked company details and instructions. Default currency from the company, issue date `today`, due date = issue date + `paymentTermsDays`.
- [x] Live total that matches the backend (`src/collect/shared/money.ts`): round each row half-up, take the discount from the subtotal, then tax the discounted amount. Do not send totals.
- [x] Not-accepting state: show `message` only. Never mention trials or payment. A 409 `not_accepting_invoices` on submit or confirm shows the same message.
- [x] One generic 404 for unknown and replaced links.
- [x] After 202: "Check your email" (link lasts 72 hours) with **Resend**.
- [x] After 201 (signed-in freelancer using their own email): go straight to the Sent view.
- [x] `/confirm`: call preview on load and **never confirm on load**. Confirm only when **Confirm and send** is pressed.
- [x] Already delivered: say so. A "Download PDF" button may call confirm to get a `pdfToken`; repeating confirm is safe.
- [x] Errors: 410 `confirmation_expired` (ask them to submit again), 409 `duplicate_invoice`, 422 field errors, 429.
- [x] Sent view: success, PDF download, and an invitation to `/signup`. Do not put the email or token in that URL.

**Privacy (required)**

- [x] No AdSense or gtag on `/request/*` and `/confirm`. `app/layout.tsx` loads both on every page today.
- [x] `noindex, nofollow` and `Referrer-Policy: no-referrer` on these pages; disallow them in `robots.txt`; exclude them from `next-sitemap`.
- [x] Keep slugs and tokens out of PostHog, including `/collect/verify-email`. `PosthogPageview` sends the full URL with its query. Also block capture of form fields, so bank details are never recorded.

**Done when:** MT 2.1 to 2.8, 3.3 and 5.5 pass in the UI, and the network tab shows no ad or analytics request containing a slug or token.

---

## Phase 3: Received invoices

**Route:** `/collect/received` (the "new invoice" email links here).

**Endpoints**

| Call | Returns |
| --- | --- |
| `GET /received-invoices?status&search&page&perPage` | `{ rows, meta { total, currentPage, perPage, lastPage } }`. `status`: `all`, `unpaid` (includes overdue), `overdue`, `paid`. Search max 100, `perPage` max 100 |
| `GET /received-invoices/summary` | `{ counts { all, unpaid, overdue, paid }, totals [{ currency, toPayMinor, dueIn7DaysMinor, overdueMinor, paidThisMonthMinor }] }` |
| `GET /received-invoices/:id` | row plus detail |
| `GET /received-invoices/:id/pdf` | PDF |
| `POST /received-invoices/:id/mark-paid`, `/mark-unpaid` | updated row. Safe to repeat |
| `DELETE /received-invoices/:id` | `{ removed: true }` |

**Row:** `id, freelancerName, freelancerEmail, firstLineItem, invoiceNumber, dueDate, amountMinor, currency, status, receivedAt, paidAt`.

**Detail adds:** `freelancer { name, email, address, taxId }, issueDate, poNumber, lineItems [{ description, quantity, unitPrice, rowTotal }], discountPercent, taxPercent, subTotalMinor, discountMinor, taxMinor, grandTotalMinor, notes, paymentDetails, identityWarning`. Note that line `unitPrice` and `rowTotal` are **major** units, unlike the `...Minor` totals.

**Tasks**

- [x] Request link with Copy (reuse Phase 1, including the event).
- [x] Total cards, **one set per currency**. Never add currencies together.
- [x] Filter tabs with counts, debounced search, pagination at 25. Keep the server's order.
- [x] Table with every row field; stacked cards on mobile, as in My Invoices. Use the server's `status`; do not recalculate overdue.
- [x] Detail drawer with payment details and the `identityWarning` shown prominently.
- [x] Mark paid and Undo; refresh the list and summary afterwards.
- [x] Remove, with a confirm dialog ("hidden from you only; the freelancer keeps their copy; it doesn't free a trial invoice").
- [x] "3 of 5 free invoices used" from `GET /company` → `trial`, hidden when `plan.companyAccess` is true. When used up, explain that everything stays viewable and link to the plan.
- [x] States: loading, no company (link to `/collect/company`), no invoices yet, no search results, removed or unknown invoice (404).

**Done when:** MT 3.1 to 3.3 (banner side) and 4.1 to 4.8 pass in the UI.

---

## Phase 4: Freelancer's My Invoices

**Goal:** invoices sent through a request link show correctly and read-only. This applies to **all** users, also while Collect is off.

`GET /invoices/me` rows now include `source`. For `source = 'request_link'`, the existing edit, delete, status, send, remind and download routes all refuse the invoice.

**Tasks**

- [x] Add `source` to the invoice type, with a constant for `request_link`.
- [x] In `InvoiceCard.tsx`, show a "Sent via request link" badge.
- [x] For these rows, hide Send, Remind, the action menu (and its keyboard shortcuts) and the locked upgrade icon.
- [x] Offer **Download PDF** only, via `GET /collect/sent-invoices/:id/pdf`, on every plan.
- [x] Check other places that list invoices (dashboard, `invoice.columns.tsx`) for the same actions.

Summary cards leave these invoices out, while tab counts include them. That is intended.

**Done when:** MT 5.1, 5.3 and 5.4 pass in the UI.

---

## Phase 5: Company plan billing

**Data:** `GET /company` → `plan`:

```
companyAccess, currentPlan, interval,
company { status, currentPeriodEnd, gracePeriodEndsAt } | null,
pendingDowngrade { planCode, interval, effectiveAt } | null,
canCheckout, canUpgrade, canDowngrade,
prices { company { amountMinor, currency, interval },
         foundingOffer { available, amountMinor, cycles, renewsAtMinor } | null } | null
```

**Endpoints**

| Call | Body | Returns |
| --- | --- | --- |
| `POST /company/plan/checkout` | `{ foundingOffer }` | `{ checkoutUrl }` (camelCase, unlike Starter's `checkout_url`) |
| `POST /company/plan/upgrade` | | 202 `{ status: 'pending' }` |
| `POST /company/plan/downgrade` | `{ interval: 'monthly' \| 'yearly' }` | `{ pendingDowngrade }` |
| `DELETE /company/plan/downgrade` | | `{ pendingDowngrade: null }` |

Errors: 409 `plan_conflict`, 409 `founding_offer_unavailable`, 503 `billing_unavailable`.

**Tasks**

- [x] Company card on the Subscription page, while Collect is on.
- [x] Company card on `/pricing`, also for signed-out visitors. The trial emails link to `/pricing`.
- [x] With no company, the card sends the user to `/collect/company` first.
- [x] `canCheckout`: checkout button. (Founding offer dropped, see Decisions.) If `foundingOffer.available`, offer it and show the renewal price and how many cycles it lasts **before** purchase. Handle the offer running out.
- [x] `canUpgrade` (Starter): confirm dialog saying the current subscription is switched and prorated, with a "credit applied" note for yearly Starter.
- [x] `canDowngrade`: choose monthly (default) or yearly; show the effective date. With `pendingDowngrade`, show it with **Undo**.
- [x] Failed payment: show `gracePeriodEndsAt`. Cancelled: show access until `currentPeriodEnd`.
- [x] `prices: null`: show "price unavailable" and disable purchase.
- [x] **For Company users, hide the Starter checkout button** on Subscription and Pricing, so they can't start a second subscription.
- [x] The plan changes only when the payment webhook arrives. After checkout or upgrade, show "activating" and poll `GET /company` with a time limit, then refresh `/users/me`.
- [x] `/subscription-status`: make the success text fit a Company purchase and link to `/collect/received`.
- [x] Keep Cancel Subscription hidden; point to support for cancellation.
- [x] Update plan display data (`SUBSCRIPTION_PLANS`, FAQ) without showing Company text while Collect is off.

**Still to do:** run MT 6.1 to 6.10 in Dodo test mode. The pages were checked against the real billing service with a fake payment provider.

**Failed payments:** the backend now refuses Company checkout, Starter checkout and upgrade for as long as a Company subscription is unpaid, also after the 7-day grace period (not committed yet).

**Done when:** MT 6.1 to 6.10 pass with Dodo test mode.

---

## Phase 6: Monthly export

`GET /exports?month=YYYY-MM` streams a ZIP.

**Tasks**

- [x] **Export** button and month picker on `/collect/received`.
- [x] Request with `responseType: 'blob'`; name the file `invoices-YYYY-MM.zip`.
- [x] Errors arrive as a blob: read it as JSON. Handle `export_empty`, `export_too_large` (show the server message) and 429 (10 an hour).
- [x] Show progress and block double clicks. A download that fails part way must show an error.
- [x] Available during the trial and after a subscription ends.

**Done when:** MT 7.1 to 7.6 pass in the UI.

---

## Before release

- [ ] Run the whole backend manual test file on staging.
- [ ] MT 9.1 and 9.4: with the kill switch off, Collect pages show "not available" and the rest of the app is unchanged.

## Backend limits to know about

- Only the signed-in owner can verify the invoice email. If it is an accounts inbox, that person has to forward the link to the owner.
- There is no endpoint for Company prices without a company.
- Separate from this feature: the ownership check on `PATCH /subscriptions/cancel/:subId` is fixed in the backend working tree, but not committed yet.
