'use client'

import { ALL_FILTER_VALUE, BEHAVIORAL_EMAIL_TYPES, EMAIL_TYPE_LABELS } from '@/app/constants'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'

interface EmailTypeFilterProps {
    value: BEHAVIORAL_EMAIL_TYPES | ''
    onChange: (value: BEHAVIORAL_EMAIL_TYPES | '') => void
}

export default function EmailTypeFilter({ value, onChange }: EmailTypeFilterProps) {
    const handleChange = (next: string) => {
        onChange(next === ALL_FILTER_VALUE ? '' : (next as BEHAVIORAL_EMAIL_TYPES))
    }

    return (
        <Select value={value || ALL_FILTER_VALUE} onValueChange={handleChange}>
            <SelectTrigger
                aria-label="Filter by email type"
                className="h-10 w-full rounded-lg border-slate-200 bg-white text-sm text-slate-600 sm:w-56"
            >
                <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={ALL_FILTER_VALUE}>All types</SelectItem>
                {Object.values(BEHAVIORAL_EMAIL_TYPES).map((type) => (
                    <SelectItem key={type} value={type}>
                        {EMAIL_TYPE_LABELS[type]}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    )
}
