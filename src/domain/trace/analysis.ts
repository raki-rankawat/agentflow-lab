import { describe, type selectRun, type Span } from './normalize'

export type Run = NonNullable<ReturnType<typeof selectRun>>
export const field = (s: Span | undefined, key: string) => {
  const value = s?.end?.[key] ?? s?.start?.[key] ?? s?.records.find(e => e[key] != null)?.[key]
  return typeof value === 'string' ? value : ''
}

export function breakdown(spans: Span[]) {
  const counts = { success: 0, error: 0, incomplete: 0, unknown: 0 }
  for (const s of spans) counts[describe(s).outcome]++
  return counts
}

export function analyze(run: Run) {
  const children = new Map<string, Span[]>()
  for (const s of run.spans) {
    if (!s.parent) continue
    const list = children.get(s.parent) ?? []
    list.push(s)
    children.set(s.parent, list)
  }
  type Row = { span: Span, depth: number, caller?: Span, remote?: Span }
  const rows: Row[] = []
  const stack: Row[] = [{ span: run.root, depth: 0 }]
  const peers = new Map<string, Span>()
  while (stack.length) {
    const row = stack.pop()!
    rows.push(row)
    const { span, caller, remote, depth } = row
    if (span.kind === 'agent' && remote && !peers.has(remote.id)) peers.set(remote.id, span)
    const list = children.get(span.id) ?? []
    for (let i = list.length - 1; i >= 0; i--) {
      stack.push({ span: list[i], depth: depth + 1,
        caller: span.kind === 'agent' ? span : caller,
        remote: span.kind === 'remote_call' ? span : remote })
    }
  }

  type Network = { id: string, origin: string, network: string, evidence: Span[] }
  type Link = { id: string, from: Network, to: Network, calls: Span[] }
  const nodes = new Map<string, Network>()
  const edges = new Map<string, Link>()
  function node(origin: string, network: string, span: Span) {
    const key = JSON.stringify([origin, network, origin && network ? null : span.id])
    let n = nodes.get(key)
    if (!n) {
      n = { id: 'n' + nodes.size, origin, network, evidence: [] }
      nodes.set(key,n)
    }
    if (!n.evidence.includes(span)) n.evidence.push(span)
    return n
  }
  for (const { span, caller } of rows) {
    if (span.kind === 'agent') node(field(span,'origin'), field(span,'network'), span)
    if (span.kind !== 'remote_call') continue
    const peer = peers.get(span.id)
    const from = node(field(span,'origin') || field(caller,'origin'), field(caller,'network'), caller ?? span)
    const to = node(field(span,'peerOrigin') || field(peer,'origin'),
      field(span,'network') || field(peer,'network'), span)
    const id = from.id + '-' + to.id
    const edge = edges.get(id) ?? { id, from, to, calls: [] }
    edge.calls.push(span)
    edges.set(id,edge)
  }
  return { rows, nodes: [...nodes.values()], edges: [...edges.values()],
    tools: run.spans.filter(s => s.kind === 'tool'),
    errors: run.spans.filter(s => describe(s).outcome === 'error')
      .sort((a,b) => a.end!.seq - b.end!.seq),
    timed: run.spans.filter(s => ['model_call','remote_call','tool'].includes(s.kind)) }
}
export type Analysis = ReturnType<typeof analyze>
