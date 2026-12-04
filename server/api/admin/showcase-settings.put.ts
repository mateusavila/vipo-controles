import { z } from 'zod'
import { showcaseDuration } from '../../../shared/showcase'

const schema = z.object({
  durationSeconds: z.number().int().min(showcaseDuration.min).max(showcaseDuration.max),
})

export default defineEventHandler(async event => {
  await requireAdmin(event)
  const { durationSeconds } = await readValidatedBody(event, body => schema.parse(body))
  return saveShowcaseSettings(event, durationSeconds)
})
