'use client'

// Temporary New Year promo banner. To remove: delete this file and its
// <PromoBanner /> line in app/AppWrapper.tsx.

import { APP_PATHS } from '@/app/constants'
import { useAuthContext } from '@/app/context/useAuthContext'
import { Gift, Sparkles } from 'lucide-react'
import Link from 'next/link'

// Scoped animation styles, kept here so the banner stays a single deletable file.
const giftStyles = `
@keyframes promo-gift-wiggle {
    0%, 60%, 100% { transform: rotate(0) scale(1); }
    65% { transform: rotate(-14deg) scale(1.15); }
    70% { transform: rotate(12deg) scale(1.15); }
    75% { transform: rotate(-8deg) scale(1.1); }
    80% { transform: rotate(6deg) scale(1.05); }
    85% { transform: rotate(0) scale(1); }
}
@keyframes promo-gift-twinkle {
    0%, 100% { opacity: 0; transform: scale(0.4) rotate(0deg); }
    50% { opacity: 1; transform: scale(1) rotate(90deg); }
}
.promo-gift-icon {
    transform-origin: 50% 80%;
    filter: drop-shadow(0 0 3px rgb(16 185 129 / 0.55));
    animation: promo-gift-wiggle 3s ease-in-out infinite;
}
.promo-gift-sparkle {
    animation: promo-gift-twinkle 1.5s ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
    .promo-gift-icon, .promo-gift-sparkle { animation: none; }
    .promo-gift-sparkle { opacity: 1; }
}
`

export default function PromoBanner() {
    const { isPremium, isLoading } = useAuthContext()

    if (isLoading || isPremium) return null

    return (
        <div className="border-b border-emerald-100 bg-emerald-50">
            <style>{giftStyles}</style>
            <p className="mx-auto max-w-7xl px-3 py-2 text-center text-xs leading-snug text-emerald-900 sm:px-4 sm:text-sm">
                <span
                    className="relative mr-2 inline-block align-[-2px] sm:align-[-3px]"
                    aria-hidden
                >
                    <Gift className="promo-gift-icon h-3.5 w-3.5 text-emerald-600 sm:h-4 sm:w-4" />
                    <Sparkles className="promo-gift-sparkle absolute -right-1.5 -top-1.5 h-2.5 w-2.5 text-emerald-500" />
                </span>
                Our New Year gift to you: a special price on Starter
                <span className="hidden sm:inline">, for a limited time</span>.{' '}
                <Link
                    href={APP_PATHS.PRICING}
                    className="whitespace-nowrap font-semibold underline underline-offset-2 hover:text-emerald-700"
                >
                    See your price
                </Link>
            </p>
        </div>
    )
}
