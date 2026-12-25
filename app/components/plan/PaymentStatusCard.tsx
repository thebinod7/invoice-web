import { APP_PATHS } from '@/app/constants'
import Link from 'next/link'
import type { ReactNode } from 'react'

export const STATUS_PRIMARY_ACTION =
    'block w-full rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700'
export const STATUS_SECONDARY_ACTION =
    'block w-full rounded-lg border border-emerald-300 px-4 py-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50'

// Card on the page the payment provider returns to
export default function PaymentStatusCard({
    icon,
    title,
    message,
    children,
}: {
    icon: ReactNode
    title: string
    message: ReactNode
    children?: ReactNode
}) {
    return (
        <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-emerald-50 to-emerald-100 p-4">
            <div className="w-full max-w-md rounded-lg border border-emerald-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    {icon}
                </div>
                <h1 className="text-2xl font-semibold text-emerald-950" role="status">
                    {title}
                </h1>
                <p className="mt-2 text-sm text-emerald-700">{message}</p>
                <div className="mt-6 space-y-3">{children}</div>
                <p className="mt-4 text-sm text-emerald-600">
                    Need help?{' '}
                    <Link href={APP_PATHS.CONTACT} className="underline">
                        Contact support
                    </Link>
                </p>
            </div>
        </main>
    )
}
