import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Section } from '../../components/navigation'
import Assertions from '../testing/Assertions'
import { selectRun, type Session, type Span } from '../../domain/trace/normalize'
import { RawEvents } from './RawEvents'
import Dashboard from './Dashboard'
import Evidence from './Evidence'
import { Selection } from './Selection'

type Props = { session:Session, name:string, demo?:boolean, section?:Section, root?:string }

export default function Inspector({ session, name, demo = false, section = 'overview',
  root = session.roots[0]?.id ?? '' }: Props) {
  const [all,setAll] = useState(false)
  const run = useMemo(() => selectRun(session,root),[session,root])
  const [selected,setSelected] = useState<Span[]>([])
  const panel = useRef<HTMLElement>(null)
  const focusRequested = useRef(false)
  function inspect(spans:Span[]) {
    focusRequested.current = true
    setSelected([...spans])
    if (section !== 'trace') location.hash = 'trace'
  }
  useLayoutEffect(() => {
    if (section !== 'trace' || !focusRequested.current) return
    const frame = requestAnimationFrame(() => {
      focusRequested.current = false
      panel.current?.focus({preventScroll:true})
      panel.current?.scrollIntoView({block:'start'})
    })
    return () => cancelAnimationFrame(frame)
  },[selected,section])

  return <Selection.Provider value={{spans:session.spans,inspect}}>
    <div className="inspector">
      <div className="metadata">
        <span>v1 · {session.events.length} session events · {session.roots.length} root runs</span>
        {run && <span>{run.events.length} run events · {run.spans.length} spans</span>}
        {session.generatedAt && <span>Generated {session.generatedAt}</span>}
      </div>
      {!!session.warnings.length && <details className="max-h-44 overflow-auto text-amber-300">
        <summary>{session.warnings.length} diagnostics</summary>
        {session.warnings.slice(0,100).map((w,i) => <p key={i}>{w}</p>)}
        {session.warnings.length > 100 && 'Showing first 100.'}
      </details>}
      {!run && <div className="panel">
        <h2>No root run found</h2>
        <p>Replace this export or try the synthetic demo to inspect a run.</p>
        {section !== 'trace' && <a href="#raw">View session events</a>}
      </div>}
      {run && <>
        <Dashboard key={root} run={run} section={section} inspect={inspect}/>
        <Assertions source={{session,name}} run={run} demo={demo} section={section}/>
      </>}
      <div hidden={section !== 'trace'} className="stack">
        {!!selected.length && session.owner.get(selected[0].id) === root &&
          <section className="panel evidence" ref={panel} tabIndex={-1} aria-label="Selected span">
            <button className="float-right" onClick={() => setSelected([])}>Close</button>
            <h2>Run {root} · Evidence</h2>
            <Evidence key={JSON.stringify(selected.map(s => s.id))} spans={selected}/>
          </section>}
        <section id="raw" tabIndex={-1} className="panel stack">
          <h2>Raw events</h2>
          {run && <label><input type="checkbox" checked={all} onChange={e => setAll(e.target.checked)}/> Include entire session</label>}
          <p>Local previews may contain private text. Sensitive field names trigger masking.</p>
          <RawEvents key={JSON.stringify([root,all])} events={run && !all ? run.events : session.events}/>
        </section>
      </div>
    </div>
  </Selection.Provider>
}
