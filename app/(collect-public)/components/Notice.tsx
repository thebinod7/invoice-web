import type { LucideIcon } from 'lucide-react'

export default function Notice({
    icon: Icon,
    title,
    message,
    children,
}: {
    icon: LucideIcon
    title: string
    message: string
    children?: React.ReactNode
}) {
    return (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
            <Icon className="h-10 w-10 text-emerald-600" aria-hidden />
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{title}</h1>
            <p className="max-w-md text-sm leading-relaxed text-gray-600">{message}</p>
            {children}
        </div>
    )
}
