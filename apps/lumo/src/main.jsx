import { StrictMode, useCallback, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import '@fontsource-variable/outfit'
import './styles.css'
import { isNative, onBack, onNotifyTap, paintBars } from './native.js'
import { Provider, useLumo } from './ctx.jsx'
import { Code, Forgot, Login, Register, Welcome } from './auth.jsx'
import { Add, Bills, Detail, Home, Pay, Profile, Receipt, Usage } from './pages.jsx'
import { Banner, Notices, Split } from './extras.jsx'
import { DARK, Service } from './services.jsx'

function App() {
  const { s, night, notice, preview } = useLumo()
  const { pathname, search } = useLocation()
  const first = useRef(true)
  // Al cambiar de pantalla: sube al inicio y lleva ahí el lector de pantalla.
  useEffect(() => {
    const el = document.querySelector('.screen')
    if (!el) return
    el.scrollTo(0, 0)
    const h = el.querySelector('h1')?.textContent
    document.title = h ? `${h} | Lumo` : 'Lumo'
    if (first.current) { first.current = false; return }
    if (el.contains(document.activeElement)) return // un campo ya tomó el foco
    el.tabIndex = -1; el.focus({ preventScroll: true })
  }, [pathname, s.session])
  const nav = useNavigate()
  const close = useCallback(() => preview(null), [preview])
  useEffect(() => onNotifyTap((p) => nav(p)), [nav])
  useEffect(() => onBack(() => nav('/', { replace: true })), [nav])
  const [, area, id] = pathname.split('/')
  const sid = area === 'servicio' ? id : area === 'recibo' ? s.bills.find((b) => b.id === id)?.serviceId : area === 'consumo' ? new URLSearchParams(search).get('servicio') : null
  const type = s.services.find((v) => v.id === sid)?.type
  const dark = (area === 'consumo' && type !== 'agua') || (!s.session && pathname === '/') || (DARK.includes(type) && !(area === 'recibo' && type === 'luz'))
  useEffect(() => paintBars(dark || night), [dark, night])
  return <>{notice && s.session && <Banner notice={notice} onClose={close} />}{s.session ? (
    <Routes key="in">
      <Route path="/" element={<Home />} /><Route path="/recibos" element={<Bills />} /><Route path="/recibo/:id" element={<Detail key={pathname} />} />
      <Route path="/pagar/:id" element={<Pay />} /><Route path="/comprobante/:id" element={<Receipt />} />
      <Route path="/consumo" element={<Usage />} /><Route path="/servicio/:id" element={<Service key={pathname} />} /><Route path="/agregar" element={<Add />} /><Route path="/avisos" element={<Notices />} /><Route path="/dividir/:id" element={<Split key={pathname} />} /><Route path="/perfil" element={<Profile />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  ) : (
    <Routes key="out">
      <Route path="/" element={<Welcome />} /><Route path="/entrar" element={<Login />} /><Route path="/registro" element={<Register />} />
      <Route path="/olvide" element={<Forgot />} /><Route path="/codigo" element={<Code />} /><Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )}</>
}
document.documentElement.classList.toggle('native', isNative)
createRoot(document.getElementById('root')).render(<StrictMode><HashRouter><div className="phone"><Provider><App /></Provider></div></HashRouter></StrictMode>)
