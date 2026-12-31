import { z } from 'npm:zod@4.6.7'
import { corsHeaders, db } from '../_shared/db.ts'
import { subscriptionSchema } from '../_shared/subscription.ts'

// The page that calls this is public: the cap keeps the table small, and a new phone
// receives nothing until its row is approved by hand.
const MAX_PHONES = 5

const body = z.object({ subscription: subscriptionSchema })

Deno.serve(async (request) => {
  const headers = corsHeaders(request)
  if (request.method === 'OPTIONS') return new Response(null, { headers })
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers })

  const parsed = body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: 'Inscription invalide.' }, { status: 400, headers })

  const { endpoint, keys } = parsed.data.subscription
  const { data, error } = await db.from('reward_alerts').select('endpoint, approved')
  if (error) return Response.json({ error: "L'inscription n'a pas été enregistrée." }, { status: 500, headers })

  const known = data.find((row) => row.endpoint === endpoint)
  if (known) return Response.json({ approved: known.approved }, { headers })
  if (data.length >= MAX_PHONES)
    return Response.json({ error: 'Trop de téléphones inscrits.' }, { status: 429, headers })

  const { error: insertError } = await db.from('reward_alerts').insert({ endpoint, ...keys })
  if (insertError) return Response.json({ error: "L'inscription n'a pas été enregistrée." }, { status: 500, headers })
  return Response.json({ approved: false }, { headers })
})
