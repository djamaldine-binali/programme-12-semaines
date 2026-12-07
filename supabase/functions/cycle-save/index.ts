import { z } from 'npm:zod@4.6.7'
import { db } from '../_shared/db.ts'
import { sameSecret } from '../_shared/secret.ts'

// Called by the iPhone shortcut, which sends the period days it finds in Apple Health.
// Shortcuts joins dates into text easily but builds JSON arrays awkwardly, so both are accepted.
const body = z.object({
  token: z.string().max(200),
  days: z.union([z.string().max(20_000), z.array(z.string().max(40)).max(500)]),
})

const MAX_AGE_DAYS = 400
const DAY_MS = 86_400_000

function realDay(value: string): boolean {
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

// Health dates may come with a time and an offset ("2026-11-30T00:00:00+01:00"): the calendar day is what counts.
function periodDays(raw: string | string[]): string[] {
  const text = Array.isArray(raw) ? raw.join('\n') : raw
  const oldest = new Date(Date.now() - MAX_AGE_DAYS * DAY_MS).toISOString().slice(0, 10)
  const latest = new Date(Date.now() + DAY_MS).toISOString().slice(0, 10)
  const found = text.match(/\d{4}-\d{2}-\d{2}/g) ?? []
  return [...new Set(found)].filter((day) => realDay(day) && day >= oldest && day <= latest).sort()
}

Deno.serve(async (request) => {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405 })

  const parsed = body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: 'Demande invalide.' }, { status: 400 })
  if (!sameSecret(parsed.data.token, Deno.env.get('CYCLE_TOKEN'))) {
    return Response.json({ error: 'Code incorrect.' }, { status: 403 })
  }

  const days = periodDays(parsed.data.days)
  // An empty answer from Health more likely means a broken sync than no period at all: keep what is stored.
  if (days.length === 0) return Response.json({ ok: true, saved: 0 })

  // The shortcut sends every period day of its search window, so that window is replaced as a whole:
  // a day removed in Flo disappears here too.
  const { error: deleteError } = await db.from('cycle_days').delete().gte('day', days[0])
  if (deleteError) return Response.json({ error: "Les dates n'ont pas été enregistrées." }, { status: 500 })
  const { error } = await db.from('cycle_days').insert(days.map((day) => ({ day })))
  if (error) return Response.json({ error: "Les dates n'ont pas été enregistrées." }, { status: 500 })

  return Response.json({ ok: true, saved: days.length })
})
