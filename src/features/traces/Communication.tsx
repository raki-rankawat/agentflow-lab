import { Background, MarkerType, Position, ReactFlow } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { breakdown, type Analysis } from '../../domain/trace/analysis'
import { describe, type Span } from '../../domain/trace/normalize'

export function summary(spans: Span[]) {
  const counts = breakdown(spans)
  return Object.entries(counts).filter(([,n]) => n).map(([k,n]) => n + ' ' + k).join(' · ')
}

export default function Communication({ data, inspect, visible }: {
  visible:boolean, data: Analysis, inspect: (s: Span[]) => void
}) {
  const nodes = data.nodes.map((n,i) => ({
    id: n.id, type: 'default',
    position: { x: i % 2 * 450, y: Math.floor(i / 2) * 165 },
    sourcePosition: Position.Right, targetPosition: Position.Left,
    style: { background: '#1a2338', color: '#edf2ff', borderColor: '#6676c9', width: 240 },
    data: { label: <><strong>{n.network || 'Unknown network'}</strong><br/>{n.origin || 'Unknown origin'}</>,
      evidence: n.evidence },
  }))
  const edges = data.edges.map(e => {
    const counts = breakdown(e.calls)
    const color = counts.error ? '#ff929b' : counts.success === e.calls.length ? '#55dfbd' : '#fcd478'
    return { id:e.id, source:e.from.id, target:e.to.id, label:summary(e.calls),
      markerEnd:{type:MarkerType.ArrowClosed,color}, style:{stroke:color,strokeWidth:2},
      labelStyle:{fill:color}, labelBgStyle:{fill:'#10141e'}, data:{calls:e.calls} }
  })
  return <section id="communication" tabIndex={-1} className="panel">
    <h2>Communication</h2>
    <p>Observed networks · Arrows represent recorded remote calls only.</p>
    {!edges.length && <p>No remote calls observed.</p>}
    {visible && !!nodes.length && nodes.length <= 60 &&
      <div className="my-4 overflow-x-auto rounded-xl bg-[#0c111c]" tabIndex={0} aria-label="Scrollable network graph">
        <div className="h-64 min-w-[680px]">
        <ReactFlow nodes={nodes} edges={edges} fitView maxZoom={1.5} minZoom={0.05}
          nodesConnectable={false} nodesDraggable={false} zoomOnScroll={false}
          onNodeClick={(_,n) => inspect(n.data.evidence)}
          onEdgeClick={(_,e) => inspect(e.data.calls)}>
          <Background color="#46526c"/>
        </ReactFlow>
        </div>
      </div>}
    {nodes.length > 60 && <p>Large graph shown as an adjacency list.</p>}
    <div className="flex flex-wrap gap-2">
      {data.nodes.map(n => <button key={n.id} onClick={() => inspect(n.evidence)}>
        {n.network || 'Unknown network'} · {n.origin || 'Unknown origin'}
      </button>)}
    </div>
    {data.edges.map(e => <button key={e.id} className="mt-3 block w-full text-left" onClick={() => inspect(e.calls)}>
      {e.from.network || '?'} ({e.from.origin || '?'}) → {e.to.network || '?'} ({e.to.origin || '?'})
      <span className="block text-indigo-200">{summary(e.calls)} · {e.calls.map(s => {
        const d = describe(s).duration
        return s.id + ' ' + (d ? d.ms.toLocaleString('en-US', {maximumFractionDigits: 2}) + ' ms' : 'N/A')
      }).join(', ')}</span>
    </button>)}
  </section>
}
