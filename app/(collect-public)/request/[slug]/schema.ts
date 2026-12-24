import { SUBMIT_LIMITS } from '@/app/constants/collect'
import { emailValidator } from '@/app/helpers'
import { getMinorDigits, toMinor } from '@/app/helpers/money'
import { z } from 'zod'

const required = (max: number) =>
    z.string().trim().min(1, 'Required').max(max, `At most ${max} characters`)
const optional = (max: number) => z.string().trim().max(max, `At most ${max} characters`)

const hasAtMostDecimals = (value: number, decimals: number) => {
    const scaled = value * 10 ** decimals
    return Math.abs(scaled - Math.round(scaled)) < 1e-6
}

const number = z.number({ invalid_type_error: 'Enter a number' })
const percent = number
    .min(0, 'At least 0')
    .max(100, 'At most 100')
    .refine((n) => hasAtMostDecimals(n, 2), 'At most 2 decimals')

export const createSubmitSchema = (poNumberRequired: boolean) =>
    z
        .object({
            freelancer: z.object({
                name: required(SUBMIT_LIMITS.NAME),
                email: z.string().trim().refine(emailValidator, 'Enter a valid email address'),
                address: optional(SUBMIT_LIMITS.ADDRESS),
                taxId: optional(SUBMIT_LIMITS.TAX_ID),
            }),
            paymentDetails: required(SUBMIT_LIMITS.PAYMENT_DETAILS),
            invoiceNumber: required(SUBMIT_LIMITS.INVOICE_NUMBER),
            issueDate: z.string().min(1, 'Required'),
            dueDate: z.string().min(1, 'Required'),
            poNumber: poNumberRequired
                ? required(SUBMIT_LIMITS.PO_NUMBER)
                : optional(SUBMIT_LIMITS.PO_NUMBER),
            currency: z.string().min(1, 'Required'),
            lineItems: z
                .array(
                    z.object({
                        description: required(SUBMIT_LIMITS.LINE_DESCRIPTION),
                        quantity: number
                            .positive('Must be above 0')
                            .max(SUBMIT_LIMITS.QUANTITY, 'Too large')
                            .refine((n) => hasAtMostDecimals(n, 2), 'At most 2 decimals'),
                        unitPrice: number.min(0, 'At least 0'),
                    }),
                )
                .min(1, 'Add at least one line')
                .max(SUBMIT_LIMITS.LINES, `At most ${SUBMIT_LIMITS.LINES} lines`),
            discountPercent: percent,
            taxPercent: percent,
            notes: optional(SUBMIT_LIMITS.NOTES),
        })
        .superRefine((values, ctx) => {
            const issue = (path: (string | number)[], message: string) =>
                ctx.addIssue({ code: z.ZodIssueCode.custom, path, message })

            if (values.dueDate < values.issueDate) {
                issue(['dueDate'], 'Must be on or after the issue date')
            }
            // How many decimals a price may have depends on the currency
            const digits = getMinorDigits(values.currency)
            values.lineItems.forEach((line, index) => {
                if (!hasAtMostDecimals(line.unitPrice, digits)) {
                    issue(['lineItems', index, 'unitPrice'], `At most ${digits} decimals`)
                } else if (toMinor(line.unitPrice, values.currency) > SUBMIT_LIMITS.UNIT_PRICE_MINOR) {
                    issue(['lineItems', index, 'unitPrice'], 'Too large')
                }
            })
        })

export type SubmitFormValues = z.infer<ReturnType<typeof createSubmitSchema>>
