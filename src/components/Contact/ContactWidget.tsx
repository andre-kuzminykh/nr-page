import { ArrowUp, Check, Mail, X } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { FORM_URL, RELAY_URL, SUPPORT_EMAIL } from '../../config/links'
import { L, lang } from '../../i18n/lang'
import { onOpenContact } from '../../lib/events'
import './Contact.css'

type Status = 'idle' | 'sending' | 'sent' | 'error'
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const TELEGRAM = /^@?[A-Za-z0-9_]{4,32}$/
const TIMEOUT_MS = 12000

/** One way of delivery: resolves when it answered OK within the time, rejects otherwise. */
function post(url: string, body: unknown): Promise<void> {
  const ctl = new AbortController()
  const t = window.setTimeout(() => ctl.abort(), TIMEOUT_MS)
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
    signal: ctl.signal,
  })
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status))
    })
    .finally(() => window.clearTimeout(t))
}

/** Sent when either way answers OK (Promise.any, written out for older engines). */
function either(ps: Promise<void>[]): Promise<void> {
  return new Promise((resolve, reject) => {
    let left = ps.length
    if (!left) reject(new Error('no way to send'))
    for (const p of ps) p.then(resolve, () => --left === 0 && reject(new Error('not sent')))
  })
}

/**
 * Write to the team from any block: a small button in the bottom-right corner opens a card with
 * the visitor's email or Telegram, a subject and (if they like) a message. It goes to the owner
 * twice — to Telegram through the relay and by email through FormSubmit — and counts as sent when
 * either arrives. If neither does, the card says so and offers a plain email.
 */
export function ContactWidget() {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [contact, setContact] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [trap, setTrap] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [tried, setTried] = useState(false)
  const [sentTo, setSentTo] = useState('')
  const launcher = useRef<HTMLButtonElement>(null)
  const first = useRef<HTMLInputElement>(null)
  const card = useRef<HTMLDivElement>(null)

  // “Contact sales” and the like open it with a subject already written in
  useEffect(
    () =>
      onOpenContact((s) => {
        if (s) setSubject((cur) => cur || s)
        setStatus((st) => (st === 'sent' ? 'idle' : st))
        setOpen(true)
      }),
    [],
  )

  // while it is open the deck does not turn on scroll or swipe; Escape closes it
  useEffect(() => {
    const root = document.documentElement
    if (!open) {
      delete root.dataset.contactOpen
      return
    }
    root.dataset.contactOpen = 'true'
    const t = window.setTimeout(() => first.current?.focus({ preventScroll: true }), 60)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
      }
    }
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (!card.current?.contains(t) && !launcher.current?.contains(t)) setOpen(false)
    }
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('pointerdown', onDown)
      delete root.dataset.contactOpen
    }
  }, [open])

  const close = () => {
    setOpen(false)
    launcher.current?.focus({ preventScroll: true })
  }

  const who = contact.trim()
  const contactOk = EMAIL.test(who) || TELEGRAM.test(who)
  const subjectOk = subject.trim().length > 0
  const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(
    [message.trim(), who && `${L('Reply to', 'Ответить')}: ${who}`].filter(Boolean).join('\n\n'),
  )}`

  const send = async (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!contactOk || !subjectOk || status === 'sending') return
    // a bot filled the hidden field: it is told “sent”, and nothing goes anywhere
    if (trap) {
      setStatus('sent')
      return
    }
    setStatus('sending')
    const page = window.location.href
    const fields = { contact: who, subject: subject.trim(), message: message.trim(), page, lang: lang() }
    const ways: Promise<void>[] = []
    if (RELAY_URL) ways.push(post(RELAY_URL, { site: 'neuronium.ai', kind: 'message', ...fields, website: trap }))
    if (FORM_URL)
      ways.push(post(FORM_URL, { _subject: `Neuronium: ${fields.subject}`, ...fields, _template: 'table', _captcha: 'false' }))
    try {
      await either(ways)
      setSentTo(who)
      setStatus('sent')
      setSubject('')
      setMessage('')
      setTried(false)
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className={`cw ${open ? 'is-open' : ''}`}>
      {open && (
        <div ref={card} className="cw__card" role="dialog" aria-modal="false" aria-labelledby={`${id}-t`}>
          <div className="cw__head">
            <div>
              <p id={`${id}-t`} className="cw__title">
                {L('Write to us', 'Напишите нам')}
              </p>
              <p className="cw__sub">{L('We reply by email or in Telegram.', 'Ответим на почту или в Telegram.')}</p>
            </div>
            <button type="button" className="cw__x" aria-label={L('Close', 'Закрыть')} onClick={close}>
              <X size={16} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>

          {status === 'sent' ? (
            <div className="cw__done" role="status">
              <span className="cw__tick" aria-hidden="true">
                <Check size={18} strokeWidth={2.2} />
              </span>
              <p>
                {L('Sent. We’ll reply to ', 'Отправлено. Ответим на ')}
                <strong>{sentTo}</strong>.
              </p>
              <button type="button" className="cw__again" onClick={() => setStatus('idle')}>
                {L('Write another', 'Написать ещё')}
              </button>
            </div>
          ) : (
            <form className="cw__form" onSubmit={send} noValidate>
              <label className={`cw__field ${tried && !contactOk ? 'is-bad' : ''}`}>
                <span>{L('Email or Telegram', 'Email или Telegram')}</span>
                <input
                  ref={first}
                  type="text"
                  name="contact"
                  autoComplete="email"
                  inputMode="email"
                  maxLength={200}
                  required
                  value={contact}
                  placeholder={L('you@company.com or @username', 'you@company.com или @username')}
                  aria-invalid={tried && !contactOk}
                  onChange={(e) => setContact(e.target.value)}
                />
              </label>
              <label className={`cw__field ${tried && !subjectOk ? 'is-bad' : ''}`}>
                <span>{L('Subject', 'Тема')}</span>
                <input
                  type="text"
                  name="subject"
                  maxLength={200}
                  required
                  value={subject}
                  placeholder={L('What is it about?', 'О чём хотите спросить?')}
                  aria-invalid={tried && !subjectOk}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </label>
              <label className="cw__field">
                <span>
                  {L('Message', 'Сообщение')} <em>{L('optional', 'необязательно')}</em>
                </span>
                <textarea name="message" rows={3} maxLength={5000} value={message} onChange={(e) => setMessage(e.target.value)} />
              </label>
              {/* left empty by people; bots fill it */}
              <input className="cw__trap" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={(e) => setTrap(e.target.value)} />

              <p className="cw__status" aria-live="polite">
                {tried && (!contactOk || !subjectOk)
                  ? !contactOk
                    ? L('Add the email or Telegram we should reply to.', 'Укажите почту или Telegram для ответа.')
                    : L('Add a subject.', 'Добавьте тему.')
                  : status === 'error' && (
                      <>
                        {L('Couldn’t send it right now. Write to ', 'Сейчас не получилось отправить. Напишите на ')}
                        <a href={mailto}>{SUPPORT_EMAIL}</a>
                        {L(' instead.', '.')}
                      </>
                    )}
              </p>

              <button type="submit" className="cw__send" disabled={status === 'sending'}>
                {status === 'sending' ? L('Sending…', 'Отправляем…') : L('Send', 'Отправить')}
                <ArrowUp size={15} strokeWidth={2} aria-hidden="true" />
              </button>
            </form>
          )}
        </div>
      )}

      <button
        ref={launcher}
        type="button"
        className="cw__launch"
        aria-expanded={open}
        aria-label={open ? L('Close the message form', 'Закрыть форму') : L('Write to us', 'Напишите нам')}
        onClick={() => (open ? close() : setOpen(true))}
      >
        {open ? <X size={18} strokeWidth={1.8} aria-hidden="true" /> : <Mail size={18} strokeWidth={1.7} aria-hidden="true" />}
        <span className="cw__label" aria-hidden="true">
          {L('Write to us', 'Напишите нам')}
        </span>
      </button>
    </div>
  )
}
