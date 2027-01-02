/* ============================================================================
 *  ✉️  Transactional email (password reset, verification) via Resend's REST
 *  API. No SDK needed. Without RESEND_API_KEY (local dev) the email is
 *  printed to the function log instead, so flows can still be tested.
 * ========================================================================== */

export async function sendEmail(to: string, subject: string, text: string): Promise<void> {
  const key = process.env.RESEND_API_KEY
  const from = process.env.EMAIL_FROM
  if (!key || !from) {
    console.log(`[email:dev] to=${to} subject=${subject}\n${text}`)
    return
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, subject, text }),
  })
  if (!res.ok) throw new Error(`Resend failed: ${res.status} ${await res.text()}`)
}
