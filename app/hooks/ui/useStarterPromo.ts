'use client'

import { FEATURE_FLAGS } from '@/app/constants/feature-flags'
import { STARTER_PRICE, SUBSCRIPTION_INTERVALS } from '@/app/constants/plan'
import { useFeatureFlagEnabled, useFeatureFlagPayload } from 'posthog-js/react'

type BillingInterval = (typeof SUBSCRIPTION_INTERVALS)[keyof typeof SUBSCRIPTION_INTERVALS]

/**
 * JSON payload configured on the `starter-promo` flag in PostHog.
 * Display-only: the actual discount is applied by the backend at checkout.
 *
 * Example:
 * {
 *   "label": "Year-End Offer",
 *   "prices": { "monthly": 2.99 },
 *   "endsAt": "2026-12-31T23:59:59Z",
 *   "note": "Renews at $4.99/month."
 * }
 */
export type StarterPromoPayload = {
    label: string
    /** Promo price per interval. Intervals left out show the regular price. */
    prices: Partial<Record<BillingInterval, number>>
    /** ISO date. Shown as "Offer ends …" and hides the promo once passed. */
    endsAt?: string
    /** Extra fine print, e.g. renewal terms. */
    note?: string
}

export type StarterPromo = {
    label: string
    promoPrice: number
    regularPrice: number
    discountPercent: number
    endsAt?: Date
    note?: string
}

export function useStarterPromo(interval: BillingInterval): StarterPromo | null {
    const enabled = useFeatureFlagEnabled(FEATURE_FLAGS.STARTER_PROMO)
    const payload = useFeatureFlagPayload(FEATURE_FLAGS.STARTER_PROMO) as
        | StarterPromoPayload
        | undefined

    if (!enabled || !payload) return null

    const regularPrice = STARTER_PRICE[interval]
    const promoPrice = payload.prices?.[interval]
    if (typeof promoPrice !== 'number' || promoPrice >= regularPrice) return null

    const endsAt = payload.endsAt ? new Date(payload.endsAt) : undefined
    if (endsAt && Date.now() > endsAt.getTime()) return null

    return {
        label: payload.label,
        promoPrice,
        regularPrice,
        discountPercent: Math.round((1 - promoPrice / regularPrice) * 100),
        endsAt,
        note: payload.note,
    }
}
