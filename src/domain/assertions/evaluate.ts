import { analyze, field, type Run } from '../trace/analysis'
import { describe, type Span } from '../trace/normalize'
import { validate, type Rule, type Suite } from './suite'

export type Result = {
  assertionId: string
  scope: string
  status: 'pass' | 'fail' | 'inconclusive'
  expected: string
  actual: string | number | null
  explanation: string
  evidence: { id: string, seq: number[] }[]
}

export function evaluateSuite(run: Run, suite: Suite): Result[] {
  const issue = validate(suite)
  if (issue) throw new Error(issue)
  const { rows, edges } = analyze(run)
  const peers = edges.flatMap(edge => edge.calls.map(span => ({
    span, network: edge.to.network, origin: edge.to.origin, tool: '',
  })))
  const tools = rows.filter(r => r.span.kind === 'tool').map(({span,caller}) => ({
    span, network: field(span,'network') || field(caller,'network'),
    origin: field(span,'origin') || field(caller,'origin'), tool: field(span,'tool'),
  }))

  function evaluate(rule: Rule): Result {
    function result(pass: boolean | null, expected: string, actual: Result['actual'],
      explanation: string, spans: Span[] = [run.root]): Result {
      return {
        assertionId: rule.id, scope: run.root.id, expected, actual, explanation,
        status: pass === null ? 'inconclusive' : pass ? 'pass' : 'fail',
        evidence: spans.map(s => ({ id: s.id,
          seq: s.records.filter(e => e.phase !== 'update' || e === s.records[0]).map(e => e.seq) })),
      }
    }
    if (rule.kind === 'run-status') {
      const known = run.outcome === 'success' || run.outcome === 'error'
      return result(known ? run.outcome === rule.expected : null, rule.expected, run.outcome,
        known ? 'Selected root terminal status.' : 'No definitive terminal status.')
    }
    if (rule.kind === 'max-duration') {
      const duration = run.duration
      const known = duration && run.root.start && ['success','error'].includes(run.outcome)
      return result(known ? duration.ms <= rule.max : null, '≤ ' + rule.max + ' ms',
        known ? duration.ms + ' ms' : null, known ? 'Elapsed from ' + duration.source : 'Completed duration unavailable.')
    }
    if (rule.kind === 'max-model-calls') {
      const count = run.models.length
      const pass = count > rule.max ? false : run.closed ? true : null
      return result(pass, '≤ ' + rule.max, count, pass === null ?
        'Incomplete evidence. Additional calls cannot be ruled out.' : 'Distinct observed model spans.',
        [run.root, ...run.models])
    }
    if (!('network' in rule || 'tool' in rule)) throw new Error('Unsupported rule')
    const peer = rule.kind === 'peer-call'
    const forbidden = rule.kind === 'tool-forbidden'
    const success = peer && rule.expected === 'success'
    const target = [peer ? '' : rule.tool, rule.network, rule.origin].filter(Boolean).join(' · ')
    const expected = (success ? 'Success: ' : forbidden ? 'Absent: ' : 'Observed: ') + target
    const candidates = peer ? peers : tools
    const criteria = { network:rule.network, origin:rule.origin, tool:peer ? '' : rule.tool }
    const keys = ['network','origin','tool'] as const
    const possible = candidates.filter(c => keys.every(k => !criteria[k] || !c[k] || criteria[k] === c[k]))
    const matches = possible.filter(c => keys.every(k => !criteria[k] || c[k] === criteria[k]))
    const hits = matches.filter(c => !success || describe(c.span).outcome === 'success')
    const ambiguity = !rule.origin && new Set(matches.map(c => c.origin)).size > 1 ?
      ' Multiple origins matched. Specify an origin to narrow the rule.' : ''
    const refs = possible.map(c => c.span)
    if (hits.length) return result(!forbidden, expected, hits.length,
      (success ? 'Matching successful calls.' : 'Matching executions observed.') + ambiguity, refs)
    if (!run.closed || possible.length !== matches.length)
      return result(null, expected, null, 'Incomplete capture or missing target identity.' + ambiguity, [run.root,...refs])
    return result(forbidden, expected, 0,
      (matches.length ? 'Matching calls ended without success.' : 'No matching execution observed in this trace.') + ambiguity,
      [run.root,...refs])
  }
  return suite.rules.map(evaluate)
}
