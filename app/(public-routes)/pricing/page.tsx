'use client'

import { APP_PATHS } from '@/app/constants'
import { COMPANY_PRICING_FAQS, PRICING_FAQS, SUBSCRIPTION_PLANS } from '@/app/constants/plan'
import CompanyPlanCard from '@/app/components/plan/CompanyPlanCard'
import { usePlanActivation, useStarterBlock } from '@/app/hooks/backend/company-plan.hook'
import { useCanCollect } from '@/app/hooks/ui/useCanCollect'
import { cn } from '@/lib/utils'
import StarterPrice from '@/app/components/StarterPrice'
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
    // The Company plan is shown only to signed-in users who have Collect Invoices
    const canCollect = useCanCollect()
    const activation = usePlanActivation()
    const starter = useStarterBlock(activation.activating)
    const faqs = canCollect ? [...PRICING_FAQS, ...COMPANY_PRICING_FAQS] : PRICING_FAQS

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
                        canCollect ? 'max-w-6xl' : 'max-w-4xl',
                    )}>
                    <header className="mb-10 space-y-4 text-center lg:mb-12">
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                            Pricing
                        </p>
                        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                            Simple & Secure · No hidden fees
                        </span>
                        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl lg:leading-tight">
                            Save time and <span className="text-emerald-600">get paid faster</span>
                        </h1>
                        <p className="mx-auto max-w-lg text-sm leading-relaxed text-gray-600">
                            Start free, then upgrade when you need more sends, reminders, and an
                            ad-free workflow.
                        </p>
                    </header>

                    <div className={cn(
                            'grid gap-5 md:gap-6',
                            canCollect ? 'lg:grid-cols-3' : 'md:grid-cols-2',
                        )}>
                        <PricingPlanCard
                            title="Free Plan"
                            features={freeFeatures}
                            pricing={
                                <>
                                    <p className="text-base font-semibold text-gray-900">
                                        Free forever
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        No credit card required
                                    </p>
                                    <p className="mt-4 rounded-lg border border-gray-200 bg-white py-2.5 text-center text-xs font-semibold text-gray-500">
                                        No subscription
                                    </p>
                                </>
                            }
                        />

                        <PricingPlanCard
                            title="Starter Plan"
                            features={starterFeatures}
                            highlighted
                            firstItemMuted
                            badge={
                                <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2">
                                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 shadow-sm">
                                        <Zap className="h-3 w-3" aria-hidden />
                                        Most popular
                                    </span>
                                </div>
                            }
                            pricing={
                                <>
                                    <StarterPrice periodLabel="month" />
                                    {starter.blocked ? (
                                        <p className="mt-4 rounded-lg border border-gray-200 bg-white py-2.5 text-center text-xs font-semibold text-gray-500">
                                            {starter.onCompany
                                                ? 'Included in your Company plan'
                                                : 'Not available while Company is pending'}
                                        </p>
                                    ) : (
                                        <>
                                        <button
                                            type="button"
                                            onClick={handleGetStarted}
                                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                                        >
                                            Get started
                                            <ArrowRight
                                                className="h-4 w-4"
                                                strokeWidth={2.5}
                                                aria-hidden
                                            />
                                        </button>
                                        <p className="mt-2 text-center text-xs text-gray-500">
                                            Billed monthly. Cancel anytime.
                                        </p>
                                        </>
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

                        {canCollect && <CompanyPlanCard activation={activation} />}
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
