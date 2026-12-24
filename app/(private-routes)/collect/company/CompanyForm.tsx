'use client'

import ReactSelect from '@/app/components/ReactSelect'
import {
    COMPANY_LIMITS,
    COLLECT_ERROR_CODES,
    DEFAULT_PAYMENT_TERMS_DAYS,
} from '@/app/constants/collect'
import { DEFAULT_CURRENCY } from '@/app/constants'
import { emailValidator } from '@/app/helpers'
import { getCollectError } from '@/app/helpers/collect-error'
import { Company, CompanyInput, useCreateCompany, useUpdateCompany } from '@/app/hooks/backend/company.hook'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

const required = (max: number) => z.string().trim().min(1, 'Required').max(max, `At most ${max} characters`)
const optional = (max: number) => z.string().trim().max(max, `At most ${max} characters`)

const schema = z.object({
    name: required(COMPANY_LIMITS.NAME),
    billingAddress: required(COMPANY_LIMITS.BILLING_ADDRESS),
    invoiceEmail: z.string().trim().refine(emailValidator, 'Enter a valid email address'),
    taxId: optional(COMPANY_LIMITS.TAX_ID),
    timeZone: z.string().min(1, 'Required'),
    defaultCurrency: z.string().min(1, 'Required'),
    paymentTermsDays: z
        .number({ invalid_type_error: 'Enter a number of days' })
        .int('Whole days only')
        .min(0, 'At least 0')
        .max(COMPANY_LIMITS.PAYMENT_TERMS_MAX_DAYS, `At most ${COMPANY_LIMITS.PAYMENT_TERMS_MAX_DAYS}`),
    poNumberRequired: z.boolean(),
    instructions: optional(COMPANY_LIMITS.INSTRUCTIONS),
})

const toOption = (value: string) => ({ value, label: value })

const toFormValues = (company: Company | null): CompanyInput => ({
    name: company?.name ?? '',
    billingAddress: company?.billingAddress ?? '',
    invoiceEmail: company?.invoiceEmail ?? '',
    taxId: company?.taxId ?? '',
    timeZone: company?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
    defaultCurrency: company?.defaultCurrency ?? DEFAULT_CURRENCY,
    paymentTermsDays: company?.paymentTermsDays ?? DEFAULT_PAYMENT_TERMS_DAYS,
    poNumberRequired: company?.poNumberRequired ?? false,
    instructions: company?.instructions ?? '',
})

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
        <div className="space-y-2">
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

export default function CompanyForm({ company }: { company: Company | null }) {
    const createCompany = useCreateCompany()
    const updateCompany = useUpdateCompany()
    const isPending = createCompany.isPending || updateCompany.isPending

    const {
        register,
        control,
        handleSubmit,
        setError,
        reset,
        formState: { errors, dirtyFields, isDirty },
    } = useForm<CompanyInput>({
        resolver: zodResolver(schema),
        // Follows the company when it is refetched, without overwriting what is being typed
        values: useMemo(() => toFormValues(company), [company]),
        resetOptions: { keepDirtyValues: true },
    })

    // The browser's own zone or a saved one may not be in the supported list
    const timeZones = useMemo(
        () =>
            Array.from(
                new Set([toFormValues(company).timeZone, 'UTC', ...Intl.supportedValuesOf('timeZone')]),
            ).map(toOption),
        [company],
    )
    const currencies = useMemo(() => Intl.supportedValuesOf('currency').map(toOption), [])

    const onError = (error: unknown) => {
        const { code, message, fields } = getCollectError(error)
        if (code === COLLECT_ERROR_CODES.VALIDATION_FAILED) {
            Object.entries(fields).forEach(([field, fieldMessage]) =>
                setError(field as keyof CompanyInput, { message: fieldMessage }),
            )
        }
        toast.error(message)
    }

    const onSubmit = (values: CompanyInput) => {
        if (!company) {
            return createCompany.mutate(values, {
                onSuccess: () => toast.success('Company created'),
                onError,
            })
        }

        // Only what changed: sending the current invoice email again would cancel
        // a change that is waiting to be verified
        const changes = Object.fromEntries(
            Object.entries(values).filter(([key]) => dirtyFields[key as keyof CompanyInput]),
        ) as Partial<CompanyInput>

        updateCompany.mutate(changes, {
            onSuccess: (saved) => {
                reset(toFormValues(saved))
                toast.success('Company details saved')
            },
            onError,
        })
    }

    return (
        <Card className="p-4 md:p-6">
            <h2 className="mb-4 text-base font-semibold text-gray-900">
                {company ? 'Company details' : 'Set up your company'}
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                <Field id="name" label="Company name" error={errors.name?.message}>
                    <Input id="name" maxLength={COMPANY_LIMITS.NAME} {...register('name')} />
                </Field>
                <Field id="billingAddress" label="Billing address" error={errors.billingAddress?.message}>
                    <Textarea
                        id="billingAddress"
                        rows={3}
                        maxLength={COMPANY_LIMITS.BILLING_ADDRESS}
                        {...register('billingAddress')}
                    />
                </Field>
                <Field
                    id="invoiceEmail"
                    label="Invoice email"
                    hint="Received invoices are emailed here."
                    error={errors.invoiceEmail?.message}
                >
                    <Input id="invoiceEmail" type="email" {...register('invoiceEmail')} />
                </Field>
                <Field id="taxId" label="Tax ID (optional)" error={errors.taxId?.message}>
                    <Input id="taxId" maxLength={COMPANY_LIMITS.TAX_ID} {...register('taxId')} />
                </Field>

                <div className="grid gap-4 md:grid-cols-2">
                    <Field id="timeZone" label="Time zone" error={errors.timeZone?.message}>
                        <Controller
                            name="timeZone"
                            control={control}
                            render={({ field }) => (
                                <ReactSelect
                                    instanceId="timeZone"
                                    placeholder="Select a time zone"
                                    options={timeZones}
                                    currentValue={toOption(field.value)}
                                    handleSelectChange={(option) => field.onChange(option?.value ?? '')}
                                />
                            )}
                        />
                    </Field>
                    <Field id="defaultCurrency" label="Default currency" error={errors.defaultCurrency?.message}>
                        <Controller
                            name="defaultCurrency"
                            control={control}
                            render={({ field }) => (
                                <ReactSelect
                                    instanceId="defaultCurrency"
                                    placeholder="Select a currency"
                                    options={currencies}
                                    currentValue={toOption(field.value)}
                                    handleSelectChange={(option) => field.onChange(option?.value ?? '')}
                                />
                            )}
                        />
                    </Field>
                </div>

                <Field id="paymentTermsDays" label="Payment terms (days)" error={errors.paymentTermsDays?.message}>
                    <Input
                        id="paymentTermsDays"
                        type="number"
                        min={0}
                        max={COMPANY_LIMITS.PAYMENT_TERMS_MAX_DAYS}
                        {...register('paymentTermsDays', { valueAsNumber: true })}
                    />
                </Field>

                <label className="flex items-center gap-2 text-sm text-gray-900">
                    <input type="checkbox" className="h-4 w-4 accent-emerald-600" {...register('poNumberRequired')} />
                    Freelancers must enter a PO number
                </label>

                <Field
                    id="instructions"
                    label="Instructions for freelancers (optional)"
                    error={errors.instructions?.message}
                >
                    <Textarea
                        id="instructions"
                        rows={3}
                        maxLength={COMPANY_LIMITS.INSTRUCTIONS}
                        {...register('instructions')}
                    />
                </Field>

                <Button
                    type="submit"
                    disabled={isPending || (!!company && !isDirty)}
                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                >
                    {isPending ? 'Saving...' : company ? 'Save changes' : 'Create company'}
                </Button>
            </form>
        </Card>
    )
}
