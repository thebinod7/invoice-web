'use client'

import { APP_PATHS } from '@/app/constants'
import {
    COMPANY_PLAN_NAME,
    COMPANY_PRICING_FAQS,
    PRICING_FAQS,
    SUBSCRIPTION_PLANS,
} from '@/app/constants/plan'
import CompanyPlanCard from '@/app/components/plan/CompanyPlanCard'
import { usePlanActivation, useStarterBlock } from '@/app/hooks/backend/company-plan.hook'
import { useCollectStatus } from '@/app/hooks/backend/collect-status.hook'
import { cn } from '@/lib/utils'
import StarterPrice from '@/app/components/StarterPrice'
import {
    PLAN_PRIMARY_BUTTON,
    PlanPanel,
    PlanSubtext,
    PlanUnavailable,
} from '@/app/components/plan/PlanCardParts'
import { useAuthContext } from '@/app/context/useAuthContext'
import PricingPlanCard from '@/app/components/PricingPlanCard'
import { ArrowRight, ShieldCheck, Zap } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

const freeFeatures = SUBSCRIPTION_PLANS.FREE.features
const starterFeatures = SUBSCRIPTION_PLANS.STARTER.features

export default function PricingPage() {
    const router = useRouter()
    const { currentUser } = useAuthContext()
    // Signed-out visitors see the Business plan too
    const { enabled: showBusiness } = useCollectStatus()
    const activation = usePlanActivation()
    const starter = useStarterBlock(activation.activating)
    const faqs = showBusiness ? [...PRICING_FAQS, ...COMPANY_PRICING_FAQS] : PRICING_FAQS

    const handleGetStarted = () => {
        if (currentUser) {
            router.push(APP_PATHS.DASHBOARD.SUBSCRIPTION)
            return
        }
        toast.info('You must be logged in to get started.')
        router.push(APP_PATHS.AUTH)
    }

    return (
        <main className="min-h-screen bg-white">
            <div className="mx-0 sm:mx-5 md:mx-8 lg:mx-20 xl:mx-24 2xl:mx-28">
                <div className={cn(
                        'container mx-auto px-4 py-12 lg:py-16',
                        showBusiness ? 'max-w-6xl' : 'max-w-4xl',
                    )}>
                    <header className="mb-10 space-y-4 text-center lg:mb-12">
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl lg:leading-tight">
                            Save time and <span className="text-emerald-600">get paid faster</span>
                        </h1>
                        <p className="mx-auto max-w-lg text-base leading-relaxed text-gray-600">
                            Start free, then upgrade when you need more sends, reminders, and an
                            ad-free workflow.
                        </p>
                    </header>

                    <div
                        className={cn(
                            'mx-auto grid max-w-md gap-6',
                            showBusiness
                                ? 'xl:max-w-none xl:grid-cols-3'
                                : 'md:max-w-none md:grid-cols-2',
                        )}
                    >
                        <PricingPlanCard
                            features={freeFeatures}
                            pricing={
                                <>
                                    <PlanPanel title="Free Plan">
                                        <p className="text-3xl font-bold tracking-tight text-gray-900">
                                            Free forever
                                        </p>
                                    </PlanPanel>
                                    <PlanSubtext>No credit card required</PlanSubtext>
                                    <PlanUnavailable>No subscription</PlanUnavailable>
                                </>
                            }
                        />

                        <PricingPlanCard
                            features={starterFeatures}
                            highlighted
                            firstItemMuted
                            pricing={
                                <>
                                    <PlanPanel
                                        title="Starter Plan"
                                        highlighted
                                        aside={
                                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                                                <Zap className="h-3 w-3" aria-hidden />
                                                Most popular
                                            </span>
                                        }
                                    >
                                        <StarterPrice periodLabel="month" large />
                                    </PlanPanel>
                                    <PlanSubtext>Billed monthly. Cancel anytime.</PlanSubtext>
                                    {starter.blocked ? (
                                        <PlanUnavailable>
                                            {starter.onCompany
                                                ? `Included in your ${COMPANY_PLAN_NAME} plan`
                                                : `Not available while ${COMPANY_PLAN_NAME} is pending`}
                                        </PlanUnavailable>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={handleGetStarted}
                                            className={PLAN_PRIMARY_BUTTON}
                                        >
                                            Get started
                                            <ArrowRight
                                                className="h-4 w-4"
                                                strokeWidth={2.5}
                                                aria-hidden
                                            />
                                        </button>
                                    )}
                                </>
                            }
                            footer={
                                <div className="mt-6 flex items-start gap-2 border-t border-gray-100 pt-4">
                                    <ShieldCheck
                                        className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600"
                                        aria-hidden
                                    />
                                    <p className="text-xs leading-relaxed text-gray-600">
                                        Most popular for freelancers & small teams
                                    </p>
                                </div>
                            }
                        />

                        {showBusiness && <CompanyPlanCard activation={activation} />}
                    </div>

                    <section aria-labelledby="pricing-faq-heading" className="mt-16 lg:mt-20">
                        <h2
                            id="pricing-faq-heading"
                            className="text-xl font-semibold tracking-tight text-gray-900"
                        >
                            Plan questions
                        </h2>
                        <dl className="mt-6 grid gap-x-10 gap-y-6 border-t border-gray-200 pt-6 md:grid-cols-2">
                            {faqs.map((faq) => (
                                <div key={faq.question}>
                                    <dt className="text-sm font-semibold text-gray-900">
                                        {faq.question}
                                    </dt>
                                    <dd className="mt-1.5 text-sm leading-relaxed text-gray-600">
                                        {faq.answer}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                        <p className="mt-8 text-sm text-gray-600">
                            More answers in the{' '}
                            <Link
                                href={APP_PATHS.FAQ}
                                className="font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
                            >
                                FAQ
                            </Link>
                            .
                        </p>
                    </section>
                </div>
            </div>
        </main>
    )
}
