'use client'

import { COLLECT_ANALYTICS_EVENTS } from '@/app/constants/collect'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Copy } from 'lucide-react'
import { usePostHog } from 'posthog-js/react'
import { toast } from 'sonner'

export default function RequestLinkField({ companyId, url }: { companyId: string; url: string }) {
    const posthog = usePostHog()

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(url)
        } catch {
            return toast.error('Could not copy. Select the link and copy it yourself.')
        }
        // The company ID only: the link itself is private
        posthog.capture(COLLECT_ANALYTICS_EVENTS.REQUEST_LINK_COPIED, { companyId })
        toast.success('Link copied')
    }

    return (
        <div className="flex gap-2">
            <Input readOnly aria-label="Request link" value={url} onFocus={(e) => e.target.select()} />
            <Button variant="outline" onClick={handleCopy}>
                <Copy />
                Copy
            </Button>
        </div>
    )
}
