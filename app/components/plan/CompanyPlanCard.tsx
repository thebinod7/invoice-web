'use client'

import PricingPlanCard from '@/app/components/PricingPlanCard'
import { APP_PATHS } from '@/app/constants'
import {
    COLLECT_ERROR_CODES,
    COMPANY_SUBSCRIPTION_STATUS,
    PLAN_PENDING_STAGE,
} from '@/app/constants/collect'
import {
    COMPANY_PLAN_FEATURES,
    COMPANY_PRICE,
    PLAN_CODES,
    SUBSCRIPTION_INTERVALS,
} from '@/app/constants/plan'
import { formatMoment } from '@/app/helpers/collect-date'
import { getCollectError } from '@/app/helpers/collect-error'
import { savePlanPending } from '@/app/helpers/local-storage'
import { formatMinor } from '@/app/helpers/money'
import {
    isPaymentFailed,
    PlanActivation,
    useCompanyCheckout,
    useCompanyUpgrade,
    useRequestDowngrade,
    useUndoDowngrade,
} from '@/app/hooks/backend/company-plan.hook'
import { BillingInterval, CompanyPlan, useCompanyQuery } from '@/app/hooks/backend/company.hook'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { SpinnerButton } from '@/ui/SpinnerButton'
import { CheckCircle2 } from 'lucide-react'
import Link from 'next/link'
import { ReactNode, useState } from 'react'
import { toast } from 'sonner'

const PRIMARY_BUTTON =
    'mt-4 block w-full rounded-lg bg-emerald-600 px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
const SECONDARY_BUTTON =
    'mt-3 block w-full text-center text-xs font-semibold text-gray-700 underline underline-offset-2 hover:text-gray-900 disabled:opacity-50'
const NOTE = 'mt-2 text-xs text-gray-500'
const WARNING = 'mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800'

const showError = (error: unknown) => toast.error(getCollectError(error).message)

function Price({ amount, previous }: { amount: string; previous?: string }) {
    return (
        <div className="flex flex-wrap items-baseline gap-x-2">
            {previous && (
                <del className="text-sm text-gray-400">
                    <span className="sr-only">Regular price </span>
                    {previous}
                </del>
            )}
            <span className="text-2xl font-bold text-gray-900">{amount}</span>
            <span className="text-xs text-gray-500">/ month</span>
        </div>
    )
}

function PlanActions({ plan, activation }: { plan: CompanyPlan; activation: PlanActivation }) {
    const [confirmUpgrade, setConfirmUpgrade] = useState(false)
    const [showDowngrade, setShowDowngrade] = useState(false)
    const [starterInterval, setStarterInterval] = useState<BillingInterval>(SUBSCRIPTION_INTERVALS.MONTHLY)
    const [redirecting, setRedirecting] = useState(false)
    const checkout = useCompanyCheckout()
    const upgrade = useCompanyUpgrade()
    const downgrade = useRequestDowngrade()
    const undoDowngrade = useUndoDowngrade()

    const { prices, company, pendingDowngrade } = plan
    const offer = plan.canCheckout && prices?.foundingOffer?.available ? prices.foundingOffer : null
    const money = (amountMinor: number) => formatMinor(amountMinor, prices!.company.currency)

    const paymentFailed = isPaymentFailed(plan)
    const cancelled =
        company?.status === COMPANY_SUBSCRIPTION_STATUS.CANCELED && plan.companyAccess
    const isCurrent = plan.currentPlan === PLAN_CODES.COMPANY

    const handleCheckout = () =>
        checkout.mutate(!!offer, {
            onSuccess: (url) => {
                setRedirecting(true)
                savePlanPending(PLAN_PENDING_STAGE.CHECKOUT)
                window.location.assign(url)
            },
            onError: (error) => {
                const { code } = getCollectError(error)
                // The offer ran out since the page loaded: the price below updates
                if (code === COLLECT_ERROR_CODES.FOUNDING_OFFER_UNAVAILABLE) {
                    activation.refresh()
                }
                showError(error)
            },
        })

    const handleUpgrade = () =>
        upgrade.mutate(undefined, {
            onSuccess: () => activation.startActivating(),
            onError: showError,
        })

    const handleDowngrade = () =>
        downgrade.mutate(starterInterval, {
            onSuccess: () => setShowDowngrade(false),
            onError: showError,
        })

    let actions: ReactNode = null
    if (activation.activating) {
        actions = activation.timedOut ? (
            <p className={WARNING}>
                This is taking longer than usual. Refresh in a few minutes, or{' '}
                <Link href="/contact" className="underline">
                    contact support
                </Link>
                . Please don&apos;t buy it again.
            </p>
        ) : (
            <div className="mt-4">
                <SpinnerButton message="Activating your plan…" />
            </div>
        )
    } else if (isCurrent) {
        actions = (
            <>
                <p className="mt-4 flex items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 py-2.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                    Active
                </p>
                {pendingDowngrade ? (
                    <>
                        <p className={WARNING}>
                            Moves to Starter ({pendingDowngrade.interval}) on{' '}
                            {formatMoment(pendingDowngrade.effectiveAt)}.
                        </p>
                        <button
                            type="button"
                            className={SECONDARY_BUTTON}
                            disabled={undoDowngrade.isPending}
                            onClick={() =>
                                undoDowngrade.mutate(undefined, {
                                    onSuccess: () => toast.success('You are staying on Company'),
                                    onError: showError,
                                })
                            }
                        >
                            Undo
                        </button>
                    </>
                ) : (
                    plan.canDowngrade && (
                        <button
                            type="button"
                            className={SECONDARY_BUTTON}
                            onClick={() => setShowDowngrade(true)}
                        >
                            Move to Starter
                        </button>
                    )
                )}
                <p className={`${NOTE} text-center`}>
                    To cancel,{' '}
                    <Link href="/contact" className="underline">
                        contact support
                    </Link>
                    .
                </p>
            </>
        )
    } else if (paymentFailed) {
        // No checkout here: the old subscription can still be paid, which would make two
        actions = (
            <p className={WARNING}>
                {plan.companyAccess && company?.gracePeriodEndsAt
                    ? `Your last payment failed. Company access stays until ${formatMoment(company.gracePeriodEndsAt)}. `
                    : 'Your last Company payment failed and access has ended. '}
                <Link href="/contact" className="underline">
                    Contact support
                </Link>{' '}
                to fix your payment.
            </p>
        )
    } else {
        actions = (
            <>
                {cancelled && (
                    <p className={WARNING}>
                        Cancelled. You keep Company access until{' '}
                        {formatMoment(company.currentPeriodEnd)}.
                    </p>
                )}
                {plan.canUpgrade && (
                    <button
                        type="button"
                        className={PRIMARY_BUTTON}
                        disabled={!prices || upgrade.isPending}
                        onClick={() => setConfirmUpgrade(true)}
                    >
                        Switch to Company
                    </button>
                )}
                {plan.canCheckout &&
                    (checkout.isPending || redirecting ? (
                        <div className="mt-4">
                            <SpinnerButton message="Redirecting…" />
                        </div>
                    ) : (
                        <button
                            type="button"
                            className={PRIMARY_BUTTON}
                            disabled={!prices}
                            onClick={handleCheckout}
                        >
                            {offer ? 'Get the founding offer' : 'Get Company'}
                        </button>
                    ))}
            </>
        )
    }

    return (
        <>
            {prices ? (
                <>
                    <Price
                        amount={money(offer ? offer.amountMinor : prices.company.amountMinor)}
                        previous={offer ? money(prices.company.amountMinor) : undefined}
                    />
                    {offer && (
                        <p className={NOTE}>
                            {offer.cycles
                                ? `Founding offer for your first ${offer.cycles} monthly payments, then ${money(offer.renewsAtMinor)} a month.`
                                : 'Founding offer price, billed monthly.'}
                        </p>
                    )}
                </>
            ) : (
                <p className="text-sm font-semibold text-gray-500">
                    Price unavailable right now. Try again shortly.
                </p>
            )}
            {actions}

            <ConfirmDialog
                open={confirmUpgrade}
                onOpenChange={setConfirmUpgrade}
                title="Switch to Company?"
                message={`Your Starter subscription is switched to Company now and prorated, so you won't pay for both.${
                    plan.interval === SUBSCRIPTION_INTERVALS.YEARLY
                        ? ' The unused part of your yearly Starter plan is applied as a credit.'
                        : ''
                }`}
                confirmLabel="Switch plan"
                handleConfirm={handleUpgrade}
            />

            <Dialog open={showDowngrade} onOpenChange={setShowDowngrade}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Move to Starter</DialogTitle>
                        <DialogDescription>
                            You keep Company until{' '}
                            {company ? formatMoment(company.currentPeriodEnd) : 'the period ends'},
                            then move to Starter.
                        </DialogDescription>
                    </DialogHeader>
                    <fieldset className="space-y-2">
                        <legend className="sr-only">Starter billing</legend>
                        {Object.values(SUBSCRIPTION_INTERVALS).map((value) => (
                            <label key={value} className="flex items-center gap-2 text-sm capitalize">
                                <input
                                    type="radio"
                                    name="starterInterval"
                                    value={value}
                                    checked={starterInterval === value}
                                    onChange={() => setStarterInterval(value)}
                                />
                                {value}
                            </label>
                        ))}
                    </fieldset>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowDowngrade(false)}>
                            Stay on Company
                        </Button>
                        <Button onClick={handleDowngrade} disabled={downgrade.isPending}>
                            Schedule move
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}

// Render only for users who have Collect Invoices
export default function CompanyPlanCard({
    activation,
    className,
}: {
    activation: PlanActivation
    className?: string
}) {
    const { data: company, isLoading, isError, error, refetch } = useCompanyQuery()

    // Collect switched off for everyone: show nothing
    if (isError && getCollectError(error).status === 404) return null

    let pricing: ReactNode
    if (isLoading) {
        pricing = <SpinnerButton />
    } else if (isError) {
        pricing = (
            <>
                <p className="text-sm text-gray-600">Could not load the Company plan.</p>
                <button type="button" className={SECONDARY_BUTTON} onClick={() => refetch()}>
                    Try again
                </button>
            </>
        )
    } else if (!company) {
        pricing = (
            <>
                <Price amount={`$${COMPANY_PRICE.monthly}`} />
                <p className={NOTE}>Set up your company first. Your first invoices are free.</p>
                <Link href={APP_PATHS.COLLECT.COMPANY} className={PRIMARY_BUTTON}>
                    Set up company
                </Link>
            </>
        )
    } else {
        pricing = <PlanActions plan={company.plan} activation={activation} />
    }

    return (
        <PricingPlanCard
            className={className}
            title="Company Plan"
            features={COMPANY_PLAN_FEATURES}
            highlighted={company?.plan.currentPlan === PLAN_CODES.COMPANY}
            firstItemMuted
            pricing={pricing}
        />
    )
}
