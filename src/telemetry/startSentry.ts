import { breadcrumbsIntegration, init, makeBrowserOfflineTransport, makeFetchTransport } from '@sentry/react'

export const startSentry = () => {
  const dsn = import.meta.env.VITE_SENTRY_DSN
  if (!dsn) return
  init({
    dsn,
    environment: import.meta.env.MODE,
    transport: makeBrowserOfflineTransport(makeFetchTransport),
    dataCollection: { userInfo: false },
    // The address of a gift holds its picture, which must stay on the device.
    integrations: [breadcrumbsIntegration({ history: false })],
  })
}
