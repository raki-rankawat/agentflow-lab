import { useMemo, useRef, useState } from 'react'
import { analyze, field, type Run } from '../../domain/trace/analysis'
import { describe, type Span } from '../../domain/trace/normalize'
import Communication, { summary } from './Communication'
import Evidence from './Evidence'

function elapsed(span: Span) {
  const d = describe(span).duration
  if (!d) return 'N/A'
  return d.ms >= 1000 ? (d.ms / 1000).toFixed(2) + ' s' : d.ms + ' ms'
}

export default function Dashboard({ run }: { run: Run }) {
  const data = useMemo(() => analyze(run), [run])
  const [kind, setKind] = useState('')
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const [selection, setSelection] = useState<Span[]>([])
  const dialog = useRef<HTMLDialogElement>(null)
  function inspect(spans: Span[]) {
    setSelection(spans)
    dialog.current?.showModal()
  }
  const metrics = [
    { title:'Model calls', spans:run.models },
    { title:'Tools', spans:data.tools },
    { title:'Remote calls', spans:run.calls },
  ]
  const max = data.timed.reduce((m,s) => Math.max(m, describe(s).duration?.ms ?? 0), 1)
  const rows = data.rows.filter(({span:s}) =>
    (!kind || s.kind === kind) && (!status || describe(s).outcome === status) &&
    (!query || [s.id,s.kind,...['network','agent','tool','model','origin','error'].map(k => field(s,k))]
      .some(v => v.toLowerCase().includes(query.toLowerCase()))))
  return <>
    <nav className="flex flex-wrap gap-5 text-indigo-300 underline" aria-label="Run sections">
      <a href="#communication">Trace &amp; Graph</a><a href="#timeline">Timeline</a><a href="#assertions">Assertions</a><a href="#compare">Compare</a><a href="#raw">Raw events</a>
    </nav>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <button className="metric" onClick={() => inspect([run.root])}>Run · {run.root.id}
        <strong className={run.outcome}>{run.outcome}</strong>{elapsed(run.root)} elapsed
      </button>
      {metrics.map(m => <button className="metric" key={m.title} disabled={!m.spans.length}
        onClick={() => inspect(m.spans)}>{m.title}<strong>{m.spans.length}</strong>
        {summary(m.spans) || 'None observed'}</button>)}
    </div>
    <p>{field(run.root,'origin')} · {field(run.root,'input') || 'No input recorded'}</p>
    {!!data.errors.length && <section className="panel border-rose-400/40!">
      <h3 className="error">Error evidence</h3>
      <p>Errors can propagate through parent spans. Deadline messages and elapsed time are separate measurements.</p>
      {data.errors.map(s => <button key={s.id} className="mt-2 block w-full text-left" onClick={() => inspect([s])}>
        <b className="error">#{s.end?.seq} · {s.kind} {s.id}</b> {field(s,'error') || 'Terminal error'}
      </button>)}
    </section>}
    <section className="panel">
      <h3>Inclusive durations</h3>
      <p>Nested calls overlap. Bars are relative to the longest operation.</p>
      {!data.timed.length && <p>No model, tool or remote calls observed.</p>}
      {data.timed.map(s => {
        const { duration, outcome } = describe(s)
        return <button key={s.id} className="bar" onClick={() => inspect([s])}>
          <span>{s.kind} · {s.id}</span>
          <span className="h-2 rounded bg-slate-800">{duration &&
            <span className="block h-full rounded bg-indigo-400" style={{width: duration.ms / max * 100 + '%'}}/>}</span>
          <span className={outcome}>{outcome} · {elapsed(s)}</span>
        </button>
      })}
    </section>
    <Communication data={data} inspect={inspect}/>
    <section id="timeline" className="panel">
      <h3>Span timeline</h3>
      <div className="my-3 flex flex-wrap gap-2">
        <input aria-label="Search spans" placeholder="ID, model, tool, agent…" value={query} onChange={e => setQuery(e.target.value)}/>
        <select aria-label="Span kind" value={kind} onChange={e => setKind(e.target.value)}>
          <option value="">All kinds</option>
          {[...new Set(run.spans.map(s => s.kind))].map(k => <option key={k} value={k}>{k}</option>)}
        </select>
        <select aria-label="Span status" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {['success','error','unknown','incomplete'].map(k => <option key={k}>{k}</option>)}
        </select>
      </div>
      {!rows.length && <p>No matching spans.</p>}
      {rows.map(({ span:s, depth }) => <button className="row" key={s.id} onClick={() => inspect([s])}>
        <span style={{paddingLeft: Math.min(depth,6)*12}}>
          {depth > 0 && '↳ '}{s.id} · {s.kind} {field(s,'agent') || field(s,'tool') || field(s,'model')}
        </span>
        <span className={describe(s).outcome}>{describe(s).outcome} · {elapsed(s)}</span>
      </button>)}
    </section>
    <dialog ref={dialog} onClose={() => setSelection([])}>
      <form method="dialog" className="sticky top-0 bg-slate-900 p-3 text-right"><button>Close</button></form>
      {!!selection.length && <Evidence spans={selection}/>}
    </dialog>
  </>
}
