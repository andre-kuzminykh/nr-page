/**
 * “Write to us” → the owner's Telegram and email. A relay that can run as a Vercel Function (this file is
 * served at /api/contact); the site posts to it when VITE_RELAY_URL points here (README → Write to us).
 *
 * It takes { contact, subject, message, site, kind, page, lang, website } (`email` instead of `contact` works
 * too) and delivers what it is configured for, in the project's environment variables:
 *   TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID — a message to the owner's Telegram chat
 *   RESEND_API_KEY (+ CONTACT_TO, CONTACT_FROM) — an email through Resend (https://resend.com)
 * 200 when at least one of them took it; 503 when neither is configured; 502 when every one failed.
 * When the contact is an email address it is the Reply-To, so answering the email answers the visitor.
 */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const TELEGRAM = /^@?[A-Za-z0-9_]{4,32}$/
const line = (v, max) => String(v ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, max)
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept')
  if (req.method === 'OPTIONS') return res.status(204).json({})
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'method' })
  }
  const tg = process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID
  const mail = process.env.RESEND_API_KEY
  if (!tg && !mail) return res.status(503).json({ error: 'not-configured' })

  let body = req.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      body = null
    }
  }
  if (!body || typeof body !== 'object') return res.status(400).json({ error: 'invalid' })
  // a hidden field people leave empty: whatever fills it is not a person
  if (body.website) return res.status(200).json({ ok: true })

  const contact = line(body.contact ?? body.email, 200)
  const subject = line(body.subject, 200)
  const message = String(body.message ?? '').trim().slice(0, 5000)
  const site = line(body.site || 'neuronium.ai', 60)
  const page = line(body.page, 500)
  if (!(EMAIL.test(contact) || TELEGRAM.test(contact)) || !subject) return res.status(400).json({ error: 'invalid' })

  const ways = []
  if (tg)
    ways.push(
      fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID,
          parse_mode: 'HTML',
          disable_web_page_preview: true,
          text: `✉️ <b>${esc(site)}</b> · ${esc(subject)}\n\n${esc(message || '—')}\n\n👤 ${esc(contact)}${page ? `\n🔗 ${esc(page)}` : ''}`,
        }),
      }).then((r) => (r && r.ok ? 'telegram' : Promise.reject(new Error('telegram')))),
    )
  if (mail)
    ways.push(
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${mail}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM || 'Neuronium <hello@neuronium.ai>',
          to: [process.env.CONTACT_TO || 'support@neuronium.ai'],
          ...(EMAIL.test(contact) ? { reply_to: contact } : {}),
          subject: `[${site}] ${subject}`,
          text: `${message || '(no message)'}\n\n— ${contact}, from “Write to us” on ${site}${page ? `\n${page}` : ''}`,
        }),
      }).then((r) => (r && r.ok ? 'email' : Promise.reject(new Error('email')))),
    )
  const done = (await Promise.allSettled(ways)).filter((x) => x.status === 'fulfilled').map((x) => x.value)
  if (!done.length) return res.status(502).json({ error: 'send' })
  return res.status(200).json({ ok: true, delivered: done })
}
