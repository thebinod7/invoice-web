import { INVOICE_STATUS } from '@/app/constants'

// Display statuses for the My Invoices list. OVERDUE is derived on the client
// (a SENT invoice whose due date has passed); the API has no such status.
export const INVOICE_DISPLAY_STATUS = {
    DRAFT: 'DRAFT',
    SENT: 'SENT',
    OVERDUE: 'OVERDUE',
    PAID: 'PAID',
    CANCELLED: 'CANCELLED',
} as const

export type InvoiceDisplayStatus =
    (typeof INVOICE_DISPLAY_STATUS)[keyof typeof INVOICE_DISPLAY_STATUS]

export const INVOICE_DISPLAY_STATUS_LABEL: Record<InvoiceDisplayStatus, string> = {
    DRAFT: 'Draft',
    SENT: 'Sent',
    OVERDUE: 'Overdue',
    PAID: 'Paid',
    CANCELLED: 'Cancelled',
}

export const INVOICE_TAB_KEYS = {
    ALL: 'ALL',
    DRAFT: 'DRAFT',
    SENT: 'SENT',
    OVERDUE: 'OVERDUE',
    PAID: 'PAID',
} as const

export type InvoiceTabKey = (typeof INVOICE_TAB_KEYS)[keyof typeof INVOICE_TAB_KEYS]

// apiStatus is what gets sent to the backend; overdueOnly narrows the result
// client-side since the API has no OVERDUE status.
export const INVOICE_TABS: {
    key: InvoiceTabKey
    label: string
    apiStatus: string
    overdueOnly?: boolean
}[] = [
    { key: INVOICE_TAB_KEYS.ALL, label: 'All', apiStatus: '' },
    { key: INVOICE_TAB_KEYS.DRAFT, label: 'Draft', apiStatus: INVOICE_STATUS.CREATED },
    { key: INVOICE_TAB_KEYS.SENT, label: 'Sent', apiStatus: INVOICE_STATUS.SENT },
    {
        key: INVOICE_TAB_KEYS.OVERDUE,
        label: 'Overdue',
        apiStatus: INVOICE_STATUS.SENT,
        overdueOnly: true,
    },
    { key: INVOICE_TAB_KEYS.PAID, label: 'Paid', apiStatus: INVOICE_STATUS.PAID },
]

export const INVOICE_SEARCH_SHORTCUT_KEY = '/'
export const INVOICE_DATE_LOCALE = 'en-US'
export const MS_PER_DAY = 24 * 60 * 60 * 1000

// ---- Sample data (UI placeholders until the API provides these) ----

export const SAMPLE_INVOICE_TAB_COUNTS: Record<InvoiceTabKey, number> = {
    ALL: 6,
    DRAFT: 1,
    SENT: 1,
    OVERDUE: 2,
    PAID: 2,
}

export const SAMPLE_INVOICE_SUMMARY = {
    outstanding: { amount: 173879.46, count: 3 },
    overdue: { amount: 170249.46, count: 2, oldestDays: 348 },
    paid: { amount: 2262.9, count: 2 },
}

// Used as the "Paid <date>" value when an invoice has no paidAt from the API.
export const SAMPLE_PAID_AT = '2026-01-04'

// Keyboard shortcuts available while an invoice's ⋯ menu is open.
// `key` is matched case-insensitively against KeyboardEvent.key; `hint` is what the menu shows.
export const INVOICE_MENU_SHORTCUTS = {
    VIEW: { key: 'Enter', hint: '↵' },
    EDIT: { key: 'e', hint: 'E' },
    MARK_AS_PAID: { key: 'p', hint: 'P' },
    DOWNLOAD_PDF: { key: 'd', hint: 'D' },
} as const
