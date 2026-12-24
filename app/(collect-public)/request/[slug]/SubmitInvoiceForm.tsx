'use client'

import ReactSelect from '@/app/components/ReactSelect'
import { COLLECT_ERROR_CODES, SUBMIT_LIMITS } from '@/app/constants/collect'
import { addDays } from '@/app/helpers/collect-date'
import { getCollectError } from '@/app/helpers/collect-error'
import { calculateTotals, formatMinor, toMinor } from '@/app/helpers/money'
import {
    PublicCompany,
    SubmitResult,
    useSubmitInvoice,
} from '@/app/hooks/backend/public-submission.hook'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import { useMemo } from 'react'
import { Controller, FieldPath, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { createSubmitSchema, SubmitFormValues } from './schema'

export type SubmittedState = { result: SubmitResult; email: string }

const EMPTY_LINE = { description: '', quantity: 1, unitPrice: 0 }

function Field({
    id,
    label,
    error,
    hint,
    children,
}: {
    id: string
    label: string
    error?: string
    hint?: string
    children: React.ReactNode
}) {
    return (
        <div className="min-w-0 space-y-2">
            <Label htmlFor={id}>{label}</Label>
            {children}
            {hint && !error && <p className="text-xs text-gray-500">{hint}</p>}
            {error && (
                <p role="alert" className="text-xs text-red-600">
                    {error}
                </p>
            )}
        </div>
    )
}

function CompanyDetails({ company }: { company: PublicCompany }) {
    return (
        <Card className="space-y-2 p-4 md:p-6">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Invoice to</p>
            <p className="text-lg font-semibold text-gray-900">{company.name}</p>
            <p className="whitespace-pre-line text-sm text-gray-600">{company.billingAddress}</p>
            {company.taxId && <p className="text-sm text-gray-600">Tax ID: {company.taxId}</p>}
            <p className="text-sm text-gray-600">Payment terms: {company.paymentTermsDays} days</p>
            {company.instructions && (
                <p className="whitespace-pre-line rounded-md bg-emerald-50 p-3 text-sm text-emerald-900">
                    {company.instructions}
                </p>
            )}
        </Card>
    )
}

export default function SubmitInvoiceForm({
    slug,
    company,
    today,
    onSubmitted,
    onNotAccepting,
}: {
    slug: string
    company: PublicCompany
    today: string
    onSubmitted: (state: SubmittedState) => void
    onNotAccepting: (message: string) => void
}) {
    const submit = useSubmitInvoice(slug)
    const schema = useMemo(
        () => createSubmitSchema(company.poNumberRequired),
        [company.poNumberRequired],
    )
    const currencies = useMemo(
        () => Intl.supportedValuesOf('currency').map((value) => ({ value, label: value })),
        [],
    )

    const {
        register,
        control,
        handleSubmit,
        setError,
        setValue,
        getFieldState,
        formState: { errors },
    } = useForm<SubmitFormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            freelancer: { name: '', email: '', address: '', taxId: '' },
            paymentDetails: '',
            invoiceNumber: '',
            issueDate: today,
            dueDate: addDays(today, company.paymentTermsDays),
            poNumber: '',
            currency: company.currency,
            lineItems: [EMPTY_LINE],
            discountPercent: 0,
            taxPercent: 0,
            notes: '',
        },
    })
    const { fields, append, remove } = useFieldArray({ control, name: 'lineItems' })
    const [lineItems, currency, discountPercent, taxPercent] = useWatch({
        control,
        name: ['lineItems', 'currency', 'discountPercent', 'taxPercent'],
    })

    const toLines = (lines: SubmitFormValues['lineItems'], code: string) =>
        lines.map((line) => ({
            description: line.description,
            quantity: line.quantity,
            unitPriceMinor: toMinor(line.unitPrice, code),
        }))

    const totals = calculateTotals(toLines(lineItems, currency), discountPercent, taxPercent)
    const money = (minor: number) => formatMinor(minor, currency)

    const onError = (error: unknown) => {
        const { code, message, fields: fieldErrors } = getCollectError(error)
        if (code === COLLECT_ERROR_CODES.NOT_ACCEPTING) return onNotAccepting(message)
        if (code === COLLECT_ERROR_CODES.DUPLICATE_INVOICE) {
            setError('invoiceNumber', { message }, { shouldFocus: true })
        }
        if (code === COLLECT_ERROR_CODES.VALIDATION_FAILED) {
            Object.entries(fieldErrors).forEach(([path, fieldMessage]) =>
                setError(path.replace('unitPriceMinor', 'unitPrice') as FieldPath<SubmitFormValues>, {
                    message: fieldMessage,
                }),
            )
        }
        toast.error(message)
    }

    // Totals are not sent: the server works them out
    const onSubmit = ({ lineItems: lines, ...values }: SubmitFormValues) => {
        if (calculateTotals(toLines(lines, values.currency), values.discountPercent, values.taxPercent).grandTotalMinor <= 0) {
            return toast.error('The total must be above 0')
        }
        submit.mutate(
            {
                ...values,
                freelancer: values.freelancer as { name: string; email: string },
                lineItems: toLines(lines, values.currency),
            } as Parameters<typeof submit.mutate>[0],
            {
                onSuccess: (result) =>
                    onSubmitted({ result, email: values.freelancer.email.toLowerCase() }),
                onError,
            },
        )
    }

    // The due date follows the issue date until the freelancer picks their own
    const issueDate = register('issueDate', {
        onChange: (e) => {
            if (!getFieldState('dueDate').isDirty) {
                setValue('dueDate', addDays(e.target.value, company.paymentTermsDays))
            }
        },
    })

    return (
        // ph-no-capture: bank details must never reach analytics
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="ph-no-capture space-y-4">
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Send an invoice</h1>
            <CompanyDetails company={company} />

            <Card className="space-y-4 p-4 md:p-6">
                <h2 className="text-base font-semibold text-gray-900">Your details</h2>
                <div className="grid gap-4 md:grid-cols-2">
                    <Field id="name" label="Your name" error={errors.freelancer?.name?.message}>
                        <Input id="name" autoComplete="name" maxLength={SUBMIT_LIMITS.NAME} {...register('freelancer.name')} />
                    </Field>
                    <Field id="email" label="Your email" hint="We email you a link to confirm." error={errors.freelancer?.email?.message}>
                        <Input id="email" type="email" autoComplete="email" {...register('freelancer.email')} />
                    </Field>
                </div>
                <Field id="address" label="Your address (optional)" error={errors.freelancer?.address?.message}>
                    <Textarea id="address" rows={2} maxLength={SUBMIT_LIMITS.ADDRESS} {...register('freelancer.address')} />
                </Field>
                <Field id="taxId" label="Your tax ID (optional)" error={errors.freelancer?.taxId?.message}>
                    <Input id="taxId" maxLength={SUBMIT_LIMITS.TAX_ID} {...register('freelancer.taxId')} />
                </Field>
                <Field
                    id="paymentDetails"
                    label="How to pay you"
                    hint="Bank account, IBAN or payment link. Stored encrypted."
                    error={errors.paymentDetails?.message}
                >
                    <Textarea id="paymentDetails" rows={3} autoComplete="off" maxLength={SUBMIT_LIMITS.PAYMENT_DETAILS} {...register('paymentDetails')} />
                </Field>
            </Card>

            <Card className="space-y-4 p-4 md:p-6">
                <h2 className="text-base font-semibold text-gray-900">Invoice</h2>
                <div className="grid gap-4 md:grid-cols-2">
                    <Field id="invoiceNumber" label="Invoice number" error={errors.invoiceNumber?.message}>
                        <Input id="invoiceNumber" maxLength={SUBMIT_LIMITS.INVOICE_NUMBER} {...register('invoiceNumber')} />
                    </Field>
                    <Field
                        id="poNumber"
                        label={company.poNumberRequired ? 'PO number' : 'PO number (optional)'}
                        error={errors.poNumber?.message}
                    >
                        <Input id="poNumber" maxLength={SUBMIT_LIMITS.PO_NUMBER} {...register('poNumber')} />
                    </Field>
                    <Field id="issueDate" label="Issue date" error={errors.issueDate?.message}>
                        <Input id="issueDate" type="date" {...issueDate} />
                    </Field>
                    <Field id="dueDate" label="Due date" error={errors.dueDate?.message}>
                        <Input id="dueDate" type="date" {...register('dueDate')} />
                    </Field>
                    <Field id="currency" label="Currency" error={errors.currency?.message}>
                        <Controller
                            name="currency"
                            control={control}
                            render={({ field }) => (
                                <ReactSelect
                                    instanceId="currency"
                                    placeholder="Select a currency"
                                    options={currencies}
                                    currentValue={{ value: field.value, label: field.value }}
                                    handleSelectChange={(option) => field.onChange(option?.value ?? '')}
                                />
                            )}
                        />
                    </Field>
                </div>

                <div className="space-y-3">
                    {fields.map((line, index) => {
                        const error = errors.lineItems?.[index]
                        return (
                            <fieldset key={line.id} className="space-y-3 rounded-lg border border-gray-200 p-3">
                                <legend className="px-1 text-xs font-medium text-gray-500">Line {index + 1}</legend>
                                <Field id={`description-${index}`} label="Description" error={error?.description?.message}>
                                    <Input
                                        id={`description-${index}`}
                                        maxLength={SUBMIT_LIMITS.LINE_DESCRIPTION}
                                        {...register(`lineItems.${index}.description`)}
                                    />
                                </Field>
                                <div className="grid grid-cols-2 gap-3">
                                    <Field id={`quantity-${index}`} label="Quantity" error={error?.quantity?.message}>
                                        <Input
                                            id={`quantity-${index}`}
                                            type="number"
                                            min={0}
                                            step="any"
                                            {...register(`lineItems.${index}.quantity`, { valueAsNumber: true })}
                                        />
                                    </Field>
                                    <Field id={`unitPrice-${index}`} label="Unit price" error={error?.unitPrice?.message}>
                                        <Input
                                            id={`unitPrice-${index}`}
                                            type="number"
                                            min={0}
                                            step="any"
                                            {...register(`lineItems.${index}.unitPrice`, { valueAsNumber: true })}
                                        />
                                    </Field>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600">
                                        Line total: {money(totals.rowTotalsMinor[index] ?? 0)}
                                    </span>
                                    {fields.length > 1 && (
                                        <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)}>
                                            <Trash2 />
                                            Remove
                                        </Button>
                                    )}
                                </div>
                            </fieldset>
                        )
                    })}
                    {errors.lineItems?.message && (
                        <p role="alert" className="text-xs text-red-600">
                            {errors.lineItems.message}
                        </p>
                    )}
                    {fields.length < SUBMIT_LIMITS.LINES && (
                        <Button type="button" variant="outline" size="sm" onClick={() => append(EMPTY_LINE)}>
                            <Plus />
                            Add line
                        </Button>
                    )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <Field id="discountPercent" label="Discount %" error={errors.discountPercent?.message}>
                        <Input id="discountPercent" type="number" min={0} max={100} step="any" {...register('discountPercent', { valueAsNumber: true })} />
                    </Field>
                    <Field id="taxPercent" label="Tax %" error={errors.taxPercent?.message}>
                        <Input id="taxPercent" type="number" min={0} max={100} step="any" {...register('taxPercent', { valueAsNumber: true })} />
                    </Field>
                </div>

                <dl className="space-y-1 border-t border-gray-200 pt-3 text-sm">
                    {[
                        ['Subtotal', money(totals.subTotalMinor)],
                        ['Discount', `-${money(totals.discountMinor)}`],
                        ['Tax', money(totals.taxMinor)],
                    ].map(([label, value]) => (
                        <div key={label} className="flex justify-between text-gray-600">
                            <dt>{label}</dt>
                            <dd>{value}</dd>
                        </div>
                    ))}
                    <div className="flex justify-between text-base font-semibold text-gray-900">
                        <dt>Total</dt>
                        <dd>{money(totals.grandTotalMinor)}</dd>
                    </div>
                </dl>

                <Field id="notes" label="Notes (optional)" error={errors.notes?.message}>
                    <Textarea id="notes" rows={3} maxLength={SUBMIT_LIMITS.NOTES} {...register('notes')} />
                </Field>
            </Card>

            <Button
                type="submit"
                disabled={submit.isPending}
                className="h-11 w-full bg-emerald-600 text-white hover:bg-emerald-700"
            >
                {submit.isPending ? 'Sending...' : 'Send invoice'}
            </Button>
        </form>
    )
}
