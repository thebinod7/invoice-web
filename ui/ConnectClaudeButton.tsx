'use client'

import { APP_PATHS } from '@/app/constants'
import {
    CLAUDE_BRAND_COLOR,
    CLAUDE_LOGO_PATH,
    CONNECT_CLAUDE_BUTTON_LABEL,
    CONNECT_CLAUDE_UPGRADE_MESSAGE,
} from '@/app/constants/connect-claude'
import { useAuthContext } from '@/app/context/useAuthContext'
import { useCanCollect } from '@/app/hooks/ui/useCanCollect'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

// Round button half over the sidebar's right edge. Paid users go to the Connect to Claude
// page; free users go to the subscription page with a toast saying why.
export default function ConnectClaudeButton({ isActive }: { isActive: boolean }) {
    const router = useRouter()
    const { isLoading, isPremium } = useAuthContext()
    const { canCollect } = useCanCollect()

    const handleClick = () => {
        // The plan is not known yet: sending a paid user to the upgrade page would be wrong
        if (isLoading) return
        if (isPremium) {
            router.push(APP_PATHS.DASHBOARD.CONNECT_CLAUDE)
            return
        }
        // The Toaster lives in the root layout, so the toast survives the navigation
        toast.info(CONNECT_CLAUDE_UPGRADE_MESSAGE)
        router.push(APP_PATHS.DASHBOARD.SUBSCRIPTION)
    }

    return (
        // Tailwind does not scan ui/, so -right-5 is never generated and the button sits on
        // the left. With the longer Collect menu it would cover a link, so set it here.
        <div
            className="absolute -right-5 top-1/2 z-10 -translate-y-1/2"
            style={canCollect ? { right: '-1.25rem' } : undefined}
        >
            {/* Pulse behind the button, so only a ring shows and the logo keeps its white
                background. Stops once the user is on the page, and for reduced motion. */}
            {!isActive && (
                <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 rounded-full opacity-40 animate-ping motion-reduce:animate-none"
                    style={{ backgroundColor: CLAUDE_BRAND_COLOR }}
                />
            )}
            <Tooltip>
                <TooltipTrigger asChild>
                    <button
                        type="button"
                        onClick={handleClick}
                        aria-label={CONNECT_CLAUDE_BUTTON_LABEL}
                        aria-current={isActive ? 'page' : undefined}
                        className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white shadow-lg transition hover:scale-110 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    >
                        {/* Decorative: the button's aria-label names it. SVGs are not optimised by next/image. */}
                        <Image
                            src={CLAUDE_LOGO_PATH}
                            alt=""
                            width={22}
                            height={22}
                            unoptimized
                            className="relative transition-transform group-hover:rotate-12"
                        />
                    </button>
                </TooltipTrigger>
                <TooltipContent side="right">{CONNECT_CLAUDE_BUTTON_LABEL}</TooltipContent>
            </Tooltip>
        </div>
    )
}
