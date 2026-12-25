'use client'

import { PLAN_AMOUNT, PLAN_PERIOD } from '@/app/components/plan/PlanCardParts'
import {
    STARTER_PRICE,
    SUBSCRIPTION_INTERVAL_LABELS,
    SUBSCRIPTION_INTERVALS,
} from '@/app/constants/plan'
import { useStarterPromo } from '@/app/hooks/ui/useStarterPromo'
import { cn } from '@/lib/utils'

type BillingInterval = (typeof SUBSCRIPTION_INTERVALS)[keyof typeof SUBSCRIPTION_INTERVALS]

const formatPrice = (value: number) => `$${Number.isInteger(value) ? value : value.toFixed(2)}`

const formatEndDate = (date: Date) =>
    date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })

type StarterPriceProps = {
    interval?: BillingInterval
    /** Text after the slash, e.g. "month". Defaults to the interval's label. */
    periodLabel?: string
    /** Bigger type, for the plan cards */
    large?: boolean
}

/**
 * Starter plan price. Shows the promo (badge + strikethrough) while the
 * `starter-promo` PostHog flag is on, otherwise the regular price.
 */
export default function StarterPrice({
    interval = SUBSCRIPTION_INTERVALS.MONTHLY,
    periodLabel = SUBSCRIPTION_INTERVAL_LABELS[interval],
    large = false,
}: StarterPriceProps) {
    const promo = useStarterPromo(interval)
    const amountClassName = large ? PLAN_AMOUNT : 'text-2xl font-bold text-gray-900'
    const periodClassName = large ? PLAN_PERIOD : 'text-xs text-gray-500'
    const mutedClassName = large ? 'text-gray-600' : 'text-gray-500'

    if (!promo) {
        return (
            <div className="flex items-baseline gap-1">
                <span className={amountClassName}>
                    {formatPrice(STARTER_PRICE[interval])}
                </span>
                <span className={periodClassName}>/ {periodLabel}</span>
            </div>
        )
    }

    const fineprint = [promo.endsAt && `Offer ends ${formatEndDate(promo.endsAt)}.`, promo.note]
        .filter(Boolean)
        .join(' ')

    return (
        <div>
            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                {promo.label} · {promo.discountPercent}% off
            </span>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
                <del className={cn('text-sm', large ? 'text-gray-500' : 'text-gray-400')}>
                    <span className="sr-only">Regular price </span>
                    {formatPrice(promo.regularPrice)}
                </del>
                <span className={amountClassName}>
                    {formatPrice(promo.promoPrice)}
                </span>
                <span className={periodClassName}>/ {periodLabel}</span>
            </div>
            {fineprint && <p className={cn('mt-1 text-xs', mutedClassName)}>{fineprint}</p>}
        </div>
    )
}
