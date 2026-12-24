'use client'

import { getCollectError } from '@/app/helpers/collect-error'
import { Company, useResendVerification, useUpdateCompany } from '@/app/hooks/backend/company.hook'
import { Button } from '@/components/ui/button'
import { MailWarning } from 'lucide-react'
import { toast } from 'sonner'

const showError = (error: unknown) => toast.error(getCollectError(error).message)

// Shown while an invoice email is waiting to be verified
export default function EmailStatusCard({ company }: { company: Company }) {
    const resend = useResendVerification()
    const updateCompany = useUpdateCompany()

    const { invoiceEmail, pendingInvoiceEmail, invoiceEmailVerified } = company
    if (invoiceEmailVerified && !pendingInvoiceEmail) return null

    const handleResend = () =>
        resend.mutate(undefined, {
            onSuccess: ({ sent }) =>
                sent ? toast.success('Verification email sent') : toast.info('Nothing to verify'),
            onError: showError,
        })

    // Saving the address still in use drops the pending change
    const handleCancelChange = () =>
        updateCompany.mutate(
            { invoiceEmail },
            { onSuccess: () => toast.success('Email change cancelled'), onError: showError },
        )

    return (
        <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <MailWarning className="h-5 w-5 shrink-0" aria-hidden />
            <div className="min-w-0 space-y-2 break-words">
                <p>
                    {pendingInvoiceEmail ? (
                        <>
                            We sent a verification link to <strong>{pendingInvoiceEmail}</strong>.
                            Invoices still go to <strong>{invoiceEmail}</strong> until you verify it.
                        </>
                    ) : (
                        <>
                            We sent a verification link to <strong>{invoiceEmail}</strong>. Your request
                            link accepts nothing until you verify it.
                        </>
                    )}{' '}
                    Open it while signed in to this account. The link lasts 72 hours.
                </p>
                <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" disabled={resend.isPending} onClick={handleResend}>
                        Resend email
                    </Button>
                    {pendingInvoiceEmail && (
                        <Button
                            variant="ghost"
                            size="sm"
                            disabled={updateCompany.isPending}
                            onClick={handleCancelChange}
                        >
                            Cancel change
                        </Button>
                    )}
                </div>
            </div>
        </div>
    )
}
