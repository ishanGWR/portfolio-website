import { FormEvent, useRef, useState } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import { Mail, Phone, MapPin, Sparkles, ChevronDown, ArrowUp, ArrowLeft, Code2, Users, Lightbulb, Check } from 'lucide-react'
import { usePortfolio, closePage } from '../portfolio/state'
import { EMAIL, PHONE, SOCIALS, WEB3FORMS_KEY } from './data'
import { css } from './styles'

const go = (open: string) => usePortfolio.setState({ open })
const reveal = { initial: { opacity: 0, y: 40 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 } }
const FIELDS = [['name', 'Full Name'], ['email', 'Email Address'], ['subject', 'Subject'], ['message', 'Message']] as const
const MAX = 1000
const empty = { name: '', email: '', subject: '', message: '' }

function Form() {
  const [data, setData] = useState(empty), [errors, setErrors] = useState<Partial<typeof empty>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle'), [note, setNote] = useState('')
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const bad: Partial<typeof empty> = {}
    FIELDS.forEach(([k, label]) => { if (!data[k].trim()) bad[k] = `${label} is required` })
    if (!bad.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) bad.email = 'Enter a valid email address'
    setErrors(bad)
    if (Object.keys(bad).length) return
    if (!WEB3FORMS_KEY) { setStatus('failed'); setNote('The form is not connected yet, so nothing was sent.'); return }
    setStatus('sending')
    try {
      const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: WEB3FORMS_KEY, ...data }) })
      const out = await res.json()
      if (!res.ok || !out.success) throw new Error(out.message)
      setStatus('sent'); setData(empty)
    } catch { setStatus('failed'); setNote('Your message could not be sent. Please try again or email me.') }
  }
  if (status === 'sent') return <motion.div className="glass done" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} role="status">
    <motion.span initial={{ rotate: -180, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ delay: 0.2, type: 'spring' }}><Check size={44} /></motion.span>
    <h3>Message sent!</h3><button onClick={() => setStatus('idle')}>Send another</button></motion.div>
  return <motion.form className="glass" onSubmit={submit} noValidate {...reveal}>
    {FIELDS.map(([k, label]) => {
      const props = { id: 'ct-' + k, name: k, placeholder: ' ', value: data[k], 'aria-invalid': !!errors[k], maxLength: k === 'message' ? MAX : 120,
        onChange: (e: { target: { value: string } }) => { setData({ ...data, [k]: e.target.value }); setErrors({ ...errors, [k]: undefined }) } }
      return <div className="field" key={k}>
        {k === 'message' ? <textarea rows={6} {...props} /> : <input type={k === 'email' ? 'email' : 'text'} {...props} />}
        <label htmlFor={'ct-' + k}>{label}</label>
        {errors[k] && <span className="err" role="alert">{errors[k]}</span>}
        {k === 'message' && <span className="count">{data.message.length}/{MAX}</span>}
      </div>
    })}
    <button className="send" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send Message →'}</button>
    {status === 'failed' && <p className="err" role="alert">{note} <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(data.message)}`}>Open in your email app</a></p>}
  </motion.form>
}

const Socials = () => <div className="row">{SOCIALS.map(s => s.url
  ? <a key={s.name} className="social" href={s.url} target="_blank" rel="noreferrer" aria-label={s.name}><b>{s.mark}</b><small>{s.name}</small></a>
  : <span key={s.name} className="social off" title="Link not added yet"><b>{s.mark}</b><small>[{s.name} link]</small></span>)}</div>

export default function ContactPage() {
  const page = useRef<HTMLDivElement>(null)
  const to = (id: string) => page.current!.querySelector('#' + id)!.scrollIntoView({ behavior: 'smooth' })
  const cards = [
    [Mail, 'Email', EMAIL || '[Your Email Address]', EMAIL ? `mailto:${EMAIL}` : ''],
    [Phone, 'Phone', PHONE || '[Your Phone Number]', PHONE ? `tel:${PHONE}` : ''],
    [MapPin, 'Location', 'India', ''],
    [Sparkles, 'Availability', 'Open to Opportunities', ''],
  ] as const
  const links = <div className="row">{['about', 'projects', 'skills', 'experience'].map(id => <button key={id} onClick={() => go(id)}>{id}</button>)}</div>
  return <MotionConfig reducedMotion="user">
    <motion.div ref={page} className="ct" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onPointerMove={e => {
      page.current!.style.setProperty('--mx', e.clientX + 'px'); page.current!.style.setProperty('--my', e.clientY + 'px') }}>
      <style>{css}</style>
      <div className="bg" aria-hidden>{Array.from({ length: 30 }, (_, i) => <i key={i} style={{ left: `${i * 41 % 100}%`, animationDelay: `${-i}s`, animationDuration: `${12 + i % 8}s` }} />)}</div>
      <nav><button onClick={closePage}><ArrowLeft size={14} /> City</button>{links}<button className="on">contact</button></nav>
      <header>
        <b className="cube" aria-hidden>{[0, 1, 2, 3, 4, 5].map(i => <s key={i} />)}</b><b className="ring" aria-hidden />
        <small>LET’S CONNECT</small>
        <h1>{'Let’s Build Something Extraordinary.'.split(' ').map((w, i) => <motion.span key={w} initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.18 }}>{w} </motion.span>)}</h1>
        <p>Have an idea, an exciting project, or an opportunity? I’m always open to connecting with creative minds and exploring new possibilities.</p>
        <p><small>Ishan · Student | Developer | Tech Enthusiast</small></p>
        <button className="scroll" aria-label="Scroll down" onClick={() => to('reach')}><ChevronDown /></button>
      </header>
      <section id="reach" className="grid">{cards.map(([Icon, title, value, href]) => {
        const body = <><Icon size={28} /><h3>{title}</h3><p>{title === 'Availability' && <i className="live" />}{value}</p></>
        return <motion.div key={title} {...reveal}>{href ? <a className="glass tile" href={href}>{body}</a> : <div className="glass tile">{body}</div>}</motion.div>
      })}</section>
      <section className="narrow"><h2>Send a Message</h2><Form /></section>
      <section><h2>Find Me Around The Web</h2><Socials /></section>
      <section><h2>Have Something Interesting in Mind?</h2>
        <p className="lead">I’m always excited to work on innovative projects, explore emerging technologies, collaborate with talented people and turn creative ideas into reality.</p>
        <div className="grid">{([[Code2, 'Freelance & Development Projects'], [Users, 'Technical Collaborations'], [Lightbulb, 'Creative & Event Technology']] as const).map(([Icon, title]) =>
          <motion.button key={title} className="glass tile" {...reveal} whileHover={{ y: -8 }} onClick={() => {
            const input = page.current!.querySelector<HTMLInputElement>('#ct-subject')
            if (input) { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, title); input.dispatchEvent(new Event('input', { bubbles: true })); input.scrollIntoView({ behavior: 'smooth', block: 'center' }) }
          }}><Icon size={28} /><h3>{title}</h3><small>Start a message</small></motion.button>)}</div>
      </section>
      <footer><h3>ISHAN</h3>{links}<Socials /><p>© {new Date().getFullYear()} Ishan Chouhan</p>
        <button onClick={() => page.current!.scrollTo({ top: 0, behavior: 'smooth' })}><ArrowUp size={16} /> Back to top</button></footer>
    </motion.div>
  </MotionConfig>
}
