'use client'

import {
    COLLECT_ERROR_CODES,
    CONFIRMATION_EXPIRED_MESSAGE,
    SUBMISSION_STATUS,
} from '@/app/constants/collect'
import { getCollectError } from '@/app/helpers/collect-error'
import {
    getPdfUrl,
    useConfirmSubmission,
    useSubmissionPreview,
} from '@/app/hooks/backend/public-submission.hook'
import { Button } from '@/components/ui/button'
import { CheckCircle2, Copy, Download, PauseCircle, TimerOff, TriangleAlert } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import Loading from '../components/Loading'
import Notice from '../components/Notice'
import SentView from '../components/SentView'
import InvoiceSummary from './InvoiceSummary'

// Errors after which pressing the button again cannot help
function FinalError({ error }: { error: unknown }) {
    const { code, message } = getCollectError(error)

    if (code === COLLECT_ERROR_CODES.CONFIRMATION_EXPIRED) {
        return <Notice icon={TimerOff} title="Link expired" message={CONFIRMATION_EXPIRED_MESSAGE} />
    }
    if (code === COLLECT_ERROR_CODES.DUPLICATE_INVOICE) {
        return <Notice icon={Copy} title="Already received" message={message} />
    }
    if (code === COLLECT_ERROR_CODES.NOT_ACCEPTING) {
        return <Notice icon={PauseCircle} title="Not accepting invoices" message={message} />
    }
    return null
}

const FINAL_ERRORS: string[] = [
    COLLECT_ERROR_CODES.CONFIRMATION_EXPIRED,
    COLLECT_ERROR_CODES.DUPLICATE_INVOICE,
    COLLECT_ERROR_CODES.NOT_ACCEPTING,
]

export default function ConfirmClient() {
    const token = useSearchParams().get('token')
    const preview = useSubmissionPreview(token)
    const confirm = useConfirmSubmission()

    if (!token) {
        return <Notice icon={TimerOff} title="Invalid link" message="Open the link from your email." />
    }
    if (preview.isLoading) return <Loading />

    if (!preview.data) {
        const { code, message } = getCollectError(preview.error)
        if (code && FINAL_ERRORS.includes(code)) return <FinalError error={preview.error} />
        return (
            <Notice icon={TriangleAlert} title="Could not load" message={message}>
                <Button variant="outline" onClick={() => preview.refetch()}>
                    Try again
                </Button>
            </Notice>
        )
    }

    const onError = (error: unknown) => toast.error(getCollectError(error).message)

    if (preview.data.status === SUBMISSION_STATUS.DELIVERED) {
        // Confirming again is safe: it returns the same invoice and a fresh PDF token
        const handleDownload = () =>
            confirm.mutate(token, {
                onSuccess: ({ pdfToken }) => window.location.assign(getPdfUrl(pdfToken)),
                onError,
            })

        return (
            <Notice
                icon={CheckCircle2}
                title="Already sent"
                message={`Invoice ${preview.data.invoiceNumber} was already delivered.`}
            >
                <Button variant="outline" disabled={confirm.isPending} onClick={handleDownload}>
                    <Download />
                    Download PDF
                </Button>
            </Notice>
        )
    }

    if (confirm.data) return <SentView invoice={confirm.data} />

    if (confirm.isError && FINAL_ERRORS.includes(getCollectError(confirm.error).code ?? '')) {
        return <FinalError error={confirm.error} />
    }

    return (
        <div className="ph-no-capture space-y-4">
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
                Check and confirm your invoice
            </h1>
            <p className="text-sm text-gray-600">
                It is not sent until you press the button below.
            </p>
            <InvoiceSummary invoice={preview.data} />
            <Button
                className="h-11 w-full bg-emerald-600 text-white hover:bg-emerald-700"
                disabled={confirm.isPending}
                onClick={() => confirm.mutate(token, { onError })}
            >
                {confirm.isPending ? 'Sending...' : 'Confirm and send'}
            </Button>
        </div>
    )
}
