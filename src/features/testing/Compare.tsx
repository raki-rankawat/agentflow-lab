import { Reference, Selection } from '../traces/Selection'
import Evidence from '../traces/Evidence'
import { useMemo, useRef, useState } from 'react'
import { compareRuns, safeSummary, type Comparison } from '../../domain/comparison/compare'
import { normalize, selectRun, type Session, type Span } from '../../domain/trace/normalize'
import { readTrace } from '../../domain/trace/parse'
import type { Run } from '../../domain/trace/analysis'
import { validate, type Suite } from '../../domain/assertions/suite'
import type { Result } from '../../domain/assertions/evaluate'
import { candidate } from '../../fixtures/candidate'

type Source = { session:Session, name:string, demo:boolean }
const titles = { durationMs:'Duration (ms)', modelCalls:'Model calls', remoteCalls:'Remote calls', errorSpans:'Error spans' }
const number = (v:number|null) => v === null ? 'N/A' : v.toLocaleString('en-US',{maximumFractionDigits:4})

function Outcome({ result }: { result:Result }) {
  return <td>
    <strong>{result.status}</strong> · {result.actual ?? 'N/A'}
    <details>
      <summary className="cursor-pointer text-indigo-200">Evidence</summary>
      {result.explanation}
      {result.evidence.map(e => <Reference key={e.id} evidence={e}/>)}
    </details>
  </td>
}

export function Report({ report, candidateRun }: { report:Comparison, candidateRun?:Run }) {
  const [pickedId,setPickedId] = useState<string>()
  const panel = useRef<HTMLElement>(null)
  const spans = useMemo(() => new Map(candidateRun?.spans.map(s => [s.id,s])),[candidateRun])
  const picked = pickedId ? spans.get(pickedId) : undefined
  const candidateSelection = {
    spans, inspect: (items:Span[]) => {
      setPickedId(items[0].id)
      requestAnimationFrame(() => {
        panel.current?.focus({preventScroll:true})
        panel.current?.scrollIntoView({block:'start'})
      })
    },
  }
  return <>
    {report.task !== 'matching' && <p role="alert">Task inputs are {report.task}. These runs may represent different tasks.</p>}
    {report.measurements.some(m => m.delta === null) && <p role="alert">Evidence is incomplete. Unavailable measurements are shown as N/A.</p>}
    <div className="overflow-auto">
      <table className="w-full text-left">
        <caption className="text-left">Change = candidate − baseline. Only a pass changing to a fail is a regression.</caption>
        <thead><tr><th>Measurement</th><th>Baseline</th><th>Candidate</th><th>Change</th></tr></thead>
        <tbody>{report.measurements.map(m => <tr key={m.key}>
          <td>{titles[m.key]}</td><td>{number(m.before)}</td><td>{number(m.after)}</td>
          <td>{m.delta !== null && m.delta > 0 && '+'}{number(m.delta)}</td>
        </tr>)}</tbody>
      </table>
      <table className="mt-5 w-full text-left">
        <thead><tr><th>Rule and expectation</th><th>Baseline</th><th>Candidate</th><th>Transition</th></tr></thead>
        <tbody>{report.assertions.map(row => <tr key={row.before.assertionId}>
          <td>{row.label}<div className="text-slate-400">{row.before.expected}</div></td>
          <Outcome result={row.before}/><Selection.Provider value={candidateSelection}><Outcome result={row.after}/></Selection.Provider>
          <td className={row.change === 'regression' ? 'error' : row.change === 'improvement' ? 'success' : ''}>{row.change}</td>
        </tr>)}</tbody>
      </table>
    </div>
    {picked && candidateRun &&
      <section ref={panel} tabIndex={-1} aria-label="Candidate evidence" className="panel evidence">
        <button className="float-right" onClick={() => setPickedId(undefined)}>Close</button>
        <h3>Candidate · {candidateRun.root.id}</h3>
        <Evidence key={picked.id} spans={[picked]}/>
      </section>}
  </>
}

function download(report:Comparison, a:boolean, b:boolean) {
  const blob = new Blob([JSON.stringify(safeSummary(report,a,b),null,2)],{type:'application/json'})
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'agentflow-comparison.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href),1000)
}

export default function Compare({ baseline, source, suite }: { baseline:Run, source:Source, suite:Suite }) {
  const [sourceKey,setSourceKey] = useState(0)
  const [other,setOther] = useState<Source>()
  const [id,setId] = useState('')
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  const pending = useRef(0)
  const picker = useRef<HTMLInputElement>(null)
  function choose(next?:Source) {
    pending.current++
    setBusy(false)
    setError('')
    setSourceKey(n => n + 1)
    setOther(next)
    setId(next?.session.roots[0]?.id ?? '')
  }
  async function read(file:File) {
    const key = ++pending.current
    setBusy(true)
    setError('')
    const result = await readTrace(file)
    if (pending.current !== key) return
    setBusy(false)
    if (!result.ok) return setError(result.issue)
    const session = normalize(result.trace)
    if (!session.roots.length) return setError('No candidate root run found. Select another export.')
    choose({session,name:file.name,demo:false})
  }
  const run = useMemo(() => other && selectRun(other.session,id),[id,other])
  const issue = validate(suite)
  const report = useMemo(() => run && !issue ? compareRuns(baseline,run,suite) : undefined,
    [baseline,run,issue,suite])
  return <section id="compare" className="panel space-y-4">
    <h2>Compare runs</h2>
    <p>Both recordings use the current assertion suite. Changes update automatically without re-executing agents.</p>
    <p><b>Baseline</b> · {source.demo ? 'Synthetic' : 'Recorded'} · {source.name} · {baseline.root.id} <a className="underline" href="#baseline">Change root</a></p>
    <div className="flex flex-wrap gap-2">
      <input hidden ref={picker} type="file" accept=".json,application/json" onChange={e => {
        const file = e.target.files?.[0]
        e.target.value = ''
        if (file) void read(file)
      }}/>
      <button className="bg-indigo-600" onClick={() => picker.current?.click()}>{busy ? 'Reading…' : 'Import candidate'}</button>
      {source.session.roots.length > 1 && <button onClick={() => {
        choose(source)
        setId(source.session.roots.find(r => r.id !== baseline.root.id)!.id)
      }}>Another root from this trace</button>}
      <button onClick={() => choose({session:normalize(candidate),name:'Museum fallback',demo:true})}>Use synthetic candidate</button>
      {(other || busy || error) && <button onClick={() => choose()}>Clear candidate</button>}
    </div>
    {error && <p role="alert">{error} Candidate selection unchanged.</p>}
    {other && <label className="block"><b>Candidate</b> · {other.demo ? 'Synthetic' : 'Recorded'} · {other.name} · Root{' '}
      <select value={id} onChange={e => setId(e.target.value)}>
        {other.session.roots.map(r => <option value={r.id} key={r.id}>{r.id}</option>)}
      </select>
    </label>}
    {other?.session === source.session && id === baseline.root.id ? <p role="alert">Choose two different roots.</p> :
      issue ? <p role="alert">Fix the assertion suite before comparing.</p> :
      report && other && <>
        <Report key={JSON.stringify([sourceKey,id])} report={report} candidateRun={run}/>
        <button onClick={() => download(report,source.demo,other.demo)}>Export summary JSON</button>
        <p>Uses aliases and sequence numbers. Excludes filenames, custom labels and trace text.</p>
      </>}
  </section>
}
