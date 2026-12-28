type Base = Readonly<Record<string, unknown> & {
  seq: number
  kind: string
  parent?: string | null
}>
export type Event = Base & (
  | { phase: 'note', id?: string }
  | { phase: 'start' | 'update' | 'end', id: string }
)
export type Trace = { version: 1, events: readonly Event[], generatedAt?: string }
type Result = { ok: true, trace: Trace } | { ok: false, issue: string, index?: number }

const object = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
const name = (v: unknown) => typeof v === 'string' && v.trim().length > 0
export const time = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0

export function parseTrace(value: unknown): Result {
  if (!object(value)) return { ok: false, issue: 'Expected a JSON object.' }
  if (value.version !== 1) return { ok: false, issue: 'Missing or unsupported version. Use version 1.' }
  if (!Array.isArray(value.events)) return { ok: false, issue: 'Expected an events array.' }
  const seen = new Set<number>()
  for (const [index, e] of value.events.entries()) {
    const fail = (issue: string): Result => ({ ok: false, index, issue })
    if (!object(e)) return fail('Expected an event object.')
    if (typeof e.phase !== 'string' || !['start','update','end','note'].includes(e.phase)) return fail('Invalid phase.')
    if (!name(e.kind)) return fail('Missing event kind.')
    if (!time(e.seq) || !Number.isInteger(e.seq)) return fail('Expected a nonnegative integer seq.')
    if (seen.has(e.seq)) return fail('Duplicate seq.')
    seen.add(e.seq)
    if ((e.phase !== 'note' || e.id !== undefined) && !name(e.id)) return fail('Invalid or missing id.')
    if (e.parent != null && !name(e.parent)) return fail('Invalid parent.')
  }
  return { ok: true, trace: {
    version: 1, events: value.events as Event[],
    generatedAt: typeof value.generatedAt === 'string' ? value.generatedAt : undefined,
  } }
}

export async function readTrace(file: File): Promise<Result> {
  if (file.size > 10 * 1024 ** 2) return { ok: false, issue: 'Select a file up to 10 MiB.' }
  let text: string
  try { text = await file.text() }
  catch { return { ok: false, issue: 'Cannot read this file. Select it again.' } }
  try { return parseTrace(JSON.parse(text)) }
  catch { return { ok: false, issue: 'Invalid JSON. Select an intact runtime export.' } }
}
