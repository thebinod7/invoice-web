'use client'

import { usePathname } from 'next/navigation'
import Script from 'next/script'
import { GA_PUBLISHER_ID } from '../constants'
import { isPrivatePath } from '../helpers/private-paths'

const GTAG_ID = 'AW-18050502157'

// AdSense and Google Ads, everywhere except the private Collect pages
export default function ThirdPartyScripts() {
    if (isPrivatePath(usePathname())) return null

    return (
        <>
            <script
                async
                src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${GA_PUBLISHER_ID}`}
                crossOrigin="anonymous"
            ></script>

            {/* Google Ads (gtag.js loader) */}
            <Script
                src={`https://www.googletagmanager.com/gtag/js?id=${GTAG_ID}`}
                strategy="afterInteractive"
            />

            {/* gtag config */}
            <Script id="google-ads-gtag" strategy="afterInteractive">
                {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('js', new Date());
            gtag('config', '${GTAG_ID}');
          `}
            </Script>
        </>
    )
}
