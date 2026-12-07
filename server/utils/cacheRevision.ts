import { sql } from 'drizzle-orm'
import type { H3Event } from 'h3'
export async function publicCacheRevision(event: H3Event) {
  const row = await identityDb(event).get<{ revision: string }>(sql`SELECT revision FROM public_cache_revision WHERE id = 1`)
  if (!row) throw createError({ statusCode: 503, message: 'Execute db:migrate para preparar o cache.' })
  return row.revision
}
export async function invalidatePublicCache(event: H3Event) {
  await identityDb(event).run(sql`UPDATE public_cache_revision SET revision = lower(hex(randomblob(16))) WHERE id = 1`)
}
