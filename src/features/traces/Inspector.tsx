import { useMemo, useState } from 'react'
import { selectRun, type Session } from '../../domain/trace/normalize'
import { time, type Event } from '../../domain/trace/parse'

function RawEvents({ events }: { events: readonly Event[] }) {
  const [page, setPage] = useState(0)
  const size = 25
  const pages = Math.ceil(events.length / size)
  if (!events.length) return <p>This export contains no events.</p>
  return <>
    {events.slice(page * size, (page + 1) * size).map(e =>
      <details key={e.seq} className="border-t border-white/10 py-3">
        <summary className="cursor-pointer">
          <span className="font-mono text-indigo-300">#{e.seq}</span> {e.kind} · {e.phase} · {e.id ?? '—'} · {typeof e.status === 'string' && e.status + ' · '}
          <span className="text-slate-400">{time(e.t) ? e.t + ' ms' : 'N/A'}</span>
        </summary>
        <pre className="mt-3 max-h-80 overflow-auto rounded-lg bg-black/30 p-4 text-xs">{format(e)}</pre>
      </details>)}
    {pages > 1 && <div className="flex items-center justify-between">
      <button disabled={!page} onClick={() => setPage(page - 1)}>Previous</button>
      {page + 1} / {pages}
      <button disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Next</button>
    </div>}
  </>
}

function format(e: Event) {
  try {
    return JSON.stringify(e, (key, value: unknown) =>
      /password|secret|api[_-]?key|authorization|cookie|token/i.test(key) ? '[hidden]' : value, 2)
  } catch { return 'Event too deeply nested to preview.' }
}

export default function Inspector({ session, name }: { session: Session, name: string }) {
  const [id, setId] = useState(session.roots[0]?.id ?? '')
  const [all, setAll] = useState(false)
  const run = useMemo(() => selectRun(session, id), [session, id])
  return <section className="mt-6 space-y-5 rounded-xl border border-white/10 bg-[#111622] p-5 text-sm wrap-anywhere">
    <h2 className="text-lg font-semibold">{name}</h2>
    <p>v1 · {session.events.length} session events · {session.roots.length} root runs · Generated {session.generatedAt ?? 'N/A'}</p>
    {session.warnings.length > 0 && <details className="max-h-44 overflow-auto text-amber-300">
      <summary className="cursor-pointer">{session.warnings.length} diagnostics</summary>
      {session.warnings.slice(0,100).map((w,i) => <p key={i}>{w}</p>)}
      {session.warnings.length > 100 && 'Showing first 100.'}
    </details>}
    {run ? <>
      <label>Root run <select className="rounded border border-slate-600 bg-slate-900 p-2" value={id}
        onChange={e => setId(e.target.value)}>
        {session.roots.map(r => <option key={r.id}>{r.id}</option>)}
      </select></label>
      <p className="mt-4">Outcome: {run.outcome} · Duration: {run.duration ? run.duration.ms + ' ms (' + run.duration.source + ')' : 'N/A'}</p>
      <p>{run.events.length} run events · {run.spans.length} spans · {run.models.length} model calls · {run.calls.length} remote calls</p>
      <label className="block"><input type="checkbox" checked={all} onChange={e => setAll(e.target.checked)} /> Include entire session</label>
    </> : <p>No root run found. Showing session events.</p>}
    <h3 className="text-lg font-semibold">Raw events</h3>
    <p className="text-slate-400">Local previews may contain private text. Sensitive field names trigger masking.</p>
    <RawEvents key={JSON.stringify([id,all])} events={run && !all ? run.events : session.events} />
  </section>
}
