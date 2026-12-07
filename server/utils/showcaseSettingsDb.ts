import type { H3Event } from 'h3'
import { showcaseSettings } from '../database/schema'
import { showcaseDuration } from '../../shared/showcase'



const cachedSettings = defineCachedFunction(async (event: H3Event, _generation: string) => {
  const row = await identityDb(event).select().from(showcaseSettings).get()
  return { durationSeconds: row?.durationSeconds ?? showcaseDuration.default }
}, {
  name: 'showcase-settings',
  maxAge: 60 * 60 * 24 * 30,
  swr: false,
  getKey: (_event, version) => String(version),
})

export async function readShowcaseSettings(event: H3Event) {
  return cachedSettings(event, await publicCacheRevision(event))
}

export async function saveShowcaseSettings(event: H3Event, durationSeconds: number) {
  await identityDb(event).insert(showcaseSettings).values({ id: 1, durationSeconds })
    .onConflictDoUpdate({ target: showcaseSettings.id, set: { durationSeconds } })
  await readShowcaseSettings(event)
  return { durationSeconds }
}
