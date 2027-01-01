import {
  inquiryConfig,
  buildEmailBody,
  emailSubject,
  type InquiryData,
} from './ownerContent'

/** How the inquiry was delivered, so the UI can tailor the success copy. */
export type SubmitMode = 'endpoint' | 'mailto'

/**
 * Send an owner inquiry from the demo guide. Delivered via Web3Forms (the
 * shared form delivery in src/lib/forms.ts) so it lands in the inbox without
 * opening an email app; falls back to a pre-filled mailto only if no access key
 * is configured. Throws on failure so the caller can show an error.
 */
export async function submitInquiry(data: InquiryData): Promise<SubmitMode> {
  if (inquiryConfig.accessKey) {
    const res = await fetch(inquiryConfig.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: inquiryConfig.accessKey,
        subject: emailSubject,
        from_name: data.fullName,
        name: data.fullName,
        email: data.email,
        message: buildEmailBody(data),
      }),
    })
    const json = await res.json().catch(() => null)
    if (!res.ok || !json?.success) {
      throw new Error(`Submission failed with status ${res.status}`)
    }
    return 'endpoint'
  }

  // Fallback: open the user's email client with a pre-filled message.
  const href =
    `mailto:${inquiryConfig.email}` +
    `?subject=${encodeURIComponent(emailSubject)}` +
    `&body=${encodeURIComponent(buildEmailBody(data))}`
  window.location.href = href
  return 'mailto'
}
