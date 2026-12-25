'use client'

import PricingPlanCard from '@/app/components/PricingPlanCard'
import {
    PLAN_AMOUNT,
    PLAN_PERIOD,
    PLAN_PRIMARY_BUTTON,
    PlanActive,
    PlanPanel,
    PlanSpinner,
    PlanSubtext,
} from '@/app/components/plan/PlanCardParts'
import { APP_PATHS } from '@/app/constants'
import {
    COLLECT_ERROR_CODES,
    COMPANY_SETUP_FOR_PLAN_PATH,
    COMPANY_SUBSCRIPTION_STATUS,
    PLAN_PENDING_STAGE,
} from '@/app/constants/collect'
import {
    COMPANY_PLAN_BILLING_NOTE,
    COMPANY_PLAN_FEATURES,
    COMPANY_PLAN_NAME,
    COMPANY_PRICE,
    PLAN_CODES,
    SUBSCRIPTION_INTERVAL_LABELS,
    SUBSCRIPTION_INTERVALS,
} from '@/app/constants/plan'
import { useAuthContext } from '@/app/context/useAuthContext'
import { formatMoment } from '@/app/helpers/collect-date'
import { getCollectError } from '@/app/helpers/collect-error'
import { savePlanPending, saveReturnPath } from '@/app/helpers/local-storage'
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
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ReactNode, useEffect, useState } from 'react'
import { toast } from 'sonner'

const SECONDARY_BUTTON =
    'block w-full text-center text-xs font-semibold text-gray-700 underline underline-offset-2 hover:text-gray-900 disabled:opacity-50'
const NOTE = 'px-3 text-center text-xs text-gray-500'
const TITLE = `${COMPANY_PLAN_NAME} Plan`
const WARNING = 'rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800'

const showError = (error: unknown) => toast.error(getCollectError(error).message)

function Price({ amount, previous }: { amount: string; previous?: string }) {
    return (
        <div className="flex flex-wrap items-baseline gap-x-2">
            {previous && (
                <del className="text-sm text-gray-500">
                    <span className="sr-only">Regular price </span>
                    {previous}
                </del>
            )}
            <span className={PLAN_AMOUNT}>{amount}</span>
            <span className={PLAN_PERIOD}>/ {SUBSCRIPTION_INTERVAL_LABELS.monthly}</span>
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

    // Back from the payment page can restore this page as it was left, still redirecting
    const { refresh } = activation
    useEffect(() => {
        const handlePageShow = (event: PageTransitionEvent) => {
            if (!event.persisted) return
            setRedirecting(false)
            refresh()
        }
        window.addEventListener('pageshow', handlePageShow)
        return () => window.removeEventListener('pageshow', handlePageShow)
    }, [refresh])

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
            <PlanSpinner message="Activating your plan…" />
        )
    } else if (isCurrent) {
        actions = (
            <>
                <PlanActive />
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
                                    onSuccess: () => toast.success(`You are staying on ${COMPANY_PLAN_NAME}`),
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
                <p className={NOTE}>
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
                    ? `Your last payment failed. ${COMPANY_PLAN_NAME} access stays until ${formatMoment(company.gracePeriodEndsAt)}. `
                    : `Your last ${COMPANY_PLAN_NAME} payment failed and access has ended. `}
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
                        Cancelled. You keep {COMPANY_PLAN_NAME} access until{' '}
                        {formatMoment(company.currentPeriodEnd)}.
                    </p>
                )}
                {plan.canUpgrade && (
                    <button
                        type="button"
                        className={PLAN_PRIMARY_BUTTON}
                        disabled={!prices || upgrade.isPending}
                        onClick={() => setConfirmUpgrade(true)}
                    >
                        Switch to {COMPANY_PLAN_NAME}
                    </button>
                )}
                {plan.canCheckout &&
                    (checkout.isPending || redirecting ? (
                        <PlanSpinner message="Redirecting…" />
                    ) : (
                        <button
                            type="button"
                            className={PLAN_PRIMARY_BUTTON}
                            disabled={!prices}
                            onClick={handleCheckout}
                        >
                            {offer ? 'Get the founding offer' : `Get ${COMPANY_PLAN_NAME}`}
                        </button>
                    ))}
            </>
        )
    }

    return (
        <>
            <PlanPanel title={TITLE} highlighted={isCurrent}>
                {prices ? (
                    <>
                        <Price
                            amount={money(offer ? offer.amountMinor : prices.company.amountMinor)}
                            previous={offer ? money(prices.company.amountMinor) : undefined}
                        />
                        {offer && (
                            <p className="mt-1 text-xs text-gray-600">
                                {offer.cycles
                                    ? `Founding offer for your first ${offer.cycles} monthly payments, then ${money(offer.renewsAtMinor)} a month.`
                                    : 'Founding offer price, billed monthly.'}
                            </p>
                        )}
                    </>
                ) : (
                    <p className="text-sm font-semibold text-gray-600">
                        Price unavailable right now. Try again shortly.
                    </p>
                )}
            </PlanPanel>
            <PlanSubtext>{COMPANY_PLAN_BILLING_NOTE}</PlanSubtext>
            {actions}

            <ConfirmDialog
                open={confirmUpgrade}
                onOpenChange={setConfirmUpgrade}
                title={`Switch to ${COMPANY_PLAN_NAME}?`}
                message={
                    plan.interval === SUBSCRIPTION_INTERVALS.YEARLY
                        ? `${COMPANY_PLAN_NAME} starts right away and replaces your Starter plan. The unused part of your yearly Starter plan becomes credit toward ${COMPANY_PLAN_NAME}.`
                        : `${COMPANY_PLAN_NAME} starts right away and replaces your Starter plan. Today you only pay the difference for the rest of this billing period.`
                }
                confirmLabel="Switch plan"
                handleConfirm={handleUpgrade}
            />

            <Dialog open={showDowngrade} onOpenChange={setShowDowngrade}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Move to Starter</DialogTitle>
                        <DialogDescription>
                            You keep {COMPANY_PLAN_NAME} until{' '}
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
                            Stay on {COMPANY_PLAN_NAME}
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

function PlanCard({
    pricing,
    highlighted,
    className,
}: {
    pricing: ReactNode
    highlighted?: boolean
    className?: string
}) {
    return (
        <PricingPlanCard
            className={className}
            features={COMPANY_PLAN_FEATURES}
            firstItemMuted
            highlighted={highlighted}
            pricing={pricing}
        />
    )
}

function LoadingPlan() {
    return (
        <>
            <PlanPanel title={TITLE} />
            <PlanSubtext>{COMPANY_PLAN_BILLING_NOTE}</PlanSubtext>
            <PlanSpinner />
        </>
    )
}

// Before a company exists the API has no price to give
function PlanWithoutCompany({ children }: { children: ReactNode }) {
    return (
        <>
            <PlanPanel title={TITLE}>
                <Price amount={`$${COMPANY_PRICE.monthly}`} />
            </PlanPanel>
            <PlanSubtext>{COMPANY_PLAN_BILLING_NOTE}</PlanSubtext>
            {children}
        </>
    )
}

function SignedOutPlan() {
    const router = useRouter()

    const handleClick = () => {
        saveReturnPath(COMPANY_SETUP_FOR_PLAN_PATH)
        router.push(APP_PATHS.AUTH)
    }

    return (
        <PlanWithoutCompany>
            <button type="button" className={PLAN_PRIMARY_BUTTON} onClick={handleClick}>
                Get {COMPANY_PLAN_NAME}
            </button>
        </PlanWithoutCompany>
    )
}

type CompanyPlanCardProps = {
    activation: PlanActivation
    className?: string
}

function SignedInPlanCard({ activation, className }: CompanyPlanCardProps) {
    const { data: company, isLoading, isError, error, refetch } = useCompanyQuery()

    // Collect switched off for everyone: show nothing
    if (isError && getCollectError(error).status === 404) return null

    let pricing: ReactNode
    if (isLoading) {
        pricing = <LoadingPlan />
    } else if (isError) {
        pricing = (
            <>
                <PlanPanel title={TITLE}>
                    <p className="text-sm text-gray-600">Could not load the {COMPANY_PLAN_NAME} plan.</p>
                </PlanPanel>
                <PlanSubtext>{COMPANY_PLAN_BILLING_NOTE}</PlanSubtext>
                <button
                    type="button"
                    className={`${SECONDARY_BUTTON} min-h-12`}
                    onClick={() => refetch()}
                >
                    Try again
                </button>
            </>
        )
    } else if (!company) {
        pricing = (
            <PlanWithoutCompany>
                <Link href={COMPANY_SETUP_FOR_PLAN_PATH} className={PLAN_PRIMARY_BUTTON}>
                    Set up company
                </Link>
                <p className={NOTE}>Set up your company first. Your first invoices are free.</p>
            </PlanWithoutCompany>
        )
    } else {
        pricing = <PlanActions plan={company.plan} activation={activation} />
    }

    return (
        <PlanCard
            className={className}
            highlighted={company?.plan.currentPlan === PLAN_CODES.COMPANY}
            pricing={pricing}
        />
    )
}

// Render only while Collect is on (useCollectStatus). Signed out, GET /company answers 401
// and that redirects to the login page, so nothing is requested until the user is known.
export default function CompanyPlanCard({ activation, className }: CompanyPlanCardProps) {
    const { isLoading, isLoggedIn } = useAuthContext()

    if (isLoading) return <PlanCard className={className} pricing={<LoadingPlan />} />
    if (!isLoggedIn) return <PlanCard className={className} pricing={<SignedOutPlan />} />
    return <SignedInPlanCard activation={activation} className={className} />
}
