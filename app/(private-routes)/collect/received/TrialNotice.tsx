import { COMPANY_PLAN_NAME } from '@/app/constants/plan'
import { APP_PATHS } from '@/app/constants'
import { Company } from '@/app/hooks/backend/company.hook'
import Link from 'next/link'

export default function TrialNotice({ company }: { company: Company }) {
    const { trial, plan } = company
    if (plan.companyAccess) return null

    const isUsedUp = trial.remaining === 0

    return (
        <div
            role="status"
            className={`rounded-lg border p-4 text-sm ${
                isUsedUp ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-gray-200 bg-white text-gray-700'
            }`}
        >
            <p className="font-medium">
                {Math.min(trial.used, trial.size)} of {trial.size} free invoices used
            </p>
            {isUsedUp && (
                <p className="mt-1">
                    Your request link is not accepting new invoices. Everything you have received stays
                    here to view and download.{' '}
                    <Link href={APP_PATHS.DASHBOARD.SUBSCRIPTION} className="font-medium underline">
                        See the {COMPANY_PLAN_NAME} plan
                    </Link>
                </p>
            )}
        </div>
    )
}
