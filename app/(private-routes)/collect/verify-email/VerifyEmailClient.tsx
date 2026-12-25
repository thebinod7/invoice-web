'use client'

import { APP_PATHS } from '@/app/constants'
import { COLLECT_ERROR_CODES, COLLECT_OFF_MESSAGE } from '@/app/constants/collect'
import { getCollectError } from '@/app/helpers/collect-error'
import { useVerifyInvoiceEmail } from '@/app/hooks/backend/company.hook'
import { useCanCollect } from '@/app/hooks/ui/useCanCollect'
import { Button } from '@/components/ui/button'
import { CheckCircle2, Loader2, XCircle } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

const WRONG_ACCOUNT_MESSAGE = 'Sign in with the account that owns the company, then open the link again.'

export default function VerifyEmailClient() {
    const token = useSearchParams().get('token')
    // The layout waits until this is known
    const { canCollect } = useCanCollect()
    const verify = useVerifyInvoiceEmail(token, canCollect)

    const renderResult = () => {
        if (!canCollect) return { ok: false, title: 'Not available', message: COLLECT_OFF_MESSAGE }
        if (!token) {
            return { ok: false, title: 'Invalid link', message: 'Open the link from your verification email.' }
        }
        if (verify.isSuccess) {
            return { ok: true, title: 'Email verified', message: 'Invoices will be sent to this address.' }
        }
        if (!verify.isError) return null

        const { code, message } = getCollectError(verify.error)
        if (code === COLLECT_ERROR_CODES.CONFIRMATION_EXPIRED) {
            return {
                ok: false,
                title: 'Link expired',
                message:
                    'This link has expired, was already used, or belongs to another account. You can send a new one from Company Details.',
            }
        }
        if (code === COLLECT_ERROR_CODES.NOT_FOUND) {
            return { ok: false, title: 'Wrong account', message: WRONG_ACCOUNT_MESSAGE }
        }
        return { ok: false, title: 'Could not verify', message }
    }

    const result = renderResult()

    if (!result) {
        return (
            <div role="status" className="flex flex-col items-center gap-3 px-4 py-20 text-sm text-gray-600">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
                Verifying your email...
            </div>
        )
    }

    const Icon = result.ok ? CheckCircle2 : XCircle

    return (
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-20 text-center">
            <Icon className={`h-10 w-10 ${result.ok ? 'text-emerald-600' : 'text-red-600'}`} aria-hidden />
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{result.title}</h1>
            <p className="text-sm leading-relaxed text-gray-600">{result.message}</p>
            {canCollect && (
                <Button asChild variant="outline">
                    <Link href={APP_PATHS.COLLECT.COMPANY}>Go to Company Details</Link>
                </Button>
            )}
        </div>
    )
}
