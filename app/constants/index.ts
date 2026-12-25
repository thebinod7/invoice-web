export const APP = {
    NAME: 'Invomaker.com',
    BRAND: 'Invomaker',
    LOGO_PATH: '/images/logo.jpg',
    TITLE: 'Invomaker — Create, Send & Track Invoices Free',
    DESCRIPTION:
        'Create professional invoices in seconds and send them directly to clients — no signup needed. Free invoice generator trusted by freelancers and small businesses worldwide.',
}

export const APP_NAME = 'invomaker'
export const MAX_FILE_SIZE = 1
export const MAX_FILE_SIZE_PRO = 5

export const SITE_ORIGIN = process.env.NEXT_PUBLIC_APP_URL || 'https://www.invomaker.com'
export const DEFAULT_OG_IMAGE_URL = `${SITE_ORIGIN}/images/invomaker.png`
export const WEBSITE_URL = SITE_ORIGIN
export const APP_CATEGORY = 'Finance'
export const GA_PUBLISHER_ID = process?.env?.NEXT_PUBLIC_GA_PUBLISHER_ID

export const GOOGLE_AD = {
    THANK_YOU_PAGE_SLOT: '7961627716',
    BLOG_PAGE_SLOT: '4481509717',
    HOMEPAGE_SLOT: '8165565864',
    TOOLS_SLOT: '5088663420',
}

export const DEFAULT_METADATA = {
    metadataBase: new URL(SITE_ORIGIN),
}

export enum USER_ROLES {
    ADMIN = 'ADMIN',
    USER = 'USER',
}

export const APP_PATHS = {
    AUTH: '/auth',
    SIGNUP: '/signup',
    HOME: '/',
    ABOUT: '/free-invoice-maker',
    BLOG: '/blog',
    PRICING: '/pricing',
    FAQ: '/faq',
    CREATE_INVOICE: '/create-invoice',
    FREE_INVOICE_GENERATOR: '/free-invoice-generator',
    FREELANCER_INVOICE_GENERATOR: '/freelancer-invoice-generator',
    CONSULTANT_INVOICE_GENERATOR: '/consultant-invoice-generator',
    SERVICES: '/services',
    CONTACT: '/contact',
    CONNECT_MCP: '/connect/mcp',
    // Collect Invoices. Backend emails link to these paths, so keep them in step.
    COLLECT: {
        COMPANY: '/collect/company',
        RECEIVED: '/collect/received',
        VERIFY_EMAIL: '/collect/verify-email',
    },
    REQUEST: '/request',
    CONFIRM: '/confirm',
    // Where the payment provider returns to (CHECKOUT_RETURN_URL in the backend)
    SUBSCRIPTION_STATUS: '/subscription-status',
    DASHBOARD: {
        MY_USAGE: '/dashboard/my-usage',
        FEEDBACK: '/dashboard/feedback',
        HOME: '/dashboard',
        INVOICES: '/dashboard/my-invoices',
        CLIENTS: '/dashboard/clients',
        CLIENTS_CREATE: '/dashboard/clients/create',
        CLIENTS_EDIT: '/dashboard/clients/edit',
        PROFILE: '/dashboard/profile',
        MY_REFERRALS: '/dashboard/my-referrals',
        SUBSCRIPTION: '/dashboard/subscription',
        SUBSCRIPTIONS: '/dashboard/subscriptions',
        USERS: '/dashboard/users',
        LOGS: '/dashboard/logs',
        CONNECT_CLAUDE: '/dashboard/connect-claude',
    },
}

export const NAV_LINKS = [
    { href: '/support', label: 'Support' },
    { href: APP_PATHS.FAQ, label: 'FAQs' },
    { href: APP_PATHS.ABOUT, label: 'About Us' },
]

// Primary links in the public header (Header2): inline on sm+, in the mobile menu below sm
export const HEADER_NAV_LINKS = [
    { label: 'Pricing', href: APP_PATHS.PRICING },
    { label: 'Blog', href: APP_PATHS.BLOG },
    { label: 'Features', href: '/#features' },
    { label: 'Create Invoice', href: APP_PATHS.CREATE_INVOICE },
]

export const SONNER_CONFIG = {
    duration: 5000, // 5 seconds
}

export const SOCIAL_LINKS = {
    FACEBOOK: 'https://www.facebook.com/profile.php?id=61575665694124',
    YOUTUBE: 'https://www.youtube.com/@invomaker',
    DEMO_VIDEO_LINK: 'https://youtu.be/vVTL-_WfFDU?si=_u2QQ7-c90wmSlCW',
}

export const TOOLS_LIST = {
    TIMEZONE: '/tools/timezone-converter',
    CURRENCY: '/tools/currency-converter',
    INVOICE: '/create-invoice',
}

export const SEO_KEYWORDS = [
    'invoice generator',
    'free invoice template',
    'create invoice',
    'download invoice',
    'online invoice generator',
    'professional invoices',
    'PDF invoice',
    'invoice maker',
    'free invoice maker',
]

export const AD_PRICE = {
    SEVEN_DAYS: 14.43,
}

export const GENDER = {
    MALE: 'MALE',
    FEMALE: 'FEMALE',
    OTHER: 'OTHER',
    UNKNOWN: 'UNKNOWN',
}

export const PAZE_SIZE = 10
export const USERS_PER_PAGE = 8
export const EMAIL_LOGS_PER_PAGE = 20
export const EMAIL_LOGS_RETENTION_DAYS = 180
export const ALL_FILTER_VALUE = 'ALL'

// Backend currently returns HTTP 400 (not 403) with this message for non-admins.
export const FORBIDDEN_RESOURCE_MESSAGE = 'Forbidden resource'

export enum BEHAVIORAL_EMAIL_TYPES {
    NO_INVOICE_72H = 'NO_INVOICE_72H',
    UNSENT_4H = 'UNSENT_4H',
    SENT_TRACK_24H = 'SENT_TRACK_24H',
    DUE_SOON_24H = 'DUE_SOON_24H',
    OVERDUE = 'OVERDUE',
}

export const EMAIL_TYPE_LABELS: Record<BEHAVIORAL_EMAIL_TYPES, string> = {
    [BEHAVIORAL_EMAIL_TYPES.NO_INVOICE_72H]: 'No invoice (72h)',
    [BEHAVIORAL_EMAIL_TYPES.UNSENT_4H]: 'Unsent (4h)',
    [BEHAVIORAL_EMAIL_TYPES.SENT_TRACK_24H]: 'Sent follow-up (24h)',
    [BEHAVIORAL_EMAIL_TYPES.DUE_SOON_24H]: 'Due soon (24h)',
    [BEHAVIORAL_EMAIL_TYPES.OVERDUE]: 'Overdue',
}

export enum EMAIL_SEND_STATUS {
    SENT = 'SENT',
    FAILED = 'FAILED',
}
export const INVOICE_STATUS = {
    CREATED: 'CREATED',
    SENT: 'SENT',
    PAID: 'PAID',
    CANCELLED: 'CANCELLED',
}
export const DEFAULT_CURRENCY = 'USD'

export const DEF_FIRST_NAME = 'User'
export const DEF_LAST_NAME = 'Invomaker'
export const LOGO_PATH = '/images/logo_invomaker.png'
