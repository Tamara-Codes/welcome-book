import { sendTelegramMessage } from './telegram.js'

/** Best-effort Telegram ping to the admin. Never breaks the calling request. */
export async function notifyAdmin(text: string): Promise<void> {
  try {
    if (!process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_CHAT_ID) {
      console.log(`[notify:dev] ${text}`)
      return
    }
    await sendTelegramMessage(text)
  } catch (err) {
    console.error('notify failed', err)
  }
}
