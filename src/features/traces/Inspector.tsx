import Assertions from '../testing/Assertions'
import { useMemo, useState } from 'react'
import { selectRun, type Session } from '../../domain/trace/normalize'
import { RawEvents } from './RawEvents'
import Dashboard from './Dashboard'

export default function Inspector({ session, name, demo = false }: { session: Session, name: string, demo?: boolean }) {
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
      <label id="baseline">Root run <select className="rounded border border-slate-600 bg-slate-900 p-2" value={id}
        onChange={e => setId(e.target.value)}>
        {session.roots.map(r => <option key={r.id} value={r.id}>{r.id}</option>)}
      </select></label>
      <p className="mt-4">Outcome: {run.outcome} · Duration: {run.duration ? run.duration.ms + ' ms (' + run.duration.source + ')' : 'N/A'}</p>
      <p>{run.events.length} run events · {run.spans.length} spans · {run.models.length} model calls · {run.calls.length} remote calls</p>
      <Dashboard key={id} run={run}/>
      <Assertions source={{session,name}} run={run} demo={demo}/>
      <label className="block"><input type="checkbox" checked={all} onChange={e => setAll(e.target.checked)} /> Include entire session</label>
    </> : <p>No root run found. Showing session events.</p>}
    <h3 id="raw" className="text-lg font-semibold">Raw events</h3>
    <p className="text-slate-400">Local previews may contain private text. Sensitive field names trigger masking.</p>
    <RawEvents key={JSON.stringify([id,all])} events={run && !all ? run.events : session.events} />
  </section>
}
