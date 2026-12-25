import {
    Building2,
    BadgeDollarSign,
    ChartNoAxesColumn,
    FileStack,
    Inbox,
    Lightbulb,
    LucideIcon,
    Plus,
    ScrollText,
    Shield,
    Users,
} from 'lucide-react'
import { APP_PATHS } from '.'

export const API_ROUTES = {
    APP: '/app',
    AUTH: '/auth',
    GENERATE_INVOICE: '/app/generate-invoice',
    INVOICE_CLIENTS: '/invoice-clients',
    INVOICES: '/invoices',
    SUBSCRIPTIONS: '/subscriptions',
    USERS: '/users',
    PROMPTS: '/prompts',
    EMAIL_LOGS: '/app/email-logs',
    MCP: '/mcp',
    MCP_OAUTH_COMPLETE: '/mcp/oauth/complete',
    // Collect Invoices
    COLLECT_STATUS: '/collect/status',
    COMPANY: '/company',
    RECEIVED_INVOICES: '/received-invoices',
    EXPORTS: '/exports',
    PUBLIC_REQUEST: '/request',
    SUBMISSIONS: '/submissions',
    SENT_COLLECT: '/collect/sent-invoices',
}

interface SidebarItemConfig {
    key: string
    label: string
    href: string
    icon: LucideIcon
    external?: boolean
    isNew?: boolean
}

interface AdminSidebarChildConfig {
    key: string
    label: string
    icon: LucideIcon
    href?: string
    disabled?: boolean
}

interface AdminSidebarGroupConfig {
    key: string
    label: string
    icon: LucideIcon
    children: AdminSidebarChildConfig[]
}

export const DASHBOARD_SIDEBAR_ITEMS: SidebarItemConfig[] = [
    {
        key: 'dashboard',
        label: 'Dashboard',
        href: APP_PATHS.DASHBOARD.HOME,
        icon: ChartNoAxesColumn,
    },
    {
        key: 'new-invoice',
        label: 'New Invoice',
        href: APP_PATHS.CREATE_INVOICE,
        icon: Plus,
    },
    {
        key: 'my-invoices',
        label: 'My Invoices',
        href: APP_PATHS.DASHBOARD.INVOICES,
        icon: FileStack,
    },
    {
        key: 'clients',
        label: 'My Clients',
        href: APP_PATHS.DASHBOARD.CLIENTS,
        icon: Users,
        isNew: true,
    },
    {
        key: 'feedback',
        label: 'Feedback',
        href: APP_PATHS.DASHBOARD.FEEDBACK,
        icon: Lightbulb,
    },
]

// Section headings, shown only while Collect Invoices is on
export const SIDEBAR_SECTION_LABELS = {
    SEND: 'Send',
    COLLECT: 'Collect',
} as const

export const COLLECT_SIDEBAR_ITEMS: SidebarItemConfig[] = [
    {
        key: 'received',
        label: 'Received Invoices',
        href: APP_PATHS.COLLECT.RECEIVED,
        icon: Inbox,
    },
    {
        key: 'company',
        label: 'Company Details',
        href: APP_PATHS.COLLECT.COMPANY,
        icon: Building2,
    },
]

export const ADMIN_SIDEBAR_GROUP: AdminSidebarGroupConfig = {
    key: 'admin',
    label: 'Admin',
    icon: Shield,
    children: [
        {
            key: 'batman',
            label: 'Subscriptions',
            href: APP_PATHS.DASHBOARD.SUBSCRIPTIONS,
            icon: BadgeDollarSign,
        },
        {
            key: 'users',
            label: 'Users',
            href: APP_PATHS.DASHBOARD.USERS,
            icon: Users,
        },
        {
            key: 'logs',
            label: 'Logs',
            href: APP_PATHS.DASHBOARD.LOGS,
            icon: ScrollText,
        },
    ],
}
