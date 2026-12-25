import { CLAUDE_LOGO_PATH, NEW_FEATURE_BADGE } from '@/app/constants/connect-claude'
import type { PlanFeature } from '@/app/constants/plan'
import { cn } from '@/lib/utils'
import { Check, X } from 'lucide-react'
import Image from 'next/image'
import type { ReactNode } from 'react'

function FeatureIcon({
    feature,
    checkClassName,
}: {
    feature: PlanFeature
    checkClassName: string
}) {
    if (feature.isClaude) {
        return (
            // Decorative: the text names the feature. SVGs are not optimised by next/image.
            <Image
                src={CLAUDE_LOGO_PATH}
                alt=""
                width={16}
                height={16}
                unoptimized
                className={cn(
                    'mt-0.5 h-4 w-4 flex-shrink-0',
                    feature.enabled ? 'mt-0' : 'opacity-40 grayscale',
                )}
            />
        )
    }
    if (!feature.enabled) {
        return (
            <X
                className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-300"
                strokeWidth={2.5}
                aria-hidden
            />
        )
    }
    return (
        <Check
            className={`mt-0.5 h-4 w-4 flex-shrink-0 ${checkClassName}`}
            strokeWidth={2.5}
            aria-hidden
        />
    )
}

function FeatureList({
    items,
    checkClassName,
    textClassName,
    firstItemMuted,
}: {
    items: readonly PlanFeature[]
    checkClassName: string
    textClassName: string
    firstItemMuted?: boolean
}) {
    return (
        <ul className="space-y-1">
            {items.map((feature, i) => {
                const standout = feature.isClaude && feature.enabled
                return (
                    <li
                        key={feature.text}
                        className={cn(
                            'flex items-start gap-3 py-1.5',
                            // Tinted row; the padding keeps the text lined up with the other rows
                            standout &&
                                '-mx-3 items-center rounded-xl bg-emerald-50 px-3 py-2.5',
                        )}
                    >
                        <FeatureIcon feature={feature} checkClassName={checkClassName} />
                        <span
                            className={cn(
                                'flex-1 text-balance text-sm leading-relaxed',
                                !feature.enabled
                                    ? 'text-gray-400 line-through'
                                    : firstItemMuted && i === 0
                                      ? 'italic text-gray-500'
                                      : textClassName,
                                standout && 'font-semibold',
                            )}
                        >
                            {feature.text}
                            {!feature.enabled && <span className="sr-only"> (not included)</span>}
                        </span>
                        {standout && (
                            <span className="flex-shrink-0 rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-semibold text-white">
                                {NEW_FEATURE_BADGE}
                            </span>
                        )}
                    </li>
                )
            })}
        </ul>
    )
}

type PricingPlanCardProps = {
    /** Top section: a PlanPanel, then the plan's note and action */
    pricing: ReactNode
    features: readonly PlanFeature[]
    highlighted?: boolean
    firstItemMuted?: boolean
    footer?: ReactNode
    className?: string
}

export default function PricingPlanCard({
    pricing,
    features,
    highlighted = false,
    firstItemMuted,
    footer,
    className,
}: PricingPlanCardProps) {
    return (
        <section
            className={cn(
                'flex h-full min-w-0 flex-col rounded-3xl border bg-white',
                highlighted
                    ? 'border-emerald-200 shadow-xl shadow-emerald-900/10'
                    : 'border-gray-100 shadow-sm',
                className,
            )}
        >
            <div className="space-y-3 rounded-3xl bg-white p-3 shadow-md shadow-gray-900/5">
                {pricing}
            </div>

            <div className="flex flex-1 flex-col px-6 py-6">
                <div className="flex-1">
                    <FeatureList
                        items={features}
                        checkClassName="text-emerald-600"
                        textClassName="text-gray-900"
                        firstItemMuted={firstItemMuted}
                    />
                </div>

                {footer}
            </div>
        </section>
    )
}
