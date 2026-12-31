import * as webpush from 'jsr:@negrel/webpush@0.5.0'
import { db } from '../_shared/db.ts'
import { isRejected, pushServer, withTimeout } from '../_shared/push.ts'
import { reminderDue } from '../_shared/reminder.ts'
import { sameSecret } from '../_shared/secret.ts'

// Called every 15 minutes by pg_cron with a shared secret; the phone words the reminder itself.
Deno.serve(async (request) => {
  if (!sameSecret(request.headers.get('x-cron-secret'), Deno.env.get('CRON_SECRET'))) {
    return new Response('Forbidden', { status: 403 })
  }

  const { data, error } = await db
    .from('push_subscriptions')
    .select('endpoint, p256dh, auth, timezone, water_day, water_ml, water_goal_ml, last_drink_at, last_reminder_at')
  if (error) return Response.json({ error: error.message }, { status: 500 })

  const now = new Date()
  const due = data.filter((row) => reminderDue(row, now))
  const results = await Promise.allSettled(
    due.map((row) =>
      withTimeout(
        pushServer
          .subscribe({ endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } })
          .pushTextMessage('water', { ttl: 3600, urgency: webpush.Urgency.Normal, topic: 'water' }),
        10_000,
      ),
    ),
  )
  const rejected = due.filter((_, index) => isRejected(results[index]))
  for (const row of rejected) await db.from('push_subscriptions').delete().eq('endpoint', row.endpoint)
  const sent = due.filter((_, index) => results[index].status === 'fulfilled').map((row) => row.endpoint)
  if (sent.length > 0) {
    await db.from('push_subscriptions').update({ last_reminder_at: now.toISOString() }).in('endpoint', sent)
  }
  return Response.json({ due: due.length, sent: sent.length })
})
