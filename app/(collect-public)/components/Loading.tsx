import { Loader2 } from 'lucide-react'

export default function Loading() {
    return (
        <div role="status" className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
            <span className="sr-only">Loading</span>
        </div>
    )
}
