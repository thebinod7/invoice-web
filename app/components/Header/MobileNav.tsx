'use client'

import { HEADER_NAV_LINKS } from '@/app/constants'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Menu } from 'lucide-react'
import Link from 'next/link'

// Below the sm breakpoint the inline header nav is hidden; this menu keeps those links reachable.
export default function MobileNav() {
    return (
        <div className="sm:hidden">
            <DropdownMenu>
                <DropdownMenuTrigger
                    aria-label="Open menu"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-gray-700 transition-colors hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                    <Menu className="h-5 w-5" aria-hidden />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                    {HEADER_NAV_LINKS.map((item) => (
                        <DropdownMenuItem key={item.href} asChild>
                            <Link href={item.href} className="text-sm font-medium text-gray-700">
                                {item.label}
                            </Link>
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}
