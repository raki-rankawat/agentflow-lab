type Base = { id: string, label: string }
export type Rule = Base & (
  | { kind: 'run-status', expected: 'success' | 'error' }
  | { kind: 'peer-call', network: string, origin?: string, expected: 'success' | 'observed' }
  | { kind: 'tool-called' | 'tool-forbidden', tool: string, origin?: string, network?: string }
  | { kind: 'max-duration' | 'max-model-calls', max: number }
)
export type Suite = { version: 1, rules: Rule[] }

export const labels = {
  'peer-call': 'Peer call',
  'run-status': 'Run status',
  'max-duration': 'Maximum duration',
  'max-model-calls': 'Maximum model calls',
  'tool-called': 'Required tool',
  'tool-forbidden': 'Forbidden tool',
}

export function newRule(kind: Rule['kind'], id: string, demo = false): Rule {
  const base = { label: labels[kind], id }
  switch (kind) {
    case 'run-status': return { ...base, kind, expected: 'success' }
    case 'peer-call': return { ...base, kind, network: demo ? 'museum' : 'tidewhistle_guesthouse', expected: 'success' }
    case 'tool-called':
    case 'tool-forbidden': return { ...base, kind, tool: '' }
    case 'max-duration': return { ...base, kind, max: 300000 }
    case 'max-model-calls': return { ...base, kind, max: 4 }
  }
}

export function preset(demo = false): Suite {
  const kinds = ['peer-call','run-status','max-duration','max-model-calls'] as const
  return { version: 1, rules: kinds.map(k => newRule(k,k,demo)) }
}

const text = (v: unknown) => typeof v === 'string' && !!v.trim()
const optional = (v: unknown) => v === undefined || v === '' || text(v)

export function validate(suite: Suite): string | undefined {
  if (suite?.version !== 1 || !Array.isArray(suite.rules) || !suite.rules.length)
    return 'Use a version 1 suite with at least one rule.'
  const ids = new Set<string>()
  for (const [i,r] of suite.rules.entries()) {
    const prefix = 'Rule ' + (i + 1) + ': '
    if (!r || !text(r.label) || !text(r.id) || ids.has(r.id)) return prefix + 'Provide a label and unique ID.'
    ids.add(r.id)
    switch (r.kind) {
      case 'run-status':
        if (!['success','error'].includes(r.expected)) return prefix + 'Choose success or error.'
        break
      case 'peer-call':
        if (!text(r.network) || !optional(r.origin) || !['observed','success'].includes(r.expected))
          return prefix + 'Check the peer network, origin and expectation.'
        break
      case 'tool-called':
      case 'tool-forbidden':
        if (!text(r.tool) || !optional(r.origin) || !optional(r.network))
          return prefix + 'Enter an exact tool name and check optional filters.'
        break
      case 'max-duration':
      case 'max-model-calls':
        if (!Number.isFinite(r.max) || r.max < 0 || (r.kind === 'max-model-calls' && !Number.isSafeInteger(r.max)))
          return prefix + 'Use a nonnegative limit and whole numbers for counts.'
        break
      default: return prefix + 'Unknown rule type.'
    }
  }
}
