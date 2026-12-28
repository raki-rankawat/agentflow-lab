import { Reference } from '../traces/Selection'
import type { Section } from '../../components/navigation'
import Compare from './Compare'
import type { Session } from '../../domain/trace/normalize'
import { useRef, useState } from 'react'
import { labels, newRule, preset, validate, type Rule } from '../../domain/assertions/suite'
import { evaluateSuite, type Result } from '../../domain/assertions/evaluate'
import type { Run } from '../../domain/trace/analysis'

function Editor({ rule:r, change }: { rule:Rule, change:(r:Rule) => void }) {
  return <>
    <label>Label<input value={r.label} onChange={e => change({...r,label:e.target.value})}/></label>
    {r.kind === 'run-status' && <label>Expected status
      <select value={r.expected} onChange={e => change({...r,expected:e.target.value === 'success' ? 'success':'error'})}>
        <option>success</option><option>error</option>
      </select>
    </label>}
    {r.kind === 'peer-call' && <label>Requirement
      <select value={r.expected} onChange={e => change({...r,expected:e.target.value === 'success' ? 'success':'observed'})}>
        <option value="success">At least one success</option><option value="observed">At least one call</option>
      </select>
    </label>}
    {'tool' in r && <label>Exact tool name<input value={r.tool} onChange={e => change({...r,tool:e.target.value})}/></label>}
    {('tool' in r || r.kind === 'peer-call') && <>
      <label>Network {r.kind !== 'peer-call' && '(optional)'}<input value={r.network ?? ''} onChange={e => change({...r,network:e.target.value})}/></label>
      <label>Origin (optional)<input value={r.origin ?? ''} onChange={e => change({...r,origin:e.target.value})}/></label>
    </>}
    {'max' in r && <label>{r.kind === 'max-duration' ? 'Elapsed ≤ (ms)' : 'Calls ≤'}
      <input type="number" min="0" step={r.kind === 'max-duration' ? 'any' : 1}
        value={Number.isNaN(r.max) ? '' : r.max} onChange={e => change({...r,max:e.target.valueAsNumber})}/>
    </label>}
  </>
}

export function Results({ results, names }: { results: Result[], names:string[] }) {
  return <div aria-live="polite">
    <h4 className="my-4 font-semibold">Run {results[0].scope} · {['pass','fail','inconclusive'].map(status =>
      results.filter(r => r.status === status).length + ' ' + status).join(' · ')}</h4>
    <div className="overflow-auto">
      <table className="w-full text-left">
        <thead><tr>{['Rule','Result','Expected','Actual','Explanation and evidence'].map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{results.map((r,i) => <tr key={r.assertionId}>
          <td>{names[i]}</td><td className={r.status === 'pass' ? 'success' : r.status === 'fail' ? 'error' : 'unknown'}>{r.status}</td>
          <td>{r.expected}</td><td>{r.actual ?? 'N/A'}</td>
          <td>{r.explanation}<div className="font-mono text-xs text-indigo-200">
            {r.evidence.map(e => <Reference key={e.id} evidence={e}/>)}
          </div></td>
        </tr>)}</tbody>
      </table>
    </div>
  </div>
}

function Runner({ run, rules }: { run:Run, rules:Rule[] }) {
  const [results,setResults] = useState<Result[]>()
  const suite = { version:1 as const, rules }
  const issue = validate(suite)
  return <>
    {issue && <p role="alert">{issue}</p>}
    <button className="bg-indigo-600" disabled={!!issue} onClick={() => setResults(evaluateSuite(run,suite))}>Run test</button>
    {results && <Results results={results} names={rules.map(r => r.label)}/>}
  </>
}

export default function Assertions({ run, demo, source, section = 'assertions' }: { section?:Section, run:Run, demo:boolean, source?:{session:Session,name:string} }) {
  const [rules,setRules] = useState(() => preset(demo).rules)
  const [kind,setKind] = useState<Rule['kind']>('tool-called')
  const [revision,setRevision] = useState(0)
  const next = useRef(0)
  function edit(updated:Rule[]) {
    setRules(updated)
    setRevision(n => n + 1)
  }
  return <>
  <section hidden={section !== 'assertions'} id="assertions" className="panel space-y-4">
    <h2>Rule editor · Suite v1</h2>
    <p>Check recorded evidence for {run.root.id} locally. Passing checks cannot establish factual accuracy or safety.</p>
    {rules.map((r,i) => <fieldset key={r.id}>
      <legend>{i+1} · {labels[r.kind]}</legend>
      <Editor rule={r} change={updated => edit(rules.map(item => item === r ? updated : item))}/>
      <button aria-label={'Remove rule ' + (i+1)} onClick={() => edit(rules.filter(item => item !== r))}>Remove</button>
    </fieldset>)}
    <div className="flex flex-wrap gap-2">
      <select aria-label="New rule type" value={kind} onChange={e => setKind(e.target.value as Rule['kind'])}>
        {Object.entries(labels).map(([k,label]) => <option value={k} key={k}>{label}</option>)}
      </select>
      <button onClick={() => edit([...rules,newRule(kind,'custom-' + next.current++,demo)])}>Add rule</button>
      <button onClick={() => edit(preset(demo).rules)}>Reset suite</button>
    </div>
    <Runner key={JSON.stringify([run.root.id,revision])} run={run} rules={rules}/>
  </section>
  <div hidden={section !== 'compare'}>
  {source && <Compare baseline={run} suite={{version:1,rules}} source={{...source,demo}}/>}
  </div>
  </>
}
