import { MAX_FILE_SIZE, MAX_FILE_SIZE_PRO } from '.'
import { CLAUDE_PLAN_FEATURE_TEXT, MCP_CONNECTOR_NAME } from './connect-claude'

export enum FeatureKey {
    INVOICE_EMAIL_LIMIT = 'INVOICE_EMAIL_LIMIT',
    INVOICE_EDIT_DOWNLOAD_LIMIT = 'INVOICE_EDIT_DOWNLOAD_LIMIT',
    INVOICE_STATUS_UPDATE = 'INVOICE_STATUS_UPDATE',
    LOGO_UPLOAD_SIZE_IN_MB = 'LOGO_UPLOAD_SIZE_IN_MB',
    CC_INVOICE_EMAIL = 'CC_INVOICE_EMAIL',
    MANAGE_CLIENT_LIMIT = 'MANAGE_CLIENT_LIMIT',
    INVOICE_REMINDER_LIMIT = 'INVOICE_REMINDER_LIMIT',
    PROMPT_TO_INVOICE = 'PROMPT_TO_INVOICE',
    MCP_ACCESS = 'MCP_ACCESS',
}

export enum PLAN_CODES {
    FREE = 'FREE',
    STARTER = 'STARTER',
    COMPANY = 'COMPANY',
    PRO = 'PRO',
    ENTERPRISE = 'ENTERPRISE',
    CUSTOM = 'CUSTOM',
}

export const SUBSCRIPTION_INTERVALS = {
    MONTHLY: 'monthly',
    YEARLY: 'yearly',
} as const

// Shown after a price, e.g. "$4.99 / month"
export const SUBSCRIPTION_INTERVAL_LABELS = {
    [SUBSCRIPTION_INTERVALS.MONTHLY]: 'month',
    [SUBSCRIPTION_INTERVALS.YEARLY]: 'year',
} as const

// What the payment provider's `status` in the return URL means. Its docs don't list every
// value, so anything unknown is UNKNOWN, never a failure.
export const PAYMENT_RESULT = {
    SUCCEEDED: 'succeeded',
    PENDING: 'pending',
    FAILED: 'failed',
    UNKNOWN: 'unknown',
} as const

export type PaymentResult = (typeof PAYMENT_RESULT)[keyof typeof PAYMENT_RESULT]

export const PAYMENT_RETURN_STATUSES: { result: PaymentResult; statuses: readonly string[] }[] = [
    { result: PAYMENT_RESULT.SUCCEEDED, statuses: ['active', 'success', 'succeeded'] },
    { result: PAYMENT_RESULT.PENDING, statuses: ['pending', 'processing'] },
    { result: PAYMENT_RESULT.FAILED, statuses: ['failed', 'cancelled', 'expired', 'on_hold'] },
]

export const STARTER_PRICE = {
    monthly: 4.99,
    yearly: 48,
}

// What users see. The plan code, API and file names still say Company.
export const COMPANY_PLAN_NAME = 'Business'

// Shown only before a company exists. After that the price comes from the API.
export const COMPANY_PRICE = {
    monthly: 9.99,
}

export const COMPANY_PLAN_BILLING_NOTE = 'Billed monthly'

export const COMPANY_PLAN_FEATURES: PlanFeature[] = [
    { text: 'Everything in Starter', enabled: true },
    { text: 'One-click monthly export for your accountant', enabled: true },
    { text: 'Unlimited received invoices through request link', enabled: true },
    { text: 'All freelancer invoices in one place', enabled: true },
    { text: "See what's unpaid, overdue and paid", enabled: true },
]

const STARTER_PLAN_FEATURES = {
    [FeatureKey.INVOICE_EMAIL_LIMIT]: 500, // per year
    [FeatureKey.INVOICE_EDIT_DOWNLOAD_LIMIT]: 'UNLIMITED',
    [FeatureKey.INVOICE_STATUS_UPDATE]: true,
    [FeatureKey.LOGO_UPLOAD_SIZE_IN_MB]: 5,
    [FeatureKey.CC_INVOICE_EMAIL]: false,
    [FeatureKey.MANAGE_CLIENT_LIMIT]: 5,
    [FeatureKey.PROMPT_TO_INVOICE]: 100,
    [FeatureKey.MCP_ACCESS]: true,
} as const

// Paid plans: no ads, and the paid features unlocked
export const PREMIUM_PLAN_CODES: readonly string[] = [PLAN_CODES.STARTER, PLAN_CODES.COMPANY]

// Only for reference
export const PLAN_FEATURES = {
    [PLAN_CODES.FREE]: {
        [FeatureKey.INVOICE_EMAIL_LIMIT]: 6, // per year
        [FeatureKey.INVOICE_EDIT_DOWNLOAD_LIMIT]: 3,
        [FeatureKey.INVOICE_STATUS_UPDATE]: true, // False later
        [FeatureKey.LOGO_UPLOAD_SIZE_IN_MB]: 1, // 1MB
        [FeatureKey.CC_INVOICE_EMAIL]: false,
        [FeatureKey.MANAGE_CLIENT_LIMIT]: 0,
        [FeatureKey.PROMPT_TO_INVOICE]: 3,
        [FeatureKey.MCP_ACCESS]: false,
    },
    [PLAN_CODES.STARTER]: STARTER_PLAN_FEATURES,
    // Company includes everything in Starter
    [PLAN_CODES.COMPANY]: STARTER_PLAN_FEATURES,
    [PLAN_CODES.PRO]: {
        [FeatureKey.INVOICE_EMAIL_LIMIT]: 500, // per year
        [FeatureKey.INVOICE_EDIT_DOWNLOAD_LIMIT]: 'UNLIMITED',
        [FeatureKey.INVOICE_STATUS_UPDATE]: true,
        [FeatureKey.LOGO_UPLOAD_SIZE_IN_MB]: 10,
        [FeatureKey.CC_INVOICE_EMAIL]: false,
        [FeatureKey.MANAGE_CLIENT_LIMIT]: 20,
        [FeatureKey.PROMPT_TO_INVOICE]: 300,
        [FeatureKey.MCP_ACCESS]: true,
    },
} as const

// Email send limits in PLAN_FEATURES reset on this cycle
export const INVOICE_EMAIL_LIMIT_PERIOD = 'year'

export const STARTER_EMAIL_LIMIT = PLAN_FEATURES[PLAN_CODES.STARTER][FeatureKey.INVOICE_EMAIL_LIMIT]

export const STARTER_YEARLY_SAVINGS_PERCENT = Math.round(
    (1 - STARTER_PRICE.yearly / (STARTER_PRICE.monthly * 12)) * 100,
)

const FREE_LIMITS = PLAN_FEATURES[PLAN_CODES.FREE]
const STARTER_LIMITS = PLAN_FEATURES[PLAN_CODES.STARTER]

// A line on a plan card. enabled: false shows it greyed out as not included.
// isClaude swaps the tick for Claude's logo and adds a "New" badge.
export type PlanFeature = {
    text: string
    enabled: boolean
    isClaude?: boolean
}

const claudeFeature = (enabled: boolean): PlanFeature => ({
    text: CLAUDE_PLAN_FEATURE_TEXT,
    enabled,
    isClaude: true,
})

const emailLimitText = (limit: number) =>
    `Send up to ${limit} invoices by email per ${INVOICE_EMAIL_LIMIT_PERIOD}`

// A plan with no client allowance gets no client line at all
const clientLimitFeatures = (limit: number) =>
    limit > 0 ? [{ text: `Save up to ${limit} clients`, enabled: true }] : []

export const SUBSCRIPTION_PLANS: Record<
    'FREE' | 'STARTER',
    { plan: PLAN_CODES; price: string; features: PlanFeature[] }
> = {
    FREE: {
        plan: PLAN_CODES.FREE,
        price: 'Free',
        features: [
            { text: 'Invoice history', enabled: true },
            { text: `Upload logo up to ${MAX_FILE_SIZE}MB`, enabled: true },
            { text: emailLimitText(FREE_LIMITS[FeatureKey.INVOICE_EMAIL_LIMIT]), enabled: true },
            { text: 'Dashboard visualization', enabled: true },
            ...clientLimitFeatures(FREE_LIMITS[FeatureKey.MANAGE_CLIENT_LIMIT]),
            { text: 'Ad-supported experience', enabled: true },
            claudeFeature(FREE_LIMITS[FeatureKey.MCP_ACCESS]),
        ],
    },
    STARTER: {
        price: `$${STARTER_PRICE.monthly}`,
        plan: PLAN_CODES.STARTER,
        features: [
            { text: 'Everything in Free', enabled: true },
            claudeFeature(STARTER_LIMITS[FeatureKey.MCP_ACCESS]),
            { text: `Upload logo up to ${MAX_FILE_SIZE_PRO}MB`, enabled: true },
            { text: emailLimitText(STARTER_LIMITS[FeatureKey.INVOICE_EMAIL_LIMIT]), enabled: true },
            { text: 'Personalized email message', enabled: true },
            { text: 'Reminder email notifications', enabled: true },
            { text: 'Unlimited edit & download', enabled: true },
            { text: 'Unlimited payment status tracking', enabled: true },
            ...clientLimitFeatures(STARTER_LIMITS[FeatureKey.MANAGE_CLIENT_LIMIT]),
            { text: 'No ads', enabled: true },
        ],
    },
}

export const PRICING_FAQS = [
    {
        question: 'Can I cancel anytime?',
        answer: 'Yes. Cancel from the Subscription page in your dashboard. Starter features stay active until the end of your current billing period.',
    },
    {
        question: 'How do the email limits work?',
        answer: `Free includes ${FREE_LIMITS[FeatureKey.INVOICE_EMAIL_LIMIT]} invoice emails per ${INVOICE_EMAIL_LIMIT_PERIOD}. Starter includes ${STARTER_LIMITS[FeatureKey.INVOICE_EMAIL_LIMIT]} per ${INVOICE_EMAIL_LIMIT_PERIOD}.`,
    },
    {
        question: 'What is the Claude connection?',
        answer: `Starter lets you connect ${MCP_CONNECTOR_NAME} to Claude, the AI assistant. Then you can ask Claude to create invoices, email them to clients and send reminders for overdue ones, all saved in your ${MCP_CONNECTOR_NAME} account. Set it up in about a minute from Connect to Claude in your dashboard. Emails and reminders sent this way count toward your plan's limits. It is not available on the Free plan.`,
    },
    {
        question: 'Is there a yearly plan?',
        answer: `Yes. Starter is $${STARTER_PRICE.yearly} a year, ${STARTER_YEARLY_SAVINGS_PERCENT}% less than paying monthly. Choose yearly billing on the Subscription page after you sign in.`,
    },
    {
        question: 'Do I need a credit card for the Free plan?',
        answer: 'No. The Free plan has no subscription and needs no card.',
    },
] as const

// Added to PRICING_FAQS only while the Business plan is available
export const COMPANY_PRICING_FAQS = [
    {
        question: `What is the ${COMPANY_PLAN_NAME} plan?`,
        answer: 'It is for businesses that receive invoices. It includes everything in Starter and removes the limit on invoices received through your request link.',
    },
    {
        question: 'I already pay for Starter. Will I pay twice?',
        answer: `No. Switching to ${COMPANY_PLAN_NAME} replaces your Starter subscription, and the unused part is credited.`,
    },
] as const
