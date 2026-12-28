import { useState } from 'react'
import { describe, stream, type Span } from '../../domain/trace/normalize'
import { field } from '../../domain/trace/analysis'
import { format, RawEvents } from './RawEvents'

export default function Evidence({ spans }: { spans: Span[] }) {
  const [index,setIndex] = useState(0)
  const s = spans[index] ?? spans[0]
  const { outcome, duration } = describe(s)
  const output = stream(s)
  const records = [...s.records,...s.notes].sort((a,b) => a.seq - b.seq)
  return <article className="space-y-4 p-5 text-sm wrap-anywhere">
    {spans.length > 1 && <label>Evidence <select value={index} onChange={e => setIndex(Number(e.target.value))}>
      {spans.map((item,i) => <option key={item.id} value={i}>{item.id} · {item.kind}</option>)}
    </select></label>}
    <h3>{s.kind} · {s.id} · <span className={outcome}>{outcome}</span></h3>
    <p>Start {s.start ? "#" + s.start.seq : "N/A"} · End {s.end ? "#" + s.end.seq : "N/A"}</p>
    <p>Parent {s.parent ?? '—'} · Duration {duration ? duration.ms.toLocaleString('en-US',{maximumFractionDigits:3}) + ' ms (' + duration.source + ')' : 'N/A'}</p>
    {['origin','agent','network','model','tool','method','peerOrigin','input','requestPayload','args',
      'responsePreview','resultPreview','error'].map(key => {
      const value = s.end?.[key] ?? s.start?.[key] ?? field(s,key)
      if (value === '') return null
      return <div key={key}><b>{key}{key.endsWith('Preview') && ' · possibly truncated'}</b>
        <pre>{typeof value === 'string' ? value : format(value)}</pre></div>
    })}
    {s.notes.filter(e => e.kind === 'agent_result' && typeof e.text === 'string').map(e =>
      <div key={e.seq}>Agent result #{e.seq}<pre>{String(e.text)}</pre></div>)}
    {output.text && <div>{output.partial ? 'Partial stream' : 'Recorded stream'}<pre>{output.text}</pre></div>}
    <h3>Source events</h3>
    <RawEvents key={s.id} events={records}/>
  </article>
}
