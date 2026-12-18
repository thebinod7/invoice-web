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
                    !feature.enabled && 'opacity-40 grayscale',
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
        <ul className="divide-y divide-gray-100">
            {items.map((feature, i) => {
                const standout = feature.isClaude && feature.enabled
                return (
                    <li
                        key={feature.text}
                        className={cn(
                            'flex items-start gap-2.5 py-2.5 first:pt-0 last:pb-0',
                            // Tinted row; the padding keeps the text lined up with the other rows
                            standout &&
                                '-mx-2 rounded-lg border-0 bg-emerald-50 px-2 first:pt-2.5 last:pb-2.5',
                        )}
                    >
                        <FeatureIcon feature={feature} checkClassName={checkClassName} />
                        <span
                            className={cn(
                                'flex-1 text-sm leading-relaxed',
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
                            <span className="mt-0.5 flex-shrink-0 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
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
    title: string
    pricing: ReactNode
    features: readonly PlanFeature[]
    highlighted?: boolean
    badge?: ReactNode
    firstItemMuted?: boolean
    footer?: ReactNode
    className?: string
}

export default function PricingPlanCard({
    title,
    pricing,
    features,
    highlighted = false,
    badge,
    firstItemMuted,
    footer,
    className,
}: PricingPlanCardProps) {
    return (
        <section
            className={cn(
                'flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm sm:p-6',
                highlighted
                    ? 'relative border-2 border-emerald-500 pt-7 sm:pt-8'
                    : 'border border-gray-200 transition-colors hover:border-gray-300',
                className,
            )}
        >
            {badge}

            <div className="mb-5 space-y-1">
                <h2 className="text-xl font-semibold tracking-tight text-gray-900">{title}</h2>
            </div>

            <div className="mb-6 min-h-[8.75rem] rounded-xl border border-gray-100 bg-gray-50/80 p-4">
                {pricing}
            </div>

            <div className="flex-1">
                <FeatureList
                    items={features}
                    checkClassName="text-emerald-600"
                    textClassName="text-gray-900"
                    firstItemMuted={firstItemMuted}
                />
            </div>

            {footer}
        </section>
    )
}
