import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Delete, Eye, EyeOff, Lock, Mail, ScanFace, Smartphone, User, Zap } from 'lucide-react'
import { useLumo } from './ctx.jsx'
import { Button, Curves, Field, Header, Sheet } from './ui.jsx'

const okMail = (m) => /^\S+@\S+\.\S+$/.test(m)
const Logo = () => <div className="logo"><i><Zap size={18} aria-hidden /></i>Lumo</div>

export function Welcome() {
  const nav = useNavigate()
  return (
    <main className="screen welcome">
      <img src="/casa.webp" alt="" />
      <Logo />
      <div className="welcome-b">
        <h1 className="big">Tu casa,<br />al corriente.</h1>
        <p>Luz, agua, gas e internet. Paga todos tus recibos en un solo lugar.</p>
        <Button kind="accent" onClick={() => nav('/registro')}>Crear cuenta</Button>
        <p className="center">¿Ya tienes cuenta? <Link to="/entrar">Entrar</Link></p>
      </div>
    </main>
  )
}
function Password({ value, onChange, error, ...p }) {
  const [show, setShow] = useState(false)
  return <Field icon={Lock} label="Contraseña" type={show ? 'text' : 'password'} value={value} onChange={onChange} error={error} {...p}
    right={<button type="button" className="eye" aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setShow(!show)}>{show ? <EyeOff size={20} /> : <Eye size={20} />}</button>} />
}
const Hero = ({ children }) => <div className="auth-hero"><Curves /><Logo /><h1 className="big">{children}</h1></div>

export function Login() {
  const { s, set } = useLumo()
  const nav = useNavigate()
  const [mail, setMail] = useState(s.user.email)
  const [pass, setPass] = useState('')
  const [err, setErr] = useState({})
  const [face, setFace] = useState(false)
  useEffect(() => {
    if (!face) return
    const t = setTimeout(() => set({ session: true }), 1500)
    return () => clearTimeout(t)
  }, [face, set])
  const submit = (e) => {
    e.preventDefault()
    const m = mail.trim().toLowerCase(), x = {}
    if (!okMail(m)) x.mail = 'Escribe un correo válido, como nombre@correo.mx.'
    else if (m !== s.user.email) x.mail = 'No hay una cuenta con este correo. Revísalo o crea una cuenta.'
    if (pass.length < 8) x.pass = 'La contraseña tiene al menos 8 caracteres.'
    setErr(x)
    if (!Object.keys(x).length) nav('/codigo', { state: { phone: s.user.phone } })
  }
  return (
    <main className="screen auth">
      <Hero>Hola<br />de nuevo</Hero>
      <form className="auth-sheet" onSubmit={submit} noValidate>
        <p className="muted">Entra para ver y pagar tus recibos.</p>
        <Field icon={Mail} label="Correo" type="email" autoComplete="email" value={mail} onChange={(e) => setMail(e.target.value)} error={err.mail} />
        <Password value={pass} autoComplete="current-password" onChange={(e) => setPass(e.target.value)} error={err.pass} />
        <Link className="right" to="/olvide">¿Olvidaste tu contraseña?</Link>
        <Button type="submit">Entrar</Button>
        <Button kind="line" arrow={false} icon={ScanFace} onClick={() => setFace(true)}>Entrar con Face ID</Button>
        <p className="hint">Es una demostración: sirve cualquier contraseña de 8 caracteres. No uses una real.</p>
        <p className="center end">¿No tienes cuenta? <Link to="/registro">Crear cuenta</Link></p>
      </form>
      {face && <Sheet title="Face ID simulado" locked><div className="wait"><ScanFace className="pulse" size={64} strokeWidth={1.25} /><h2>Reconociendo tu rostro</h2><p className="muted">Simulación: no se usa la cámara.</p></div></Sheet>}
    </main>
  )
}
export function Register() {
  const nav = useNavigate()
  const [v, setV] = useState({ name: '', email: '', phone: '', pass: '' })
  const [err, setErr] = useState({})
  const on = (k) => (e) => setV({ ...v, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    const x = {}, phone = v.phone.replace(/\D/g, '')
    if (v.name.trim().length < 3) x.name = 'Escribe tu nombre.'
    if (!okMail(v.email.trim())) x.email = 'Escribe un correo válido, como nombre@correo.mx.'
    if (phone.length !== 10) x.phone = 'El celular debe tener 10 dígitos.'
    if (v.pass.length < 8) x.pass = 'Usa al menos 8 caracteres.'
    setErr(x)
    if (!Object.keys(x).length) nav('/codigo', { state: { phone, user: { name: v.name.trim(), email: v.email.trim().toLowerCase(), phone } } })
  }
  return (
    <main className="screen auth">
      <Hero>Crea tu<br />cuenta</Hero>
      <form className="auth-sheet" onSubmit={submit} noValidate>
        <Field icon={User} label="Nombre" autoComplete="name" value={v.name} onChange={on('name')} error={err.name} />
        <Field icon={Mail} label="Correo" type="email" autoComplete="email" value={v.email} onChange={on('email')} error={err.email} />
        <Field icon={Smartphone} label="Celular" type="tel" inputMode="numeric" autoComplete="tel-national" value={v.phone} onChange={on('phone')} error={err.phone} />
        <Password value={v.pass} autoComplete="new-password" onChange={on('pass')} error={err.pass} />
        <Button type="submit">Crear cuenta</Button>
        <p className="hint">Es una demostración: tus datos se quedan en este dispositivo y la contraseña no se guarda.</p>
        <p className="center end">¿Ya tienes cuenta? <Link to="/entrar">Entrar</Link></p>
      </form>
    </main>
  )
}
export function Forgot() {
  const { s } = useLumo()
  const [mail, setMail] = useState(s.user.email), [err, setErr] = useState(''), [sent, setSent] = useState(false)
  const nav = useNavigate()
  const submit = (e) => { e.preventDefault(); if (!okMail(mail.trim())) return setErr('Escribe un correo válido, como nombre@correo.mx.'); setErr(''); setSent(true) }
  return (
    <main className="screen pad">
      <Header fallback="/entrar" />
      <h1 className="h1">{sent ? 'Revisa tu correo' : 'Recupera tu acceso'}</h1>
      {sent ? <><p className="muted">Aquí llegaría un enlace a {mail.trim()} para elegir otra contraseña. En esta demostración no se envía ningún correo.</p><div className="end"><Button onClick={() => nav('/entrar', { replace: true })}>Volver a entrar</Button></div></>
        : <form className="stack fill" onSubmit={submit} noValidate><p className="muted">Escribe tu correo y te mandamos un enlace para elegir otra contraseña.</p>
          <Field icon={Mail} label="Correo" type="email" value={mail} onChange={(e) => setMail(e.target.value)} error={err} /><div className="end"><Button type="submit">Enviar enlace</Button></div></form>}
    </main>
  )
}
const newCode = () => String(Math.floor(100000 + Math.random() * 900000))
export function Code() {
  const { set, say } = useLumo()
  const { state } = useLocation()
  const nav = useNavigate()
  const [code, setCode] = useState(newCode)
  const [v, setV] = useState('')
  const [bad, setBad] = useState(false)
  const [left, setLeft] = useState(30)
  const phone = state?.phone
  useEffect(() => { if (!phone) nav('/entrar', { replace: true }); else say(`SMS simulado: tu código Lumo es ${code}`, 12000) }, [code, phone, nav, say])
  useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t) }, [left])
  useEffect(() => {
    if (v.length < 6) return
    const t = setTimeout(() => {
      if (v !== code) { setBad(true); setV(''); return }
      say('Listo, entraste a Lumo.')
      set((s) => ({ ...s, session: true, user: state.user ?? s.user }))
    }, 300)
    return () => clearTimeout(t)
  }, [v, code, set, say, state])
  const press = (d) => { setBad(false); setV((x) => (d === '<' ? x.slice(0, -1) : (x + d).slice(0, 6))) }
  const cb = useRef(press); cb.current = press
  useEffect(() => {
    const k = (e) => { if (/^\d$/.test(e.key)) cb.current(e.key); else if (e.key === 'Backspace') cb.current('<') }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [])
  return (
    <main className="screen pad">
      <Header fallback="/entrar" />
      <h1 className="h1">Revisa tu celular</h1>
      <p className="muted">Escribe el código de 6 dígitos que enviamos por SMS al número que termina en {phone?.slice(-4)}.</p>
      <div className="code" role="img" aria-label={`${v.length} de 6 dígitos escritos`}>{[...Array(6)].map((_, i) => <i key={i} className={(i === v.length ? 'now' : '') + (bad ? ' bad' : '')}>{v[i]}</i>)}</div>
      {bad && <p className="err" role="alert">Ese código no coincide. Escríbelo de nuevo.</p>}
      <p className="muted">¿No llegó? {left > 0 ? <b>Reenviar en 0:{String(left).padStart(2, '0')}</b> : <button type="button" className="link" onClick={() => { setCode(newCode()); setLeft(30); setV('') }}>Reenviar código</button>}</p>
      <div className="keys end">{['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '<'].map((d, i) => d === '' ? <span key={i} /> : <button type="button" key={i} className={d === '<' ? 'bare' : ''} aria-label={d === '<' ? 'Borrar' : d} onClick={() => press(d)}>{d === '<' ? <Delete size={24} /> : d}</button>)}</div>
    </main>
  )
}
