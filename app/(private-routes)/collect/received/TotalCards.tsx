import { formatMinor } from '@/app/helpers/money'
import { ReceivedSummary } from '@/app/hooks/backend/received.hook'
import { Card } from '@/components/ui/card'

const TOTALS = [
    { key: 'toPayMinor', label: 'To pay' },
    { key: 'dueIn7DaysMinor', label: 'Due in 7 days' },
    { key: 'overdueMinor', label: 'Overdue' },
    { key: 'paidThisMonthMinor', label: 'Paid this month' },
] as const

// One set of cards per currency: amounts in different currencies are never added
export default function TotalCards({ totals }: { totals: ReceivedSummary['totals'] }) {
    return totals.map((total) => (
        <section key={total.currency} aria-label={`${total.currency} totals`}>
            {totals.length > 1 && (
                <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
                    {total.currency}
                </h2>
            )}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {TOTALS.map(({ key, label }) => (
                    <Card key={key} className="min-w-0 p-4">
                        <p className="text-xs text-gray-500">{label}</p>
                        <p className="mt-1 break-words text-lg font-semibold text-gray-900">
                            {formatMinor(total[key], total.currency)}
                        </p>
                    </Card>
                ))}
            </div>
        </section>
    ))
}
