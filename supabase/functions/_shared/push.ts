import * as webpush from 'jsr:@negrel/webpush@0.5.0'

const vapidKeys = await webpush.importVapidKeys(JSON.parse(Deno.env.get('VAPID_KEYS')!))

export const pushServer = await webpush.ApplicationServer.new({
  contactInformation: Deno.env.get('VAPID_CONTACT')!,
  vapidKeys,
})

// The push library has no timeout of its own: a stuck push service must not hold the whole run.
export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([promise, new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))])
}

// The push service refuses this subscription for good: gone, unknown or malformed.
export function isRejected(result: PromiseSettledResult<unknown>): boolean {
  if (result.status === 'fulfilled' || !(result.reason instanceof webpush.PushMessageError)) return false
  return result.reason.isGone() || [400, 403, 404].includes(result.reason.response.status)
}
