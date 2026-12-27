import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { schedule } from './avisos.js'
import { syncNotify } from './native.js'
import { migrate, runAutopay, seed, todayOf } from './store.js'

const KEY = 'lumo-v1'
const Ctx = createContext(null)
export const useLumo = () => useContext(Ctx)

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if ([1, 2, 3].includes(s?.v)) return migrate(s)
  } catch { /* datos ilegibles: se empieza de nuevo */ }
  return seed()
}

export function Provider({ children }) {
  const [state, setState] = useState(() => runAutopay(load()).state)
  const [toast, setToast] = useState(null)
  const [notice, preview] = useState(null)
  const [night, setNight] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)
  const ref = useRef(state)
  // ref permite leer el estado más reciente dentro de temporizadores
  const set = useCallback((next) => {
    ref.current = typeof next === 'function' ? next(ref.current) : { ...ref.current, ...next }
    setState(ref.current)
  }, [])
  const say = useCallback((text, ms = 3200) => setToast({ text, ms, id: Date.now() + Math.random() }), [])
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* sin almacenamiento */ } }, [state])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), toast.ms)
    return () => clearTimeout(t)
  }, [toast])
  useEffect(() => {
    const m = matchMedia('(prefers-color-scheme: dark)'), f = () => setNight(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  const { theme, size } = state.look, night2 = theme === 'auto' ? night : theme === 'dark'
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = night2 ? 'dark' : 'light'
    document.documentElement.style.setProperty('--z', size)
    document.documentElement.dataset.size = size > 1.2 ? 'xl' : size > 1 ? 'l' : 'm'
  }, [night2, size])
  // Reprograma los avisos del teléfono cuando cambia algo que los afecta.
  const { bills, services, notify, reminders, offset, session } = state
  useEffect(() => {
    const t = setTimeout(() => syncNotify(session ? schedule(ref.current, todayOf(ref.current)) : []), 600)
    return () => clearTimeout(t)
  }, [bills, services, notify, reminders, offset, session])
  return (
    <Ctx.Provider value={{ s: state, set, latest: () => ref.current, say, today: todayOf(state), notice, preview, night: night2 }}>
      {children}
      <div className="toast-zone" role="status" aria-live="polite">{toast && <div className="toast" key={toast.id}>{toast.text}</div>}</div>
    </Ctx.Provider>
  )
}
