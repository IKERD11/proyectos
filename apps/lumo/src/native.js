// Diferencias entre el navegador y la app de Android.
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { App } from '@capacitor/app'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Share } from '@capacitor/share'

export const isNative = Capacitor.isNativePlatform()

export async function shareText(text) {
  if (isNative) { await Share.share({ title: 'Lumo', text, dialogTitle: 'Compartir comprobante' }); return 'compartido' }
  if (navigator.share) { await navigator.share({ text }); return 'compartido' }
  await navigator.clipboard.writeText(text)
  return 'copiado'
}
export async function saveImage(canvas, name) {
  if (isNative) {
    await Filesystem.writeFile({ path: `Lumo/${name}`, data: canvas.toDataURL('image/png').split(',')[1], directory: Directory.Documents, recursive: true })
    return 'Guardamos tu comprobante en Documentos, carpeta Lumo.'
  }
  const blob = await new Promise((r) => canvas.toBlob(r))
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  return 'Descargamos tu comprobante.'
}
// Iconos de la barra de estado claros sobre las pantallas oscuras.
export function paintBars(dark) {
  if (isNative) SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {})
}
// Botón o gesto Atrás: cierra la ventana abierta, regresa una pantalla o sale de la app.
export function onBack(goHome) {
  if (!isNative) return () => {}
  const h = App.addListener('backButton', () => {
    if (document.querySelector('.veil')) return document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    if (['', '#/', '#'].includes(location.hash)) return App.minimizeApp()
    if (window.history.state?.idx > 0) window.history.back()
    else goHome()
  })
  return () => h.then((x) => x.remove())
}

// ---- notificaciones (solo en la app; en el navegador se guarda la preferencia) ----
export async function askNotify() {
  if (!isNative) return true
  try {
    const p = await LocalNotifications.checkPermissions()
    return (p.display === 'granted' ? p : await LocalNotifications.requestPermissions()).display === 'granted'
  } catch { return false }
}
const card = (n, id, at) => ({ id, title: n.title, body: n.body, channelId: 'recibos', extra: { path: n.path }, schedule: { at, allowWhileIdle: true }, isExactNotification: false })
const channel = () => LocalNotifications.createChannel({ id: 'recibos', name: 'Recibos y consumo', description: 'Vencimientos y consumo fuera de lo normal', importance: 4 })
let queue = Promise.resolve()
// Sustituye todo lo programado por la lista nueva. En fila, para que dos cambios seguidos no se mezclen.
export function syncNotify(list) {
  if (!isNative) return
  queue = queue.then(async () => {
    const old = (await LocalNotifications.getPending()).notifications.filter((n) => n.id < 1000)
    if (old.length) await LocalNotifications.cancel({ notifications: old.map(({ id }) => ({ id })) })
    if (!list.length || (await LocalNotifications.checkPermissions()).display !== 'granted') return
    await channel()
    await LocalNotifications.schedule({ notifications: list.slice(0, 60).map((n, i) => card(n, i + 1, n.at)) })
  }).catch(() => {})
}
export async function notifyNow(n) {
  await channel()
  await LocalNotifications.schedule({ notifications: [card(n, 1000, new Date(Date.now() + 5000))] })
}
export function onNotifyTap(open) {
  if (!isNative) return () => {}
  const h = LocalNotifications.addListener('localNotificationActionPerformed', (a) => { const p = a.notification.extra?.path; if (p) open(p) })
  return () => h.then((x) => x.remove())
}
