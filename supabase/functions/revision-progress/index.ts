import { z } from 'npm:zod@4.6.7'
import { corsHeaders, db } from '../_shared/db.ts'

// Called by the revision app, a public site without accounts: anyone can post here,
// so the size is bounded and only the last few rows are kept.
const MAX_LENGTH = 500_000
const KEEP_ROWS = 10

const ids = z.array(z.string().max(200)).max(2000)
const body = z.object({
  app: z.literal('revisions-s5'),
  savedOn: z.iso.date(),
  done: ids,
  todo: ids,
  answers: z.record(
    z.string().max(20),
    z.object({ right: z.boolean(), at: z.number(), missed: z.boolean().optional() }),
  ),
  stars: z
    .array(
      z.object({
        id: z.string().max(200),
        x: z.number().optional(),
        y: z.number().optional(),
        angle: z.number().optional(),
      }),
    )
    .max(500),
})

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

Deno.serve(async (request) => {
  const headers = corsHeaders(request)
  if (request.method === 'OPTIONS') return new Response(null, { headers })
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers })

  const text = await request.text()
  const parsed = body.safeParse(text.length > MAX_LENGTH ? null : parseJson(text))
  if (!parsed.success) return Response.json({ error: 'Demande invalide.' }, { status: 400, headers })

  const failure = () =>
    Response.json({ error: "La progression n'a pas été enregistrée." }, { status: 500, headers })
  const { data, error } = await db.from('revision_progress').insert({ progress: parsed.data }).select('id').single()
  if (error) return failure()
  const { error: cleanError } = await db
    .from('revision_progress')
    .delete()
    .lte('id', data.id - KEEP_ROWS)
  if (cleanError) return failure()
  return Response.json({ ok: true }, { headers })
})
