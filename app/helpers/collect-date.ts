// Collect dates are calendar days, 'YYYY-MM-DD', with no time zone

export const addDays = (day: string, days: number): string => {
    const time = Date.parse(`${day}T00:00:00Z`)
    if (Number.isNaN(time)) return ''
    return new Date(time + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

export const formatDay = (day: string): string =>
    new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(
        new Date(`${day.slice(0, 10)}T00:00:00Z`),
    )

// For moments in time, such as when an invoice was received, in the viewer's zone
export const formatMoment = (moment: string): string =>
    new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(moment))

// The latest `count` months, newest first, as 'YYYY-MM', counted in the given time zone
export const recentMonths = (timeZone: string, count: number): string[] => {
    const current = new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
    }).format(new Date())
    const [year, month] = current.split('-').map(Number)
    return Array.from({ length: count }, (_, back) =>
        new Date(Date.UTC(year, month - 1 - back, 1)).toISOString().slice(0, 7),
    )
}

export const formatMonth = (month: string): string =>
    new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
        new Date(`${month}-01T00:00:00Z`),
    )
