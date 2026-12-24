import { APP_PATHS } from '@/app/constants'
import { getPdfUrl, SentInvoice } from '@/app/hooks/backend/public-submission.hook'
import { Button } from '@/components/ui/button'
import { CheckCircle2, Download } from 'lucide-react'
import Notice from './Notice'

export default function SentView({ invoice }: { invoice: SentInvoice }) {
    return (
        <Notice
            icon={CheckCircle2}
            title="Invoice sent"
            message={`Invoice ${invoice.invoiceNumber} was delivered. We also emailed you a copy.`}
        >
            <Button asChild className="bg-emerald-600 text-white hover:bg-emerald-700">
                <a href={getPdfUrl(invoice.pdfToken)}>
                    <Download />
                    Download PDF
                </a>
            </Button>
            <p className="mt-6 text-sm text-gray-600">
                Want to keep track of your invoices?{' '}
                <a href={APP_PATHS.SIGNUP} className="font-medium text-emerald-700 underline">
                    Create a free account
                </a>
            </p>
        </Notice>
    )
}
