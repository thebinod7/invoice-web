'use client'

import { APP, APP_PATHS } from '@/app/constants'
import {
    CLAUDE_CONNECTORS_URL,
    CONNECT_CLAUDE_EXAMPLES,
    CONNECT_CLAUDE_STEPS,
    CONNECT_CLAUDE_TIPS,
    MCP_SERVER_URL,
} from '@/app/constants/connect-claude'
import { useAuthContext } from '@/app/context/useAuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import MiniLoader from '@/ui/MiniLoader'
import { Check, Copy, ExternalLink, Lock, Plug } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { toast } from 'sonner'

const COPIED_RESET_MS = 2000

function CopyButton({ text, label }: { text: string; label: string }) {
    const [copied, setCopied] = useState(false)

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text)
            setCopied(true)
            toast.success(`${label} copied`)
            setTimeout(() => setCopied(false), COPIED_RESET_MS)
        } catch {
            toast.error('Could not copy. Select the text and copy it instead.')
        }
    }

    return (
        <Button type="button" variant="outline" size="sm" onClick={copy} className="shrink-0">
            {copied ? <Check className="text-emerald-600" /> : <Copy />}
            {copied ? 'Copied' : 'Copy'}
        </Button>
    )
}

function UpgradeCard() {
    return (
        <Card className="border-emerald-200 bg-emerald-50">
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                    <Lock className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                    <div>
                        <p className="font-medium text-gray-900">Available on the Starter plan</p>
                        <p className="text-sm text-gray-600">
                            Upgrade to create, send and follow up on invoices from Claude.
                        </p>
                    </div>
                </div>
                <Button asChild className="bg-emerald-600 text-white hover:bg-emerald-700">
                    <Link href={APP_PATHS.PRICING}>View Starter plan</Link>
                </Button>
            </CardContent>
        </Card>
    )
}

export default function ConnectClaudeClient() {
    const { isLoading, isPremium } = useAuthContext()

    if (isLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <MiniLoader />
            </div>
        )
    }

    return (
        <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6 sm:py-10">
            <header className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                    <Plug className="h-5 w-5" />
                </div>
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
                        Connect to Claude
                    </h1>
                    <p className="mt-1 text-sm text-gray-600">
                        Create invoices, email them to clients and send payment reminders by
                        chatting with Claude. Setup takes about a minute, with no installs.
                    </p>
                </div>
            </header>

            {!isPremium && <UpgradeCard />}

            {isPremium && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Your connector URL</CardTitle>
                        <CardDescription>
                            You will paste this into Claude in step 2.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 p-2 pl-3">
                            <code
                                className="min-w-0 flex-1 truncate text-sm text-gray-900"
                                title={MCP_SERVER_URL}
                            >
                                {MCP_SERVER_URL}
                            </code>
                            <CopyButton text={MCP_SERVER_URL} label="Connector URL" />
                        </div>
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">How to connect</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                    <ol className="space-y-4">
                        {CONNECT_CLAUDE_STEPS.map((step, i) => (
                            <li key={step.title} className="flex gap-3">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-semibold text-white">
                                    {i + 1}
                                </span>
                                <div>
                                    <p className="font-medium text-gray-900">{step.title}</p>
                                    <p className="text-sm text-gray-600">{step.body}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                    {isPremium && (
                        <Button asChild variant="outline">
                            <a
                                href={CLAUDE_CONNECTORS_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Open Claude connector settings
                                <ExternalLink />
                            </a>
                        </Button>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Things to ask Claude</CardTitle>
                    <CardDescription>
                        Use plain language. Claude asks for anything that is missing.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    {CONNECT_CLAUDE_EXAMPLES.map((example) => (
                        <div
                            key={example.title}
                            className="flex items-start gap-3 rounded-lg border border-gray-200 p-3"
                        >
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-gray-900">{example.title}</p>
                                <p className="mt-1 text-sm text-gray-600">
                                    &ldquo;{example.prompt}&rdquo;
                                </p>
                            </div>
                            <CopyButton text={example.prompt} label="Example" />
                        </div>
                    ))}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Good to know</CardTitle>
                </CardHeader>
                <CardContent>
                    <ul className="list-disc space-y-2 pl-5 text-sm text-gray-600">
                        {CONNECT_CLAUDE_TIPS.map((tip) => (
                            <li key={tip}>{tip}</li>
                        ))}
                    </ul>
                    <p className="mt-4 text-sm text-gray-600">
                        Check how much of your plan you have used on{' '}
                        <Link
                            href={APP_PATHS.DASHBOARD.MY_USAGE}
                            className="font-medium text-emerald-700 hover:underline"
                        >
                            My Usage
                        </Link>
                        . Invoices Claude creates appear in{' '}
                        <Link
                            href={APP_PATHS.DASHBOARD.INVOICES}
                            className="font-medium text-emerald-700 hover:underline"
                        >
                            My Invoices
                        </Link>{' '}
                        like any other {APP.BRAND} invoice.
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}
