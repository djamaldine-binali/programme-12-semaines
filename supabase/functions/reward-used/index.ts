import * as webpush from 'jsr:@negrel/webpush@0.5.0'
import { z } from 'npm:zod@4.6.7'
import { corsHeaders, db } from '../_shared/db.ts'
import { isRejected, pushServer, withTimeout } from '../_shared/push.ts'

// Called by the revision app, a public site without accounts: anyone can post here,
// so only a few notifications can go out in a day.
const MAX_PER_DAY = 5
const DAY_MS = 24 * 60 * 60 * 1000
const WEEK_S = 7 * 24 * 60 * 60

const body = z.object({ app: z.literal('revisions-s5'), reward: z.string().trim().min(1).max(80) })

Deno.serve(async (request) => {
  const headers = corsHeaders(request)
  if (request.method === 'OPTIONS') return new Response(null, { headers })
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers })

  const parsed = body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: 'Demande invalide.' }, { status: 400, headers })

  const failure = (status: number) => Response.json({ error: "La notification n'est pas partie." }, { status, headers })
  const { reward } = parsed.data
  const since = new Date(Date.now() - DAY_MS).toISOString()
  const [uses, phones] = await Promise.all([
    db.from('reward_uses').select('id', { count: 'exact', head: true }).gte('used_at', since),
    db.from('reward_alerts').select('endpoint, p256dh, auth').eq('approved', true),
  ])
  if (uses.error || phones.error) return failure(500)
  if ((uses.count ?? 0) >= MAX_PER_DAY) return failure(429)

  const message = JSON.stringify({ title: 'Ticket utilisé', body: reward })
  const results = await Promise.allSettled(
    phones.data.map((row) =>
      withTimeout(
        pushServer
          .subscribe({ endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } })
          .pushTextMessage(message, { ttl: WEEK_S, urgency: webpush.Urgency.High }),
        10_000,
      ),
    ),
  )
  const rejected = phones.data.filter((_, index) => isRejected(results[index]))
  for (const row of rejected) await db.from('reward_alerts').delete().eq('endpoint', row.endpoint)

  // The ticket is only marked as used in the app once a phone has been told.
  if (!results.some((result) => result.status === 'fulfilled')) return failure(502)
  await db.from('reward_uses').insert({ reward })
  return Response.json({ ok: true }, { headers })
})
