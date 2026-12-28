import { time, type Event, type Trace } from './parse'

export type Span = {
  id: string
  kind: string
  parent: string | null
  start?: Event
  end?: Event
  records: Event[]
  notes: Event[]
  ambiguous?: boolean
}

export function describe(span: Span) {
  const { start, end, ambiguous } = span
  const outcome = ambiguous ? 'unknown' : !end ? 'incomplete' :
    end.status === 'ok' ? 'success' : end.status === 'error' ? 'error' : 'unknown'
  const duration = ambiguous ? undefined :
    time(end?.durationMs) ? { ms: end.durationMs, source: 'end.durationMs' } :
    time(start?.t) && time(end?.t) && end.t >= start.t
      ? { ms: end.t - start.t, source: 'end.t − start.t' } : undefined
  return { outcome, duration } as const
}

export function stream(span: Span) {
  const chunks = span.records.flatMap(e =>
    e.phase === 'update' && typeof e.streamChunk === 'string' ? [e.streamChunk] : [])
  return { text: chunks.length ? chunks.join('') : undefined,
    partial: !span.start || describe(span).outcome !== 'success' }
}

export function normalize(trace: Trace) {
  const events = [...trace.events].sort((a,b) => a.seq - b.seq)
  const spans = new Map<string, Span>()
  const warnings: string[] = []
  for (const e of events) {
    for (const key of ['t', 'wall', 'startedAt', 'durationMs']) {
      if ((key === 't' || key in e) && !time(e[key])) warnings.push('#' + e.seq + ': unavailable ' + key)
    }
    if (e.phase === 'note') continue
    let span = spans.get(e.id)
    if (!span) {
      span = { id: e.id, kind: e.kind, parent: e.parent ?? null, records: [], notes: [] }
      spans.set(e.id, span)
    }
    span.records.push(e)
    if (span.kind !== e.kind || span.parent !== (e.parent ?? null)) {
      warnings.push('#' + e.seq + ': conflicting kind or parent')
      span.ambiguous = true
      span.kind = 'unknown'
      span.parent = null
    }
    if (e.phase !== 'update') {
      if (span[e.phase]) {
        warnings.push('#' + e.seq + ': duplicate ' + e.phase)
        span.ambiguous = true
      } else span[e.phase] = e
    }
  }

  for (const e of events) {
    if (e.phase !== 'note' || !e.parent) continue
    const owner = spans.get(e.parent)
    if (owner) owner.notes.push(e)
    else warnings.push('#' + e.seq + ': missing note parent')
  }

  // Cache each parent chain once, including disconnected and cyclic components.
  const owner = new Map<string, string | null>()
  const roots: Span[] = []
  for (const span of spans.values()) {
    if (!span.start) warnings.push(span.id + ': missing start')
    if (!span.end) warnings.push(span.id + ': missing end')
    else if (!describe(span).duration) warnings.push(span.id + ': duration unavailable')
    if (!span.parent && span.kind === 'run') roots.push(span)
    const path = new Set<string>()
    let current: Span | undefined = span
    let root: string | null = null
    while (current) {
      if (owner.has(current.id)) {
        root = owner.get(current.id) ?? null
        break
      }
      if (path.has(current.id)) {
        warnings.push(current.id + ': parent cycle')
        break
      }
      path.add(current.id)
      if (!current.parent) {
        if (current.kind === 'run') root = current.id
        break
      }
      const child: string = current.id
      current = spans.get(current.parent)
      if (!current) warnings.push(child + ': missing parent')
    }
    for (const id of path) owner.set(id, root)
  }
  return { events, spans, warnings, roots, owner, generatedAt: trace.generatedAt }
}

export type Session = ReturnType<typeof normalize>

export function selectRun(session: Session, id: string) {
  const root = session.roots.find(r => r.id === id)
  if (!root) return
  const spans = [...session.spans.values()].filter(s => session.owner.get(s.id) === id)
  const events = session.events.filter(e =>
    session.owner.get(e.phase === 'note' ? e.parent ?? '' : e.id) === id)
  // Unassigned operations may belong to this run. Compile context is separate.
  const unassigned = [...session.spans.values()].some(s =>
    !session.owner.get(s.id) && s.kind !== 'compile')
  const closed = !unassigned && spans.every(s => {
    const { outcome } = describe(s)
    return s.start && s.end && s.records[0] === s.start && s.records.at(-1) === s.end &&
      (outcome === 'success' || outcome === 'error') &&
      root.start && root.end && s.start.seq >= root.start.seq && s.end.seq <= root.end.seq
  })
  return { root, closed, ...describe(root), spans, events,
    models: spans.filter(s => s.kind === 'model_call'),
    calls: spans.filter(s => s.kind === 'remote_call') }
}
