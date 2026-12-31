import { z } from 'npm:zod@4.6.7'
import { corsHeaders, db } from '../_shared/db.ts'
import { hash, parseJson, progressSchema } from '../_shared/revision.ts'

// The revision app calls this when it opens, then regularly: it announces itself, gets its
// messages and rewards and, only while she shares it, leaves a copy of her progress.
// Anyone can call it, so a new device gets nothing until the admin approves it.
const MAX_PENDING = 5

const body = z.object({
  token: z.string().regex(/^[0-9a-f]{64}$/),
  label: z.string().trim().min(1).max(60),
  seen: z.array(z.string().max(100)).max(500).default([]),
  shares: z.boolean(),
  progress: progressSchema.optional(),
})

Deno.serve(async (request) => {
  const headers = corsHeaders(request)
  if (request.method === 'OPTIONS') return new Response(null, { headers })
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers })

  const parsed = body.safeParse(parseJson(await request.text()))
  if (!parsed.success) return Response.json({ error: 'Demande invalide.' }, { status: 400, headers })

  const failure = () => Response.json({ error: "Le serveur n'a pas répondu." }, { status: 500, headers })
  const { token, label, seen, shares, progress } = parsed.data
  const tokenHash = await hash(token)
  const { data: known, error } = await db.from('revision_devices').select('approved').eq('token_hash', tokenHash)
  if (error) return failure()

  if (known.length === 0) {
    const pending = await db
      .from('revision_devices')
      .select('token_hash', { count: 'exact', head: true })
      .eq('approved', false)
    if (pending.error) return failure()
    if ((pending.count ?? 0) >= MAX_PENDING) {
      return Response.json({ error: "Trop d'appareils en attente." }, { status: 429, headers })
    }
    const added = await db.from('revision_devices').insert({ token_hash: tokenHash, label })
    return added.error ? failure() : Response.json({ approved: false }, { headers })
  }
  if (!known[0].approved) return Response.json({ approved: false }, { headers })

  const now = new Date().toISOString()
  // Once she stops sharing, the copy is erased.
  const copy = shares ? { progress, progress_at: now } : { progress: null, progress_at: null }
  if (!shares || progress) {
    const saved = await db
      .from('revision_devices')
      .update({ shares, ...copy })
      .eq('token_hash', tokenHash)
    if (saved.error) return failure()
  }
  if (seen.length > 0) {
    const marked = await db.from('revision_messages').update({ seen_at: now }).in('id', seen).is('seen_at', null)
    if (marked.error) return failure()
  }

  const [messages, rewards] = await Promise.all([
    db.from('revision_messages').select('id, kind, title, body').order('sent_at'),
    db.from('revision_rewards').select('stars, name, photo').order('stars'),
  ])
  if (messages.error || rewards.error) return failure()
  // A reward she has not reached yet stays a surprise, even for someone reading the answer.
  const starCount = messages.data.filter((message) => message.kind === 'star').length
  return Response.json(
    {
      approved: true,
      messages: messages.data,
      rewards: rewards.data.map((reward) => (reward.stars <= starCount ? reward : { stars: reward.stars })),
    },
    { headers },
  )
})
