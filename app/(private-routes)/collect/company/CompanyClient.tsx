'use client'

import { NOT_ACCEPTING_BANNERS, NOT_ACCEPTING_REASONS } from '@/app/constants/collect'
import { getCollectError } from '@/app/helpers/collect-error'
import { useCompanyQuery } from '@/app/hooks/backend/company.hook'
import { Button } from '@/components/ui/button'
import { PageSpinner } from '@/ui/PageSpinner'
import CompanyForm from './CompanyForm'
import EmailStatusCard from './EmailStatusCard'
import RequestLinkCard from './RequestLinkCard'

const NOT_FOUND_STATUS = 404

export default function CompanyClient() {
    const { data: company, error, isLoading, refetch } = useCompanyQuery()

    if (isLoading) return <PageSpinner />

    // Data from an earlier load stays on screen if a background refetch fails
    if (company === undefined) {
        const isOff = getCollectError(error).status === NOT_FOUND_STATUS
        return (
            <div className="space-y-3 px-4 py-10 text-center text-sm text-gray-600">
                <p>{isOff ? 'Collect Invoices is not available right now.' : 'Could not load your company.'}</p>
                {!isOff && (
                    <Button variant="outline" size="sm" onClick={() => refetch()}>
                        Try again
                    </Button>
                )}
            </div>
        )
    }

    const reason = company?.notAcceptingReason
    // The email card below already explains an unverified email
    const banner =
        reason && reason !== NOT_ACCEPTING_REASONS.EMAIL_UNVERIFIED ? NOT_ACCEPTING_BANNERS[reason] : null

    return (
        <div className="mx-auto w-full max-w-2xl space-y-4 px-4 py-6 md:py-10">
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Company Details</h1>
            {company && (
                <>
                    {banner && (
                        <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                            {banner}
                        </p>
                    )}
                    <EmailStatusCard company={company} />
                    <RequestLinkCard company={company} />
                </>
            )}
            <CompanyForm company={company} />
        </div>
    )
}
