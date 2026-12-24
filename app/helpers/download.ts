// Saves a file already fetched with the session cookie, so an error never replaces the page
export const saveBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
}

export const invoicePdfName = (invoiceNumber: string) =>
    `invoice-${invoiceNumber.replace(/[^\w.-]+/g, '-')}.pdf`
