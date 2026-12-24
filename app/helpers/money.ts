import { MONEY_LOCALE } from '../constants/collect'

// Money for Collect invoices: integers in the currency's smallest unit.

// USD → 2, JPY → 0, KWD → 3
export const getMinorDigits = (currency: string): number =>
    new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions()
        .maximumFractionDigits ?? 2

export const toMinor = (major: number, currency: string): number =>
    Math.round(major * 10 ** getMinorDigits(currency))

export const toMajor = (minor: number, currency: string): number =>
    minor / 10 ** getMinorDigits(currency)

export const formatMinor = (minor: number, currency: string): string =>
    new Intl.NumberFormat(MONEY_LOCALE, { style: 'currency', currency }).format(
        toMajor(minor, currency),
    )

export type MoneyLine = { quantity: number; unitPriceMinor: number }

// a * b / divisor, rounded half-up. BigInt avoids float error on large amounts.
const mulDivRound = (a: bigint, b: bigint, divisor: bigint): bigint =>
    (a * b * BigInt(2) + divisor) / (divisor * BigInt(2))

// Empty or half-typed form values count as 0
const hundredths = (n: number): bigint => BigInt(Math.round((Number.isFinite(n) ? n : 0) * 100))

const wholeMinor = (n: number): bigint => BigInt(Number.isFinite(n) ? Math.round(n) : 0)

// Live preview only: the server recalculates and ignores totals from the browser.
// Keep in step with the backend's src/collect/shared/money.ts: round each row,
// take the discount off the subtotal, then tax the discounted amount.
export const calculateTotals = (lines: MoneyLine[], discountPercent = 0, taxPercent = 0) => {
    const rowTotals = lines.map((line) =>
        mulDivRound(hundredths(line.quantity), wholeMinor(line.unitPriceMinor), BigInt(100)),
    )
    const subTotal = rowTotals.reduce((sum, row) => sum + row, BigInt(0))
    const discount = mulDivRound(subTotal, hundredths(discountPercent), BigInt(10000))
    const tax = mulDivRound(subTotal - discount, hundredths(taxPercent), BigInt(10000))

    return {
        rowTotalsMinor: rowTotals.map(Number),
        subTotalMinor: Number(subTotal),
        discountMinor: Number(discount),
        taxMinor: Number(tax),
        grandTotalMinor: Number(subTotal - discount + tax),
    }
}

// For amounts already in major units, such as a received invoice's line prices
export const formatMajor = (amount: number, currency: string): string =>
    new Intl.NumberFormat(MONEY_LOCALE, { style: 'currency', currency }).format(amount)
