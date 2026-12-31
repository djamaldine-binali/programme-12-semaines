import { z } from 'npm:zod@4.6.7'

const ids = z.array(z.string().max(200)).max(2000)
const day = z.iso.date()

// What the revision app keeps on the device, as written by its currentProgress().
export const progressSchema = z.object({
  app: z.literal('revisions-s5'),
  savedOn: day,
  done: ids,
  todo: ids,
  answers: z.record(
    z.string().max(20),
    z.object({
      right: z.boolean(),
      at: z.number(),
      missed: z.boolean().optional(),
      left: z.int().optional(),
      rights: z.int().optional(),
    }),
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
  gifts: ids.optional(),
  rewards: z.array(z.int()).max(500).optional(),
  usedRewards: z.record(z.string().max(5), day).optional(),
})

export const MAX_LENGTH = 500_000

export function parseJson(text: string): unknown {
  if (text.length > MAX_LENGTH) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export async function hash(token: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}
