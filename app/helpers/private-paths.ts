import { APP_PATHS } from '../constants'

// Pages whose URL holds a slug, a token or the customer's email, or that take bank details. No ads, no
// analytics and no referrer on these.
const PRIVATE_PREFIXES = [
    APP_PATHS.REQUEST,
    APP_PATHS.CONFIRM,
    APP_PATHS.COLLECT.VERIFY_EMAIL,
    APP_PATHS.SUBSCRIPTION_STATUS,
]

export const isPrivatePath = (pathname: string) =>
    PRIVATE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
