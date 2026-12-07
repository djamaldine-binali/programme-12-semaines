import { z } from 'npm:zod@4.6.7'
import { db } from '../_shared/db.ts'
import { sameSecret } from '../_shared/secret.ts'

// Called by the iPhone shortcut, which sends the period days it finds in Apple Health.
// Shortcuts joins dates into text easily but builds JSON arrays awkwardly, so both are accepted.
const body = z.object({
  token: z.string().max(200),
  days: z.union([z.string().max(20_000), z.array(z.string().max(40)).max(500)]),
})

// Same window as the shortcut's search: older days are deleted, the app only needs the last cycles.
const KEEP_DAYS = 180
const DAY_MS = 86_400_000

function realDay(value: string): boolean {
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

// Health dates may come with a time and an offset ("2026-11-30T00:00:00+01:00"): the calendar day is what counts.
function periodDays(raw: string | string[], oldest: string): string[] {
  const text = Array.isArray(raw) ? raw.join('\n') : raw
  const latest = new Date(Date.now() + DAY_MS).toISOString().slice(0, 10)
  const found = text.match(/\d{4}-\d{2}-\d{2}/g) ?? []
  return [...new Set(found)].filter((day) => realDay(day) && day >= oldest && day <= latest).sort()
}

const failure = () => Response.json({ error: "Les dates n'ont pas été enregistrées." }, { status: 500 })

Deno.serve(async (request) => {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })

  const parsed = body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: 'Demande invalide.' }, { status: 400 })
  if (!sameSecret(parsed.data.token, Deno.env.get('CYCLE_TOKEN'))) {
    return Response.json({ error: 'Code incorrect.' }, { status: 403 })
  }

  const oldest = new Date(Date.now() - KEEP_DAYS * DAY_MS).toISOString().slice(0, 10)
  const days = periodDays(parsed.data.days, oldest)
  // An empty answer from Health more likely means a broken sync than no period at all: keep what is stored.
  // The app shows when the shortcut last sent something, so a silent failure still shows up there.
  if (days.length === 0) return Response.json({ ok: true, saved: 0 })

  const receivedAt = new Date().toISOString()
  const { error: saveError } = await db.from('cycle_days').upsert(days.map((day) => ({ day, received_at: receivedAt })))
  if (saveError) return failure()

  // The shortcut sends every period day of its window, so a day missing from it was removed in Flo.
  const { error: removeError } = await db
    .from('cycle_days')
    .delete()
    .gte('day', days[0])
    .not('day', 'in', `(${days.join(',')})`)
  if (removeError) return failure()
  const { error: expireError } = await db.from('cycle_days').delete().lt('day', oldest)
  if (expireError) return failure()

  return Response.json({ ok: true, saved: days.length })
})
