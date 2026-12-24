import { formatDay } from '@/app/helpers/collect-date'
import { formatMinor } from '@/app/helpers/money'
import { SubmissionPreview } from '@/app/hooks/backend/public-submission.hook'
import { Card } from '@/components/ui/card'

type Invoice = Extract<SubmissionPreview, { companyName: string }>

function Row({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="flex justify-between gap-4">
            <dt className="text-gray-500">{label}</dt>
            <dd className="min-w-0 whitespace-pre-line break-words text-right text-gray-900">{value}</dd>
        </div>
    )
}

export default function InvoiceSummary({ invoice }: { invoice: Invoice }) {
    const money = (minor: number) => formatMinor(minor, invoice.currency)
    const { freelancer } = invoice

    return (
        <Card className="space-y-4 p-4 text-sm md:p-6">
            <dl className="space-y-2">
                <Row label="To" value={invoice.companyName} />
                <Row label="From" value={`${freelancer.name}\n${freelancer.email}`} />
                {freelancer.address && <Row label="Your address" value={freelancer.address} />}
                {freelancer.taxId && <Row label="Your tax ID" value={freelancer.taxId} />}
                <Row label="Invoice number" value={invoice.invoiceNumber} />
                <Row label="Issue date" value={formatDay(invoice.issueDate)} />
                <Row label="Due date" value={formatDay(invoice.dueDate)} />
                {invoice.poNumber && <Row label="PO number" value={invoice.poNumber} />}
                <Row label="Pay to" value={invoice.paymentDetailsMasked} />
            </dl>

            <ul className="space-y-2 border-t border-gray-200 pt-3">
                {invoice.lineItems.map((line, index) => (
                    <li key={index} className="flex justify-between gap-4">
                        <span className="min-w-0 break-words text-gray-900">
                            {line.description}
                            <span className="block text-gray-500">
                                {line.quantity} × {money(line.unitPriceMinor)}
                            </span>
                        </span>
                        <span className="text-gray-900">{money(line.rowTotalMinor)}</span>
                    </li>
                ))}
            </ul>

            <dl className="space-y-1 border-t border-gray-200 pt-3">
                <Row label="Subtotal" value={money(invoice.subTotalMinor)} />
                <Row label={`Discount (${invoice.discountPercent}%)`} value={`-${money(invoice.discountMinor)}`} />
                <Row label={`Tax (${invoice.taxPercent}%)`} value={money(invoice.taxMinor)} />
                <div className="flex justify-between text-base font-semibold text-gray-900">
                    <dt>Total</dt>
                    <dd>{money(invoice.grandTotalMinor)}</dd>
                </div>
            </dl>

            {invoice.notes && (
                <p className="whitespace-pre-line border-t border-gray-200 pt-3 text-gray-600">{invoice.notes}</p>
            )}
        </Card>
    )
}
