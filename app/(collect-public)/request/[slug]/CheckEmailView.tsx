'use client'

import { COLLECT_ERROR_CODES, CONFIRMATION_LINK_HOURS } from '@/app/constants/collect'
import { getCollectError } from '@/app/helpers/collect-error'
import { useResendConfirmation } from '@/app/hooks/backend/public-submission.hook'
import { Button } from '@/components/ui/button'
import { MailCheck } from 'lucide-react'
import { toast } from 'sonner'
import Notice from '../../components/Notice'

export default function CheckEmailView({
    submissionId,
    email,
    onStartAgain,
}: {
    submissionId: string
    email: string
    onStartAgain: () => void
}) {
    const resend = useResendConfirmation()
    const isExpired =
        resend.isError &&
        getCollectError(resend.error).code === COLLECT_ERROR_CODES.CONFIRMATION_EXPIRED

    const handleResend = () =>
        resend.mutate(submissionId, {
            onSuccess: () => toast.success('Email sent again. Use the newest link.'),
            onError: (error) => toast.error(getCollectError(error).message),
        })

    return (
        <Notice
            icon={MailCheck}
            title="Check your email"
            message={`Your invoice is not sent yet. Open the link we emailed to ${email} and confirm it. The link lasts ${CONFIRMATION_LINK_HOURS} hours.`}
        >
            {isExpired ? (
                <Button variant="outline" onClick={onStartAgain}>
                    Submit again
                </Button>
            ) : (
                <Button variant="outline" disabled={resend.isPending} onClick={handleResend}>
                    Resend email
                </Button>
            )}
        </Notice>
    )
}
