import { evaluateSuite, type Result } from '../assertions/evaluate'
import type { Suite } from '../assertions/suite'
import { field, type Run } from '../trace/analysis'
import { describe } from '../trace/normalize'

export function transition(before: Result['status'], after: Result['status']) {
  if (before === after) return 'unchanged'
  if (before === 'inconclusive') return 'new evidence'
  if (after === 'inconclusive') return before === 'pass' ? 'lost evidence' : 'unresolved'
  return before === 'pass' ? 'regression' : 'improvement'
}

function metrics(run: Run) {
  return {
    durationMs: run.root.start && ['success','error'].includes(run.outcome) ? run.duration?.ms ?? null : null,
    modelCalls: run.closed ? run.models.length : null,
    remoteCalls: run.closed ? run.calls.length : null,
    errorSpans: run.closed ? run.spans.filter(s => describe(s).outcome === 'error').length : null,
  }
}

export function compareRuns(baseline: Run, candidate: Run, suite: Suite) {
  const a = metrics(baseline)
  const b = metrics(candidate)
  const first = evaluateSuite(baseline,suite)
  const second = evaluateSuite(candidate,suite)
  const input = field(baseline.root,'input')
  const other = field(candidate.root,'input')
  const task = !input.trim() || !other.trim() ? 'missing' : input === other ? 'matching' : 'different'
  const measurements = (Object.keys(a) as (keyof typeof a)[]).map(key => {
    const before = a[key]
    const after = b[key]
    return { key, before, after, delta: before === null || after === null ? null : after - before }
  })
  const assertions = first.map((before,i) => ({
    label: suite.rules[i].label, kind: suite.rules[i].kind, before, after: second[i],
    change: transition(before.status,second[i].status),
  }))
  return { version:suite.version, task, measurements, assertions }
}

export type Comparison = ReturnType<typeof compareRuns>

// Only controlled labels, numeric measurements and sequence references leave the page.
export function safeSummary(report: Comparison, baselineDemo:boolean, candidateDemo:boolean) {
  function source(alias:string, demo:boolean) {
    const ids = new Map<string,string>()
    function evidence(r:Result) {
      return { status:r.status, refs:r.evidence.map(e => {
        if (!ids.has(e.id)) ids.set(e.id, e.id === r.scope ? alias : alias + '-span-' + (ids.size + 1))
        return { span: ids.get(e.id), seq:e.seq }
      }) }
    }
    return { info:{ run:alias, source:demo ? 'synthetic' : 'recorded' }, evidence }
  }
  const a = source('baseline',baselineDemo)
  const b = source('candidate',candidateDemo)
  return {
    suiteVersion:report.version, task:report.task, baseline:a.info, candidate:b.info,
    measurements:report.measurements,
    assertions:report.assertions.map((row,i) => ({
      rule:i+1, kind:row.kind, change:row.change,
      baseline:a.evidence(row.before), candidate:b.evidence(row.after),
    })),
  }
}
