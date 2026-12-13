import { INVOICE_STATUS } from '@/app/constants'
import {
    INVOICE_DATE_LOCALE,
    INVOICE_DISPLAY_STATUS,
    InvoiceDisplayStatus,
    MS_PER_DAY,
} from '@/app/constants/invoice-list'

export interface Invoice {
    _id: string
    currency: string
    tax: number
    discount: number
    subTotal: number
    grandTotal: number
    status: string
    invoiceNumber: string
    receiverDetails: string
    dueDate: string
    paidAt?: string
}

export const getStatusStyles = (status: InvoiceDisplayStatus) => {
    const styles: Record<InvoiceDisplayStatus, { bg: string; text: string; dot: string }> = {
        PAID: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-600' },
        SENT: { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-600' },
        OVERDUE: { bg: 'bg-red-50', text: 'text-red-600', dot: 'bg-red-600' },
        DRAFT: { bg: 'bg-slate-100', text: 'text-slate-600', dot: 'bg-slate-500' },
        CANCELLED: { bg: 'bg-slate-100', text: 'text-slate-500', dot: 'bg-slate-400' },
    }
    return styles[status] ?? styles.DRAFT
}

// Whole UTC days from today to the given date (negative = in the past).
// Due dates are stored as UTC midnight and the backend decides overdue by UTC day.
export const daysUntil = (date: string) => {
    const startOfToday = new Date().setUTCHours(0, 0, 0, 0)
    const target = new Date(date).setUTCHours(0, 0, 0, 0)
    return Math.round((target - startOfToday) / MS_PER_DAY)
}

export const getDisplayStatus = (invoice: Invoice): InvoiceDisplayStatus => {
    switch (invoice.status) {
        case INVOICE_STATUS.PAID:
            return INVOICE_DISPLAY_STATUS.PAID
        case INVOICE_STATUS.CANCELLED:
            return INVOICE_DISPLAY_STATUS.CANCELLED
        case INVOICE_STATUS.SENT:
            return invoice.dueDate && daysUntil(invoice.dueDate) < 0
                ? INVOICE_DISPLAY_STATUS.OVERDUE
                : INVOICE_DISPLAY_STATUS.SENT
        default:
            return INVOICE_DISPLAY_STATUS.DRAFT
    }
}

// "Dec 30, 2025". For due dates: shown in UTC so the day matches the one the user picked.
export const formatShortDate = (date: string) =>
    new Date(date).toLocaleDateString(INVOICE_DATE_LOCALE, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
    })

// "Jan 4"
export const formatMonthDay = (date: string) =>
    new Date(date).toLocaleDateString(INVOICE_DATE_LOCALE, { month: 'short', day: 'numeric' })

// receiverDetails is free text: first line is the client name, the rest is shown as a subtitle.
export const parseReceiver = (receiverDetails = '') => {
    const lines = receiverDetails
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
    const name = lines[0] ?? ''
    const subtitle = lines.slice(1).join(' · ')
    const initials = name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word.charAt(0).toUpperCase())
        .join('')
    return { name, subtitle, initials }
}
