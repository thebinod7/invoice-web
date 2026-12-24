'use client'

import { COLLECT_ERROR_CODES, LINK_NOT_FOUND_MESSAGE } from '@/app/constants/collect'
import { getCollectError } from '@/app/helpers/collect-error'
import { SubmitResult, usePublicRequest } from '@/app/hooks/backend/public-submission.hook'
import { Button } from '@/components/ui/button'
import { Link2Off, PauseCircle, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import Loading from '../../components/Loading'
import Notice from '../../components/Notice'
import SentView from '../../components/SentView'
import CheckEmailView from './CheckEmailView'
import SubmitInvoiceForm, { SubmittedState } from './SubmitInvoiceForm'

export default function RequestClient({ slug }: { slug: string }) {
    const { data, error, isLoading, refetch } = usePublicRequest(slug)
    const [submitted, setSubmitted] = useState<SubmittedState | null>(null)
    const [closedMessage, setClosedMessage] = useState<string | null>(null)

    if (isLoading) return <Loading />

    if (!data) {
        // One message for unknown and replaced links
        if (getCollectError(error).code === COLLECT_ERROR_CODES.NOT_FOUND) {
            return <Notice icon={Link2Off} title="Link not found" message={LINK_NOT_FOUND_MESSAGE} />
        }
        return (
            <Notice icon={TriangleAlert} title="Could not load" message={getCollectError(error).message}>
                <Button variant="outline" onClick={() => refetch()}>
                    Try again
                </Button>
            </Notice>
        )
    }

    const notAccepting = closedMessage ?? (data.accepting === false ? data.message : null)
    // Only the server's message: the freelancer must not learn about plans or trials
    if (notAccepting || data.accepting === false) {
        return <Notice icon={PauseCircle} title="Not accepting invoices" message={notAccepting ?? ''} />
    }

    if (submitted) {
        const result: SubmitResult = submitted.result
        return result.status === 'delivered' ? (
            <SentView invoice={result} />
        ) : (
            <CheckEmailView
                submissionId={result.submissionId}
                email={submitted.email}
                onStartAgain={() => setSubmitted(null)}
            />
        )
    }

    return (
        <SubmitInvoiceForm
            slug={slug}
            company={data.company}
            today={data.today}
            onSubmitted={setSubmitted}
            onNotAccepting={setClosedMessage}
        />
    )
}
