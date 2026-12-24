'use client'

import { REQUEST_LINK_STATUS } from '@/app/constants/collect'
import { getCollectError } from '@/app/helpers/collect-error'
import { Company, useReplaceLink, useSetLinkStatus } from '@/app/hooks/backend/company.hook'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { useState } from 'react'
import { toast } from 'sonner'
import RequestLinkField from '../components/RequestLinkField'

const showError = (error: unknown) => toast.error(getCollectError(error).message)

export default function RequestLinkCard({ company }: { company: Company }) {
    const setLinkStatus = useSetLinkStatus()
    const replaceLink = useReplaceLink()
    const [confirmReplace, setConfirmReplace] = useState(false)

    const link = company.requestLink
    if (!link) return null

    const isPaused = link.status === REQUEST_LINK_STATUS.PAUSED
    const isBusy = setLinkStatus.isPending || replaceLink.isPending

    const handleToggle = () =>
        setLinkStatus.mutate(isPaused ? REQUEST_LINK_STATUS.ACTIVE : REQUEST_LINK_STATUS.PAUSED, {
            onSuccess: () => toast.success(isPaused ? 'Link resumed' : 'Link paused'),
            onError: showError,
        })

    const handleReplace = () =>
        replaceLink.mutate(undefined, {
            onSuccess: () => toast.success('New link created'),
            onError: showError,
        })

    return (
        <Card className="p-4 md:p-6">
            <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-gray-900">Request link</h2>
                <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        company.accepting ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'
                    }`}
                >
                    {isPaused ? 'Paused' : company.accepting ? 'Accepting invoices' : 'Not accepting'}
                </span>
            </div>
            <p className="mt-1 text-sm text-gray-600">
                Send this link to your freelancers so they can submit invoices to you.
            </p>

            <div className="mt-3">
                <RequestLinkField companyId={company.id} url={link.url} />
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" disabled={isBusy} onClick={handleToggle}>
                    {isPaused ? 'Resume link' : 'Pause link'}
                </Button>
                <Button variant="outline" size="sm" disabled={isBusy} onClick={() => setConfirmReplace(true)}>
                    Replace link
                </Button>
            </div>

            <ConfirmDialog
                open={confirmReplace}
                onOpenChange={setConfirmReplace}
                title="Replace request link?"
                message="The old link stops working, and unconfirmed invoices sent through it can't be confirmed."
                confirmLabel="Replace link"
                destructive
                handleConfirm={handleReplace}
            />
        </Card>
    )
}
