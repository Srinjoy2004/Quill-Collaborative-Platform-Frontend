const rawApiUrl = import.meta.env.VITE_API_URL?.trim() ?? ''
const rawWsUrl = import.meta.env.VITE_WS_URL?.trim() ?? ''

/** REST base URL. Empty string means "same origin". */
export const API_URL = rawApiUrl.replace(/\/+$/, '')

/** Yjs websocket base URL (without a trailing slash). */
export const WS_URL = (
  rawWsUrl ||
  `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws`
).replace(/\/+$/, '')

export const APP_NAME = 'Quill'
