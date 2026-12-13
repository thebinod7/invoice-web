'use client'

import { Search, X } from 'lucide-react'
import { useCallback, useEffect, useRef } from 'react'
import { INVOICE_SEARCH_SHORTCUT_KEY } from '@/app/constants/invoice-list'

interface SearchBarProps {
    value: string
    onChange: (value: string) => void
    placeholder?: string
}

export default function SearchBar({
    value,
    onChange,
    placeholder = 'Search invoice number',
}: SearchBarProps) {
    const inputRef = useRef<HTMLInputElement>(null)

    const handleClear = useCallback(() => {
        onChange('')
    }, [onChange])

    // Focus the search box with "/" unless the user is already typing somewhere.
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== INVOICE_SEARCH_SHORTCUT_KEY) return
            const target = event.target as HTMLElement
            const isTyping =
                target.tagName === 'INPUT' ||
                target.tagName === 'TEXTAREA' ||
                target.isContentEditable
            if (isTyping) return
            event.preventDefault()
            inputRef.current?.focus()
        }
        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [])

    return (
        <div className="relative w-full xl:w-80">
            <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
                ref={inputRef}
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full h-10 pl-10 pr-10 bg-white border border-slate-200 rounded-lg text-base md:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200 focus:border-slate-300 transition-all"
            />
            {value ? (
                <button
                    onClick={handleClear}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    aria-label="Clear search"
                >
                    <X size={16} />
                </button>
            ) : (
                <kbd className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none hidden md:inline-flex h-5 min-w-5 items-center justify-center rounded border border-slate-200 px-1 font-sans text-xs text-slate-400">
                    {INVOICE_SEARCH_SHORTCUT_KEY}
                </kbd>
            )}
        </div>
    )
}
