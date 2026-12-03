# Starter Promo — Runbook & Cleanup

Year-End Offer (40% off Starter monthly) runs until **Dec 31, 2026**. The promo UI is display-only and toggled with the PostHog feature flag `starter-promo`. The discount at checkout is applied by the backend.

## How it works

| Piece | Location |
| --- | --- |
| Flag key | `app/constants/feature-flags.ts` → `FEATURE_FLAGS.STARTER_PROMO` |
| Flag + payload hook | `app/hooks/ui/useStarterPromo.ts` |
| Price UI (promo or regular) | `app/components/StarterPrice.tsx` |
| Used in | `app/(public-routes)/pricing/page.tsx`, `app/components/HomeHeroPricing.tsx`, `app/(private-routes)/dashboard/subscription/SubscriptionClient.tsx` |
| Top banner (public pages, hidden for Starter users; **not** flagged, always on until removed) | `app/components/Header/PromoBanner.tsx`, rendered in `app/AppWrapper.tsx` |

The promo renders only when **all** of these are true:

- The `starter-promo` flag is enabled for the visitor.
- The payload has a numeric `prices.<interval>` lower than the regular `STARTER_PRICE`.
- `endsAt` (if set) is in the future.

Otherwise the regular price is shown.

Flag payload (set on the flag's `true` value in PostHog):

```json
{
  "label": "Year-End Offer",
  "prices": { "monthly": 2.99 },
  "endsAt": "2026-12-31T23:59:59Z",
  "note": "Renews at $4.99/month."
}
```

## Local testing

PostHog only initializes when `NEXT_PUBLIC_NODE_ENV === 'production'` (see `app/PosthogProvider.tsx`).

1. Set `NEXT_PUBLIC_NODE_ENV=production` in `.env.local` and restart `pnpm dev`.
2. Disable ad blockers (or use incognito) — they commonly block `us.i.posthog.com`.
3. In DevTools → Network, check the `decide`/`flags` response for `starter-promo`:
   - `enabled: false` with `out_of_rollout_bound` → set the release condition rollout to **100%**.
   - `payload: null` while enabled → re-add the payload on the `true` value and save.
4. **When done**, revert `NEXT_PUBLIC_NODE_ENV` in `.env.local` and restart — otherwise local traffic is tracked in PostHog.

## Cleanup checklist (Jan 1, 2027)

### 1. Turn off the promo

- [ ] PostHog → Feature Flags → `starter-promo` → **disable**. (The UI also auto-hides after `endsAt`; this is the second safeguard.)
- [ ] Confirm the backend no longer applies the discount at checkout.
- [ ] In an incognito window, verify the regular **$4.99 / month** with no promo badge on:
  - [ ] `/pricing`
  - [ ] Home page pricing section
  - [ ] `/dashboard/subscription` (monthly and yearly)

### 2. Remove the New Year banner

The banner is not behind the flag — it stays visible until this code is removed and deployed. Its copy is New Year–specific, so remove it regardless of the option below.

- [ ] Delete `app/components/Header/PromoBanner.tsx`.
- [ ] In `app/AppWrapper.tsx`, remove the `PromoBanner` import and the `<PromoBanner />` line.

### 3. Code — choose one

**Option A: Keep the code (recommended).**
With the flag off, `StarterPrice` renders the regular price, so there is no cost to keeping it. For the next promo, update the flag payload (`label`, `prices`, `endsAt`, `note`) and enable the flag — no code change or deploy.

- [ ] Leave the `starter-promo` flag **disabled, not deleted**, in PostHog.

**Option B: Remove it completely.**

- [ ] Delete:
  - `app/constants/feature-flags.ts`
  - `app/hooks/ui/useStarterPromo.ts`
  - `app/components/StarterPrice.tsx`
- [ ] In each of the three files below, replace `<StarterPrice … />` with the plain price markup and re-import `STARTER_PRICE` from `@/app/constants/plan`:
  - `app/(public-routes)/pricing/page.tsx`
  - `app/components/HomeHeroPricing.tsx`
  - `app/(private-routes)/dashboard/subscription/SubscriptionClient.tsx` — also restore `isYearly` and `starterPrice`.
- [ ] Shortcut: if the promo was its own commit, `git revert <commit>` does all of the above.
- [ ] Run `pnpm build` to confirm nothing still imports the deleted files.
- [ ] After deploying, delete the `starter-promo` flag in PostHog.
