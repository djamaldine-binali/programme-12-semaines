import { z } from 'npm:zod@4.6.7'
import { corsHeaders, db } from '../_shared/db.ts'
import { sameSecret } from '../_shared/secret.ts'

// Called by the app to read back the period days the shortcut sent, and when it last sent them.
const body = z.object({ token: z.string().max(200) })

Deno.serve(async (request) => {
  const headers = corsHeaders(request)
  if (request.method === 'OPTIONS') return new Response(null, { headers })
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers })

  const parsed = body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: 'Demande invalide.' }, { status: 400, headers })
  if (!sameSecret(parsed.data.token, Deno.env.get('CYCLE_TOKEN'))) {
    return Response.json({ error: 'Code incorrect.' }, { status: 403, headers })
  }

  const { data, error } = await db.from('cycle_days').select('day, received_at').order('day')
  if (error) return Response.json({ error: 'Les dates ne sont pas disponibles.' }, { status: 500, headers })
  const sentAt = data.reduce<string | null>(
    (latest, row) => (latest === null || row.received_at > latest ? row.received_at : latest),
    null,
  )
  return Response.json({ days: data.map((row) => row.day), sentAt }, { headers })
})
