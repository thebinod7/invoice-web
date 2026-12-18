import { API_BASE_URL } from '@/app/helpers/config'
import { API_ROUTES } from './api-routes'

// The backend's MCP endpoint. Must equal the backend's MCP_RESOURCE_URL.
export const MCP_SERVER_URL = `${API_BASE_URL}${API_ROUTES.MCP}`

// Claude's page for adding a custom connector
export const CLAUDE_CONNECTORS_URL = 'https://claude.ai/settings/connectors'

// What users name the connector in Claude
export const MCP_CONNECTOR_NAME = 'Invomaker'

// The floating button on the dashboard sidebar's edge
// Claude's logo and colour, as supplied in public/images/claude.svg (Anthropic's trademark)
export const CLAUDE_LOGO_PATH = '/images/claude.svg'
export const CLAUDE_BRAND_COLOR = '#D97757'

// The Claude line on the pricing pages' plan cards
export const CLAUDE_PLAN_FEATURE_TEXT = 'Create & send invoices from Claude'
export const NEW_FEATURE_BADGE = 'New'
export const CONNECT_CLAUDE_BUTTON_LABEL = 'Connect to Claude'
export const CONNECT_CLAUDE_UPGRADE_MESSAGE =
    'Connecting Claude is available on the Starter plan. Upgrade to create and send invoices by chatting with Claude.'

export const CONNECT_CLAUDE_STEPS = [
    {
        title: 'Open Claude settings',
        body: 'In Claude on the web or in the desktop app, go to Settings, then Connectors.',
    },
    {
        title: 'Add a custom connector',
        body: `Click "Add custom connector". Name it ${MCP_CONNECTOR_NAME} and paste the connector URL above, then click Add.`,
    },
    {
        title: `Connect your ${MCP_CONNECTOR_NAME} account`,
        body: `Click Connect. A ${MCP_CONNECTOR_NAME} page opens: check the email shown is the account you want, then click Continue.`,
    },
    {
        title: 'Start asking',
        body: 'Back in Claude, ask it to create, send or follow up on invoices. It also works in the Claude mobile app.',
    },
]

export const CONNECT_CLAUDE_EXAMPLES = [
    {
        title: 'Create an invoice',
        prompt: `Use ${MCP_CONNECTOR_NAME} to create an invoice from Acme Studio, 12 Main St, to Globex Ltd, billing@globex.com: 10 hours of design at $80 per hour, 13% tax, due on the 15th of next month.`,
    },
    {
        title: 'Send it to your client',
        prompt: `Use ${MCP_CONNECTOR_NAME} to send invoice invoice-202612-0001 to Jon at billing@globex.com with the message "Thanks for your business!"`,
    },
    {
        title: 'Remind about an overdue invoice',
        prompt: `Use ${MCP_CONNECTOR_NAME} to remind Jon at billing@globex.com about overdue invoice invoice-202612-0001.`,
    },
]

export const CONNECT_CLAUDE_TIPS = [
    `Start your request with "Use ${MCP_CONNECTOR_NAME} to…" so Claude saves and sends the invoice in your account, instead of only writing it out in the chat.`,
    'Claude finds invoices by their invoice number, as shown in My Invoices or in its reply after creating one.',
    "Give Claude your client's email when sending or reminding. Claude asks you before it emails anyone.",
    'Reminders work only for sent invoices whose due date has passed.',
    'Each email or reminder counts toward your plan limits.',
    `To disconnect or switch accounts, remove the ${MCP_CONNECTOR_NAME} connector in Claude's Settings, then add it again.`,
]
