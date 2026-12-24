import clsx from 'clsx'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Suspense } from 'react'
import ThirdPartyScripts from './components/ThirdPartyScripts'
import { APP } from './constants'
import './globals.css'
import Providers from './Providers'
import JsonLd from '@/ui/JsonLd'
import { buildOrganizationSchema, buildWebsiteSchema } from './(public-routes)/structured-data'
import { Toaster } from 'sonner'

const inter = Inter({
    subsets: ['latin'],
    variable: '--font-inter',
    display: 'swap',
})

export const metadata: Metadata = {
    title: `${APP.TITLE}`,
    description: `${APP.DESCRIPTION}`,
}

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <html lang="en">
            <head>
                <ThirdPartyScripts />
            </head>
            <body
                className={clsx(
                    'antialiased scroll-smooth focus:scroll-auto',
                    'font-normal',
                    inter.className,
                )}
            >
                <JsonLd data={[buildOrganizationSchema(), buildWebsiteSchema()]} />
                <Providers>
                    {children}
                </Providers>
                <Toaster position="top-right" toastOptions={{ duration: 5000 }} />
            </body>
        </html>
    )
}
