'use client'
import PricingPlanCard from '@/app/components/PricingPlanCard'
import StarterPrice from '@/app/components/StarterPrice'
import {
    PLAN_PRIMARY_BUTTON,
    PlanActive,
    PlanPanel,
    PlanSpinner,
    PlanSubtext,
    PlanUnavailable,
} from '@/app/components/plan/PlanCardParts'
import CompanyPlanCard from '@/app/components/plan/CompanyPlanCard'
import { usePlanActivation, useStarterBlock } from '@/app/hooks/backend/company-plan.hook'
import { useCanCollect } from '@/app/hooks/ui/useCanCollect'
import { clearPlanPending } from '@/app/helpers/local-storage'
import { API_ROUTES } from '@/app/constants/api-routes'
import { QUERY_KEYS } from '@/app/constants/query-keys'
import {
    COMPANY_PLAN_NAME,
    PLAN_CODES,
    STARTER_PRICE,
    SUBSCRIPTION_INTERVAL_LABELS,
    SUBSCRIPTION_INTERVALS,
    SUBSCRIPTION_PLANS,
} from '@/app/constants/plan'
import { sanitizeError } from '@/app/helpers'
import { formatMoment } from '@/app/helpers/collect-date'
import { getRequest, patchRequest, postRequest } from '@/app/helpers/request'
import { useGetMeQuery } from '@/app/hooks/backend/user.hook'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { GlobalModal } from '@/ui/GlobalModal'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'

type BillingInterval = (typeof SUBSCRIPTION_INTERVALS)[keyof typeof SUBSCRIPTION_INTERVALS]

const freeFeatureTexts = SUBSCRIPTION_PLANS.FREE.features
const starterFeatureTexts = SUBSCRIPTION_PLANS.STARTER.features

const intervalButtonClass = (selected: boolean) =>
    cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-2 text-sm font-semibold text-gray-900 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500',
        selected ? 'bg-white shadow-sm' : 'hover:text-gray-600',
    )

export default function SubscriptionClient() {
    const [billingInterval, setBillingInterval] = useState<BillingInterval>(
        SUBSCRIPTION_INTERVALS.MONTHLY,
    )
    const [showCancelModal, setShowCancelModal] = useState(false)
    const [cancelFormData, setCancelFormData] = useState({ reason: '', improvement: '' })
    const { data, isLoading } = useGetMeQuery()
    const result = data?.data?.result || null
    const { canCollect } = useCanCollect()
    const activation = usePlanActivation()
    const starter = useStarterBlock(activation.activating)

    const yearlySavingsPercent = Math.round(
        (1 - STARTER_PRICE.yearly / (STARTER_PRICE.monthly * 12)) * 100,
    )

    const createCheckoutSessionMutation = useMutation({
        mutationFn: (interval: BillingInterval) => {
            return postRequest(`${API_ROUTES.SUBSCRIPTIONS}/checkout`, {
                planCode: PLAN_CODES.STARTER,
                interval: interval,
            })
        },
        onError: (error) => {
            toast.error(sanitizeError(error))
        },
        onSuccess: ({ data }) => {
            if (!data.result.checkout_url) {
                return toast.error('Failed to checkout! Please try again.')
            }
            window.location.replace(data.result.checkout_url)
        },
    })

    const handleUpgradeClick = () => {
        // An abandoned Company checkout must not describe this purchase
        clearPlanPending()
        return createCheckoutSessionMutation.mutate(billingInterval)
    }

    const queryClient = useQueryClient()

    const cancelSubscriptionMutation = useMutation({
        mutationFn: async () => {
            // `me` doesn't expose the subscription id; fetch the current
            // subscription to get the Dodo `customerSubscriptionId`.
            const { data } = await getRequest(`${API_ROUTES.SUBSCRIPTIONS}/current`)
            const subId = data?.result?.customerSubscriptionId
            return patchRequest(`${API_ROUTES.SUBSCRIPTIONS}/cancel/${subId}`, {})
        },
        onError: (error) => {
            toast.error(sanitizeError(error))
        },
        onSuccess: () => {
            setShowCancelModal(false)
            setCancelFormData({ reason: '', improvement: '' })
            queryClient.invalidateQueries({
                queryKey: [QUERY_KEYS.USER.GET_ME],
            })
            toast.success(
                'Subscription will be cancelled at the end of the billing cycle! You will still have access to the paid features until then.',
            )
        },
        onSettled: () => {
            toast.dismiss()
        },
    })

    const handleCancelClick = () => {
        if (!isStarterActive || !result?.activeSubscription) {
            return toast.error('No active paid subscription to cancel.')
        }
        setShowCancelModal(true)
    }

    const handleCancelSubmit = () => {
        if (!cancelFormData.reason.trim() || !cancelFormData.improvement.trim()) {
            return toast.error('Please answer both questions before submitting.')
        }
        toast.loading('Cancelling subscription...')
        return cancelSubscriptionMutation.mutate()
    }

    const activePlanCode = result?.activeSubscription?.planCode
    const isFreeActive = activePlanCode === SUBSCRIPTION_PLANS.FREE.plan
    const isStarterActive = activePlanCode === SUBSCRIPTION_PLANS.STARTER.plan
    const isCheckoutLoading = createCheckoutSessionMutation.isPending

    return (
        <div className="min-h-screen px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            <div className="mx-auto min-w-0 max-w-6xl">
                <header className="mb-8 space-y-3 text-center">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:leading-tight">
                        Save time. <span className="text-emerald-600">Get paid faster.</span> Stay
                        organized.
                    </h1>
                    <p className="mx-auto max-w-lg text-base leading-relaxed text-gray-600">
                        {isFreeActive
                            ? 'Start free, then upgrade when you need more sends, reminders, and an ad-free workflow.'
                            : 'Manage your plan and billing preferences below.'}
                    </p>
                </header>

                <div
                    className={cn(
                        'mx-auto grid min-w-0 max-w-md grid-cols-1 items-stretch gap-6 py-4',
                        canCollect
                            ? 'xl:max-w-none xl:grid-cols-3'
                            : 'lg:max-w-4xl lg:grid-cols-2',
                    )}
                >
                    <div className="flex h-full min-w-0">
                        <PricingPlanCard
                            className="w-full"
                            features={freeFeatureTexts}
                            highlighted={isFreeActive}
                            pricing={
                                <>
                                    <PlanPanel title="Free Plan" highlighted={isFreeActive}>
                                        <p className="text-3xl font-bold tracking-tight text-gray-900">
                                            Free forever
                                        </p>
                                    </PlanPanel>
                                    <PlanSubtext>No credit card required</PlanSubtext>
                                    {isLoading ? (
                                        <PlanSpinner />
                                    ) : isFreeActive ? (
                                        <PlanActive />
                                    ) : (
                                        <PlanUnavailable>
                                            {activePlanCode ? 'Included in your plan' : '—'}
                                        </PlanUnavailable>
                                    )}
                                </>
                            }
                        />
                    </div>

                    <div className="flex h-full min-w-0">
                        <PricingPlanCard
                            className="w-full"
                            features={starterFeatureTexts}
                            highlighted={isStarterActive}
                            firstItemMuted
                            pricing={
                                <>
                                    <PlanPanel
                                        title="Starter Plan"
                                        highlighted={isStarterActive}
                                        aside={
                                            isStarterActive &&
                                            result?.activeSubscription?.currentPeriodEnd && (
                                                <span className="text-xs font-medium text-emerald-800">
                                                    Expires{' '}
                                                    {formatMoment(
                                                        result.activeSubscription.currentPeriodEnd,
                                                    )}
                                                </span>
                                            )
                                        }
                                    >
                                        <StarterPrice interval={billingInterval} large />
                                        {billingInterval === SUBSCRIPTION_INTERVALS.YEARLY && (
                                            <p className="mt-1 text-xs text-gray-600">
                                                ${(STARTER_PRICE.yearly / 12).toFixed(2)} /{' '}
                                                {SUBSCRIPTION_INTERVAL_LABELS.monthly} billed
                                                annually
                                            </p>
                                        )}
                                    </PlanPanel>
                                    <div className="grid min-h-12 grid-cols-2 rounded-full bg-gray-100 p-1">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setBillingInterval(SUBSCRIPTION_INTERVALS.MONTHLY)
                                            }
                                            className={intervalButtonClass(
                                                billingInterval === SUBSCRIPTION_INTERVALS.MONTHLY,
                                            )}
                                        >
                                            Monthly
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setBillingInterval(SUBSCRIPTION_INTERVALS.YEARLY)
                                            }
                                            className={intervalButtonClass(
                                                billingInterval === SUBSCRIPTION_INTERVALS.YEARLY,
                                            )}
                                        >
                                            Yearly
                                            <span className="whitespace-nowrap text-xs text-emerald-700">
                                                Save {yearlySavingsPercent}%
                                            </span>
                                        </button>
                                    </div>
                                    {isLoading || starter.loading || isCheckoutLoading ? (
                                        <PlanSpinner
                                            message={isCheckoutLoading ? 'Redirecting…' : undefined}
                                        />
                                    ) : isStarterActive ? (
                                        <PlanActive />
                                    ) : starter.blocked ? (
                                        <PlanUnavailable>
                                            {starter.onCompany
                                                ? `Included in your ${COMPANY_PLAN_NAME} plan`
                                                : `Not available while ${COMPANY_PLAN_NAME} is pending`}
                                        </PlanUnavailable>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={handleUpgradeClick}
                                            className={PLAN_PRIMARY_BUTTON}
                                        >
                                            Upgrade
                                        </button>
                                    )}
                                </>
                            }
                        />
                    </div>
                    {canCollect && (
                        <div className="flex min-w-0 h-full">
                            <CompanyPlanCard className="w-full" activation={activation} />
                        </div>
                    )}
                    {/* Remove 'hidden' and add 'flex' to display button */}
                    <div className="mt-0 justify-center col-span-full hidden">
                        <button
                            type="button"
                            onClick={handleCancelClick}
                            className="text-center text-xs font-semibold text-gray-700 underline-offset-4 transition-colors hover:text-red-600 hover:underline focus:outline-none focus-visible:underline disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={!isStarterActive || !result?.activeSubscription}
                        >
                            Cancel Subscription
                        </button>
                    </div>
                </div>

                <GlobalModal
                    isOpen={showCancelModal}
                    onOpenChange={setShowCancelModal}
                    title="Cancel Subscription"
                    description="We're sorry to see you go. Help us improve by answering two quick questions."
                    size="md"
                    processing={cancelSubscriptionMutation.isPending}
                    actions={[
                        {
                            label: 'Keep Subscription',
                            onClick: () => setShowCancelModal(false),
                            variant: 'outline',
                        },
                        {
                            label: 'Cancel Subscription',
                            onClick: handleCancelSubmit,
                            variant: 'destructive',
                        },
                    ]}
                >
                    <div className="px-4 pb-0">
                        <form className="space-y-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="cancelReason" className="text-sm font-medium">
                                    Why are you cancelling? <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="cancelReason"
                                    name="cancelReason"
                                    placeholder="Tell us what went wrong..."
                                    className="min-h-[80px]"
                                    value={cancelFormData.reason}
                                    onChange={(e) =>
                                        setCancelFormData({
                                            ...cancelFormData,
                                            reason: e.target.value,
                                        })
                                    }
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="improvement" className="text-sm font-medium">
                                    What can we do better? <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="improvement"
                                    name="improvement"
                                    placeholder="Share your feedback..."
                                    className="min-h-[80px]"
                                    value={cancelFormData.improvement}
                                    onChange={(e) =>
                                        setCancelFormData({
                                            ...cancelFormData,
                                            improvement: e.target.value,
                                        })
                                    }
                                />
                            </div>
                        </form>
                    </div>
                </GlobalModal>
            </div>
        </div>
    )
}
