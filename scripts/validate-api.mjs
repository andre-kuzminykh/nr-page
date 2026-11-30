// The relay (api/contact.js), called with stand-ins for Vercel's request and response and for Telegram
// and the email provider: nothing is sent anywhere.
const { default: handler } = await import('../api/contact.js')
let failed = 0
const OFF = { RESEND_API_KEY: '', TELEGRAM_BOT_TOKEN: '', TELEGRAM_CHAT_ID: '' }
const call = async (method, body, env = {}) => {
  Object.assign(process.env, OFF, env)
  const out = { status: 0, json: null, headers: {} }
  const res = { status(c) { out.status = c; return this }, json(j) { out.json = j; return this }, setHeader(k, v) { out.headers[k] = v } }
  await handler({ method, body }, res)
  return out
}
let sent = []
const stand = (ok = true) => (globalThis.fetch = async (url, init) => { sent.push({ url, body: JSON.parse(init.body), auth: init.headers.Authorization }); return { ok } })
stand()
const ok = (name, cond, detail) => {
  if (!cond) failed++
  console.log(`${cond ? '✓' : '✗'} ${name}${detail ? ' — ' + detail : ''}`)
}
const BOTH = { RESEND_API_KEY: 'k', TELEGRAM_BOT_TOKEN: 't', TELEGRAM_CHAT_ID: '42' }
let r = await call('GET'); ok('GET → 405', r.status === 405 && r.headers.Allow === 'POST')
r = await call('POST', { contact: 'a@b.co', subject: 'Hi' }); ok('nothing configured → 503', r.status === 503 && sent.length === 0)
r = await call('POST', { contact: 'no pe', subject: 'Hi' }, BOTH); ok('bad contact → 400', r.status === 400)
r = await call('POST', { contact: 'a@b.co', subject: '' }, BOTH); ok('no subject → 400', r.status === 400)
r = await call('POST', { contact: 'a@b.co', subject: 'Hi', website: 'spam' }, BOTH); ok('honeypot → 200, nothing sent', r.status === 200 && sent.length === 0)
sent = []
r = await call('POST', JSON.stringify({ contact: 'anna@example.com', subject: 'Enterprise\r\nBcc: x@y.z', message: 'We are <140>.', site: 'neuronium.ai', page: 'https://neuronium.ai/#pricing' }), BOTH)
const tg = sent.find((x) => /api\.telegram\.org\/bott\/sendMessage/.test(x.url))
const em = sent.find((x) => /resend/.test(x.url))
ok('valid → 200, delivered to Telegram and by email', r.status === 200 && r.json.delivered.length === 2 && tg && em, JSON.stringify(r.json))
ok('Telegram: the owner\'s chat, the site, subject, message escaped, contact and page', tg.body.chat_id === '42' && /neuronium\.ai/.test(tg.body.text) && /&lt;140&gt;/.test(tg.body.text) && /anna@example\.com/.test(tg.body.text) && /#pricing/.test(tg.body.text))
ok('Email: Reply-To is the visitor, the subject has no line breaks, to support', em.body.reply_to === 'anna@example.com' && !/[\r\n]/.test(em.body.subject) && em.body.to[0] === 'support@neuronium.ai' && em.auth === 'Bearer k')
sent = []
r = await call('POST', { contact: '@anna_k', subject: 'Hi' }, BOTH)
ok('a Telegram handle is a contact too; no Reply-To then', r.status === 200 && sent.find((x) => /resend/.test(x.url)) && !('reply_to' in sent.find((x) => /resend/.test(x.url)).body))
sent = []
r = await call('POST', { contact: 'a@b.co', subject: 'Hi' }, { TELEGRAM_BOT_TOKEN: 't', TELEGRAM_CHAT_ID: '42' })
ok('Telegram only → 200, one message', r.status === 200 && sent.length === 1 && /telegram/.test(sent[0].url))
stand(false)
r = await call('POST', { contact: 'a@b.co', subject: 'Hi' }, BOTH); ok('both fail → 502', r.status === 502)
globalThis.fetch = async () => { throw new Error('net') }
r = await call('POST', { contact: 'a@b.co', subject: 'Hi' }, BOTH); ok('network error → 502', r.status === 502)

console.log(failed ? `\n${failed} check(s) failed` : '\nThe relay: all checks passed')
process.exit(failed ? 1 : 0)
