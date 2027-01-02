import { sendEmail } from './email.js'

/** Tell the admin (ADMIN_EMAILS) by email that something happened. Best-effort:
 *  never breaks the calling request. Without an email service set up, it is logged. */
export async function notifyAdmin(text: string): Promise<void> {
  try {
    const admins = (process.env.ADMIN_EMAILS ?? '').split(',').map((e) => e.trim()).filter(Boolean)
    if (!admins.length) {
      console.log(`[notify:dev] ${text}`)
      return
    }
    const subject = text.split('\n')[0].slice(0, 120)
    await Promise.all(admins.map((to) => sendEmail(to, subject, text)))
  } catch (err) {
    console.error('notify failed', err)
  }
}
