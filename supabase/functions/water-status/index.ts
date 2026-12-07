import { z } from 'npm:zod@4.6.7'
import { corsHeaders, db } from '../_shared/db.ts'
import { drinkTimeAccepted } from '../_shared/reminder.ts'

// Sent by the phone after each change to the day's water, so that send-reminders knows when she falls behind.
// Only for a phone already subscribed: it updates a row, never creates one.
const body = z.object({
  endpoint: z.string().max(1000),
  day: z.iso.date(),
  totalMl: z.number().int().min(0).max(20_000),
  goalMl: z.number().int().min(250).max(10_000),
  lastDrinkAt: z.iso
    .datetime()
    .refine((at) => drinkTimeAccepted(at, new Date()))
    .nullable(),
})

Deno.serve(async (request) => {
  const headers = corsHeaders(request)
  if (request.method === 'OPTIONS') return new Response(null, { headers })
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers })

  const parsed = body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: 'Demande invalide.' }, { status: 400, headers })

  const { endpoint, day, totalMl, goalMl, lastDrinkAt } = parsed.data
  const { data, error } = await db
    .from('push_subscriptions')
    .update({ water_day: day, water_ml: totalMl, water_goal_ml: goalMl, last_drink_at: lastDrinkAt })
    .eq('endpoint', endpoint)
    .select('endpoint')
  if (error) return Response.json({ error: "L'eau du jour n'a pas été enregistrée." }, { status: 500, headers })
  if (data.length === 0) return Response.json({ error: 'Rappels non activés.' }, { status: 404, headers })
  return Response.json({ ok: true }, { headers })
})
