import { useState } from 'react'
import { time, type Event } from '../../domain/trace/parse'

export function RawEvents({ events }: { events: readonly Event[] }) {
  const [phase,setPhase] = useState('')
  const filtered = phase ? events.filter(e => e.phase === phase) : events
  if (!events.length) return <p>This export contains no events.</p>
  return <>
    <label>Event phase <select value={phase} onChange={e => setPhase(e.target.value)}>
      <option value="">All phases</option>
      {['start','update','end','note'].map(p => <option key={p}>{p}</option>)}
    </select></label>
    <Page key={phase} events={filtered}/>
  </>
}

function Page({ events }: { events: readonly Event[] }) {
  const [page, setPage] = useState(0)
  const size = 25
  const pages = Math.ceil(events.length / size)
  if (!events.length) return <p>No matching events.</p>
  return <>
    {events.slice(page * size, (page + 1) * size).map(e =>
      <details key={e.seq} className="border-t border-white/10 py-3">
        <summary className="cursor-pointer">
          <span className="font-mono text-indigo-300">#{e.seq}</span> {e.kind} · {e.phase} · {e.id ?? '—'} · {typeof e.status === 'string' && e.status + ' · '}
          <span className="text-slate-400">{time(e.t) ? e.t.toLocaleString('en-US',{maximumFractionDigits:3}) + ' ms' : 'N/A'}</span>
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

export function format(e: unknown) {
  try {
    return JSON.stringify(e, (key, value: unknown) =>
      /password|secret|api[_-]?key|authorization|cookie|token/i.test(key) ? '[hidden]' : value, 2)
  } catch { return 'Event too deeply nested to preview.' }
}
