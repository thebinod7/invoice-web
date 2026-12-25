# Business plan checkout: frontend plan

**Goal:** any user can go from seeing the Business plan to having it active, without getting lost, paying twice or being shown the wrong status.

**Status:** frontend tasks 1 to 7 are built. The testing checklist (real Dodo test mode) is still to do. Written 25 December 2026 against `invoice-web` (`feat/b2b-invoice-ui`) and `invoice-backend` (`feat/B2B-invoicing`).

Customers see **Business**. The code, API and database say `COMPANY`. They are the same plan: $9.99 a month, tax included, billed monthly.

## Summary

Most of checkout is already built: the plan card, checkout, upgrade from Starter, downgrade, failed-payment messages and the "activating" screen. Do not rebuild these.

What stops it working today:

1. The frontend still shows the plan only to users with `collect_invoices` in `features`. The backend no longer uses that flag, so most users never see the plan.
2. Opening the plan to signed-out visitors would send everyone who visits `/pricing` to the login page (see task 2).
3. After creating a company, the user has to find the plan again.
4. The page Dodo returns to shows "Payment Failed" for a payment that is still pending.

## Decisions

| Topic | Decision |
| --- | --- |
| Who sees the plan | Everyone, including signed-out visitors on `/pricing` |
| After company setup | Return to the Subscription page, where the user pays |
| Backend switch off | Hide the plan card, its FAQs and the Collect menu |
| Plan name | "Business" everywhere customers look, including backend emails |
| Founding offer | Dropped. The API returns `foundingOffer: null`, so the existing code shows nothing. Leave that code alone |

## The flow

| User | Clicks | Then |
| --- | --- | --- |
| Signed out | "Get Business" on `/pricing` | Login → company form → Subscription → Dodo → status page |
| Free, no company | "Set up company" | Company form → Subscription → Dodo → status page |
| Free, has a company | "Get Business" | Dodo → status page |
| Starter, no company | "Set up company" | Company form → Subscription → "Switch to Business" |
| Starter, has a company | "Switch to Business" | Confirm dialog → activating. No Dodo page |
| Already on Business | - | Sees the plan as active |

The plan becomes active only when Dodo's webhook reaches the backend. Returning from Dodo does not prove the plan is active, so the frontend always waits for `GET /company` to report it.

## API used

All paths start with `/api/v1`. Successful responses are `{ status, statusCode, result }`.

| Call | Result |
| --- | --- |
| `GET /collect/status` (**new, task B1**) | `{ enabled }`. Public |
| `GET /company` | The company with its `plan`. 404 with `result.code = not_found` means no company yet; 404 without a code means the feature is off |
| `POST /company/plan/checkout` `{ foundingOffer: false }` | `{ checkoutUrl }` |
| `POST /company/plan/upgrade` | 202 `{ status: 'pending' }` |

| Error | Meaning |
| --- | --- |
| 404 `not_found` | No company yet |
| 409 `plan_conflict` | Already on Business, should upgrade instead, or a Business payment is overdue |
| 503 `billing_unavailable` | Dodo is down or the product ID is not set |

Read these with `getCollectError`, not `sanitizeError`.

---

## Backend tasks

Two small changes in `invoice-backend`. B1 is needed before task 1 can be tested.

### B1. Public status endpoint

- [ ] Add `GET /collect/status`, with no login, returning `{ enabled: isCollectGloballyEnabled() }`.
- [ ] Test it with the switch on and off.

Why: signed-out visitors cannot call `GET /company`, so nothing tells the frontend whether the feature is on.

### B2. Say "Business" to customers

- [ ] Trial emails: `src/mail/templates/collect/CollectEmails.tsx`.
- [ ] Purchase email: `SubscriptionThankYouEmail.tsx` prints the plan code. Map `COMPANY` to "Business", and list what Business includes.
- [ ] Error messages in `company-billing.service.ts`, and `UNPAID_COMPANY_MESSAGE` in `subscription.model.ts`.

Leave `PlanCode.COMPANY`, API paths and environment variable names unchanged.

---

## Frontend tasks

Do these in order.

### 1. Replace the per-user flag

- [x] Add `COLLECT_STATUS: '/collect/status'` to `API_ROUTES`, and a key to `QUERY_KEYS.COLLECT`.
- [x] Add a `useCollectStatus()` hook that returns `{ enabled, isLoading }`. Treat an error as off. Cache it for a few minutes, because the sidebar uses it on every page.
- [x] Change `useCanCollect()` to mean "signed in and enabled", and have it expose loading too.
- [x] Delete `COLLECT_FEATURE_FLAG`.

Check every place that uses `useCanCollect()`:

| File | Change |
| --- | --- |
| `collect/layout.tsx` | Wait for loading before `notFound()`, or valid users briefly see "not found" |
| `VerifyEmailClient.tsx` | Wait for loading. When the feature is off, say "not available" instead of "Wrong account" |
| `ui/Sidebar.tsx`, `ui/ConnectClaudeButton.tsx` | No logic change. Check the layout, since every user now gets the longer menu |
| `SubscriptionClient.tsx` | Three columns when enabled, two when not |
| `pricing/page.tsx` | Use `enabled` from `useCollectStatus()`, not `useCanCollect()`, for the card, grid and FAQs |
| `company-plan.hook.ts` (`useStarterBlock`) | No change |

**Done when:** a user with an empty `features` list sees the plan and the Collect menu. With the backend switch off, neither appears and no gap is left in the grid.

### 2. Show the plan to signed-out visitors

**Watch out:** `CompanyPlanCard` always calls `GET /company`. Signed out, that returns 401, and the interceptor in `request.ts` clears local storage and redirects to `/auth`. Without this task, `/pricing` becomes unreachable for visitors.

- [x] Split `CompanyPlanCard`: signed-out visitors get a version that makes no company request; signed-in users get today's version. While login state is loading, make no request.
- [x] In `usePlanActivation`, call the API only when signed in. It can also run on `/pricing`.
- [x] The signed-out card shows `COMPANY_PRICE`, the features and a "Get Business" button.
- [x] The button calls `saveReturnPath()` with the company setup path from task 3, then opens `/auth`. Login already returns to a saved path, for both Google and magic link.

**Done when:** signed out, `/pricing` stays on `/pricing` with no 401 in the network tab, and signing in from the card opens company setup.

A magic link opened in a different browser loses the saved path and goes to the dashboard. That is accepted.

### 3. Return to the plan after company setup

- [x] Link "Set up company" to `/collect/company?next=plan`. Keep `next` and `plan` as constants.
- [x] In `CompanyClient`, when `next=plan` and a company exists, `router.replace` to the Subscription page. This covers both a company just created and a returning owner.
- [x] Accept only the value `plan`. Never redirect to a URL taken from the query string.
- [x] Without `next`, keep today's behaviour.

**Done when:** a new user goes from the plan card, through the form, to the Subscription page with "Get Business" or "Switch to Business" ready.

### 4. Fix the "Redirecting…" button

`CompanyPlanCard` sets `redirecting` and never resets it. If the user presses Back on Dodo's page, the browser can restore the old page with the button stuck.

- [x] Reset `redirecting` on the `pageshow` event when `event.persisted` is true, and refetch the company.
- [x] Show an error if the response has no `checkoutUrl`.

**Done when:** in a production build (`pnpm build && pnpm start`), pressing Back from Dodo gives a working button. Development mode may not reproduce this.

### 4b. Say that switching renews

Switching to Business removes any scheduled cancellation of Starter, so the subscription renews again.

- [ ] In the "Switch to Business?" dialog, add that Business renews monthly until cancelled, even if the user had cancelled Starter. `GET /company` does not say whether Starter is being cancelled, so show this to everyone.

### 5. Make the return page accurate

`/subscription-status` handles Starter and Business. Dodo adds `subscription_id`, `status` and `email` to the URL. Its docs show `status=active` for a subscription but do not list the other values, so handle unknown ones safely.

| `status` | Show |
| --- | --- |
| `active`, `success`, `succeeded` | Business: the activating screen. Starter: today's success page |
| `pending`, `processing` | "We're confirming your payment. Please don't pay again." Keep waiting |
| `failed`, `cancelled`, `expired`, `on_hold` | Payment failed, with a link to Subscription. Clear the pending marker |
| Missing or anything else | "Check your subscription", with a link. Do not say it failed |

- [x] Put the status values in a constant and implement the table.
- [x] Do not rely only on the local storage marker to recognise a Business purchase. It is missing after 30 minutes, after a page refresh once the plan is active, or in another browser. If the user is signed in and there is no marker, also check `GET /company` for `currentPlan === COMPANY`.
- [x] In `CompanyActivation`, stop saying "Your payment went through" before the plan is active. Say it is being confirmed.
- [x] After the 90-second limit, add a "Check again" button that restarts the wait.
- [x] Once active, if `invoiceEmailVerified` is false, say that the invoice email must be verified before invoices can arrive, and link to Company Details. Today it says "You can now receive unlimited invoices", which is not true in that case.

**Done when:** every row in the table shows the right message for both plans, and refreshing the page after success still shows Business.

### 6. Keep the customer's email out of analytics

The return URL contains the customer's email. PostHog and Google Ads both load on this page and can record the full URL.

- [x] Redact `email` and `subscription_id` in `redactSecrets` (`PosthogProvider.tsx`).
- [x] Add `/subscription-status` to `PRIVATE_PREFIXES`, so ads and analytics do not load there. Ads here only earn money from free users, so no purchase tracking is lost.

**Done when:** in a production build, no analytics or ad request contains the email.

### 7. Update the docs

- [x] `collect-invoices-frontend-tickets.md`: remove the per-user flag from the decisions, Phase 0, Phase 5 and the environment section, and mark the founding offer as dropped.
- [x] `CLAUDE.md`: `isPremium` covers Starter **and** Company, and `/collect/*` is missing from the route groups.

---

## Testing

There is no test runner in this repo, so check types with `npx tsc --noEmit`, run `pnpm build`, then test by hand. No ESLint config was found, so `pnpm lint` may ask to create one.

### Local setup

1. Backend `.env`: `COLLECT_INVOICES_ENABLED=true`, `PAYMENT_DETAILS_ENC_KEY`, `DODO_COMPANY_MONTHLY_PRODUCT_ID`, `DODO_ENVIRONMENT=test_mode`, and `CHECKOUT_RETURN_URL=http://localhost:3000/subscription-status`.
2. `ALLOWED_ORIGINS` must include the frontend's address, or checkout returns 403.
3. Dodo cannot reach `localhost`. Open a tunnel to the backend (port 5001) and add `https://<tunnel>/api/v1/subscriptions/webhook` in Dodo's test dashboard with subscription and payment events, including `subscription.plan_changed`. Put its secret in `DODO_WEBHOOK_SECRET`. Without this, the plan never activates.

Dodo test cards:

| Result | Card | Expiry | CVV |
| --- | --- | --- | --- |
| Succeeds | `4242 4242 4242 4242` | 06/32 | 123 |
| Declined | `4000 0000 0000 0002` | 06/32 | 123 |
| Next renewal fails | `4000 0000 0000 0341` | 12/34 | 123 |

Dodo does not document how the declined card behaves on a subscription's first payment. Note the `status` it returns and update the table in task 5 if needed.

### Checklist

| # | Test | Expected |
| --- | --- | --- |
| 1 | Signed out, open `/pricing` | Three plans, no redirect to login |
| 2 | Signed out, choose Business, sign in with Google | Company form, then Subscription |
| 3 | Same with a magic link in the same browser | Same |
| 4 | Free user with a company pays successfully | Activating, then active. Charged $9.99, sidebar and ads update without a manual refresh |
| 5 | Refresh the status page after success | Still shows Business |
| 6 | Pay with the declined card | No false success. The user can try again |
| 7 | Press Back on Dodo's page | The button works again |
| 8 | Stop the tunnel, pay, wait 90 seconds | "Taking longer" with "Check again". Start the tunnel, resend the webhook, check again: active |
| 9 | Monthly Starter switches to Business | One subscription in Dodo, prorated |
| 10 | Yearly Starter switches to Business | One subscription. Check the credit in Dodo |
| 11 | Business user opens Subscription and Pricing | Starter cannot be bought |
| 12 | Overdue Business payment | Warning shown, no way to buy a plan |
| 13 | Remove the product ID and restart the backend | "Price unavailable", button disabled |
| 14 | Set `COLLECT_INVOICES_ENABLED=false` and restart | No Business card, FAQs or Collect menu. Starter checkout still works |
| 15 | Buy Starter | Works as before, with Starter's success page |
| 16 | Pay with an unverified invoice email | The success page asks the user to verify it |
| 17 | Repeat 1, 2 and 4 on a phone-sized screen | Layout holds |

## Release order

1. Deploy the backend with B1 and B2 to staging. Set the same variables there, using the staging return URL.
2. Deploy the frontend. It hides the plan if the backend is older or switched off, so the order is safe either way.
3. Run the checklist on staging.
4. Set up Dodo **live mode**. The Business product exists only in test mode today, and test IDs and keys do not work in live mode.
   - Create the product: $9.99 a month, tax included, no trial.
   - Add the production webhook, with the same events as in test mode.
   - On the production backend, set the live `DODO_COMPANY_MONTHLY_PRODUCT_ID`, `DODO_PAYMENT_API_KEY` and `DODO_WEBHOOK_SECRET`, `DODO_ENVIRONMENT=live_mode`, and the production `CHECKOUT_RETURN_URL`. Starter may already use the live key and webhook; if so, only the product ID is new.
5. Turn on `COLLECT_INVOICES_ENABLED` last.

**To undo:** set `COLLECT_INVOICES_ENABLED=false` and restart. This hides the feature for everyone, including paying Business customers, and does not stop their billing.

## Known limits

- **Two payments at once:** a user who opens checkout in two tabs and pays in both gets two Dodo subscriptions. The backend refuses a second checkout only after the first webhook arrives. Refund by hand if it happens.
- **Price before a company exists:** this comes from `COMPANY_PRICE`, not Dodo. Change both together.
- **Cancelling:** Business customers contact support. The pricing FAQ says users can cancel from the Subscription page, but that button is hidden. This needs its own fix.
