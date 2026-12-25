// Collect Invoices. Values mirror the backend (src/constants/collect.ts there).

import { APP_PATHS } from '.'

// How long the answer to "is Collect switched on?" is reused
export const COLLECT_STATUS_STALE_MINUTES = 5
export const COLLECT_OFF_MESSAGE = 'Collect Invoices is not available right now.'

// Company setup opened from the plan card goes back to the plan afterwards. The value is
// a fixed word, never a URL, so the link can't redirect anywhere else.
export const COMPANY_NEXT_PARAM = 'next'
export const COMPANY_NEXT_PLAN = 'plan'
export const COMPANY_SETUP_FOR_PLAN_PATH = `${APP_PATHS.COLLECT.COMPANY}?${COMPANY_NEXT_PARAM}=${COMPANY_NEXT_PLAN}`

// Returned as result.code on Collect errors
export const COLLECT_ERROR_CODES = {
    NOT_FOUND: 'not_found',
    COMPANY_EXISTS: 'company_exists',
    DUPLICATE_INVOICE: 'duplicate_invoice',
    NOT_ACCEPTING: 'not_accepting_invoices',
    CONFIRMATION_EXPIRED: 'confirmation_expired',
    VALIDATION_FAILED: 'validation_failed',
    RATE_LIMITED: 'rate_limited',
    EXPORT_EMPTY: 'export_empty',
    EXPORT_TOO_LARGE: 'export_too_large',
    PLAN_CONFLICT: 'plan_conflict',
    FOUNDING_OFFER_UNAVAILABLE: 'founding_offer_unavailable',
    BILLING_UNAVAILABLE: 'billing_unavailable',
} as const

export type CollectErrorCode = (typeof COLLECT_ERROR_CODES)[keyof typeof COLLECT_ERROR_CODES]

// For errors raised before the handler runs, which carry no result.code
export const COLLECT_STATUS_MESSAGES: Record<number, string> = {
    401: 'Please sign in again.',
    403: 'This request was blocked. Please reload the page and try again.',
    404: 'This is not available.',
    429: 'Too many requests. Please try again later.',
}

export const COLLECT_FALLBACK_ERROR_MESSAGE = 'Something went wrong!'

export const MONEY_LOCALE = 'en-US'

export const REQUEST_LINK_STATUS = {
    ACTIVE: 'active',
    PAUSED: 'paused',
} as const

export type RequestLinkStatus = (typeof REQUEST_LINK_STATUS)[keyof typeof REQUEST_LINK_STATUS]

// Why a company cannot receive invoices right now
export const NOT_ACCEPTING_REASONS = {
    FEATURE_OFF: 'feature_off',
    LINK_INACTIVE: 'link_inactive',
    EMAIL_UNVERIFIED: 'email_unverified',
    TRIAL_USED_UP: 'trial_used_up',
} as const

export type NotAcceptingReason = (typeof NOT_ACCEPTING_REASONS)[keyof typeof NOT_ACCEPTING_REASONS]

export const NOT_ACCEPTING_BANNERS: Partial<Record<NotAcceptingReason, string>> = {
    email_unverified:
        'Your request link is not accepting invoices yet. Verify the invoice email first.',
    link_inactive: 'Your request link is paused, so it is not accepting invoices.',
    trial_used_up:
        'You have used all your free invoices, so your request link is not accepting new ones.',
}

// Form limits, matching the backend's validation
export const COMPANY_LIMITS = {
    NAME: 120,
    BILLING_ADDRESS: 500,
    TAX_ID: 50,
    INSTRUCTIONS: 500,
    PAYMENT_TERMS_MAX_DAYS: 180,
} as const

export const DEFAULT_PAYMENT_TERMS_DAYS = 30

export const COLLECT_ANALYTICS_EVENTS = {
    REQUEST_LINK_COPIED: 'request_link_copied',
} as const

// Limits on the public invoice form, matching the backend's validation
export const SUBMIT_LIMITS = {
    NAME: 120,
    ADDRESS: 500,
    TAX_ID: 50,
    PAYMENT_DETAILS: 1000,
    INVOICE_NUMBER: 50,
    PO_NUMBER: 50,
    NOTES: 1000,
    LINE_DESCRIPTION: 300,
    LINES: 50,
    QUANTITY: 1_000_000,
    UNIT_PRICE_MINOR: 1_000_000_000_000,
} as const

export const SUBMISSION_STATUS = {
    CONFIRMATION_REQUIRED: 'confirmation_required',
    DELIVERED: 'delivered',
} as const

export const CONFIRMATION_LINK_HOURS = 72

export const LINK_NOT_FOUND_MESSAGE = 'This link does not work. Ask the company for its current link.'

export const CONFIRMATION_EXPIRED_MESSAGE =
    'This confirmation link has expired or is no longer valid. Open the company’s request link and submit your invoice again.'

export const RECEIVED_STATUS = {
    UNPAID: 'unpaid',
    OVERDUE: 'overdue',
    PAID: 'paid',
} as const

export type ReceivedStatus = (typeof RECEIVED_STATUS)[keyof typeof RECEIVED_STATUS]

export const RECEIVED_FILTER_ALL = 'all'

// 'unpaid' includes overdue invoices
export const RECEIVED_TABS = [
    { key: RECEIVED_FILTER_ALL, label: 'All' },
    { key: RECEIVED_STATUS.UNPAID, label: 'Unpaid' },
    { key: RECEIVED_STATUS.OVERDUE, label: 'Overdue' },
    { key: RECEIVED_STATUS.PAID, label: 'Paid' },
] as const

export type ReceivedFilter = (typeof RECEIVED_TABS)[number]['key']

export const RECEIVED_PAGE_SIZE = 25
export const RECEIVED_SEARCH_MAX = 100
export const RECEIVED_SEARCH_DEBOUNCE_MS = 400

export const REMOVE_RECEIVED_MESSAGE =
    'It is hidden from you only. The freelancer keeps their copy, and removing it does not free a trial invoice.'

// Invoice.source for invoices sent through a request link. They are read-only in
// My Invoices: the backend refuses edit, delete, status, send, remind and download.
export const INVOICE_SOURCE = {
    REQUEST_LINK: 'request_link',
} as const

export const REQUEST_LINK_BADGE_LABEL = 'Sent via request link'

// Subscription statuses that change what the Company card says
export const COMPANY_SUBSCRIPTION_STATUS = {
    PAST_DUE: 'PAST_DUE',
    CANCELED: 'CANCELED',
} as const

// A plan changes only when the payment webhook arrives, so the page polls for it
export const PLAN_POLL_INTERVAL_MS = 3000
export const PLAN_POLL_LIMIT_MS = 90 * 1000
export const PAYMENT_WAIT_MESSAGES = {
    CONFIRMING:
        "We're confirming your payment. This usually takes a few seconds. Please don't pay again.",
    SLOW: "This is taking longer than usual. Check again in a few minutes, and please don't pay again.",
} as const
// How long a started purchase is remembered, so it can't be bought a second time
export const PLAN_PENDING_MAX_AGE_MS = 30 * 60 * 1000

export const PLAN_PENDING_STAGE = {
    // Sent to the payment page, result unknown
    CHECKOUT: 'checkout',
    // Paid or switched, waiting for the webhook
    ACTIVATING: 'activating',
} as const

export type PlanPendingStage = (typeof PLAN_PENDING_STAGE)[keyof typeof PLAN_PENDING_STAGE]

// How far back the export month list goes
export const EXPORT_MONTHS_SHOWN = 36
export const EXPORT_LIMIT_MESSAGE = 'Export limit reached. Please try again in an hour.'
export const EXPORT_FAILED_MESSAGE = 'The download did not finish. Please try again.'
