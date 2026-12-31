import { z } from 'npm:zod@4.6.7'

// Push services of Apple, Google, Mozilla and Microsoft: nothing else may be stored as an endpoint.
const pushHosts = ['web.push.apple.com', 'fcm.googleapis.com', 'updates.push.services.mozilla.com']

function isPushService(endpoint: string): boolean {
  const url = URL.parse(endpoint)
  if (!url || url.protocol !== 'https:') return false
  return pushHosts.includes(url.hostname) || url.hostname.endsWith('.notify.windows.com')
}

export const subscriptionSchema = z.object({
  endpoint: z.string().max(1000).refine(isPushService),
  keys: z.object({ p256dh: z.string().max(200), auth: z.string().max(100) }),
})
