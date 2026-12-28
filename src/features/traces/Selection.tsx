import { createContext, useContext } from 'react'
import type { Span } from '../../domain/trace/normalize'
import type { Result } from '../../domain/assertions/evaluate'

export const Selection = createContext<{
  spans: Map<string,Span>
  inspect:(spans:Span[])=>void
} | null>(null)

export function Reference({ evidence }: { evidence:Result['evidence'][number] }) {
  const selection = useContext(Selection)
  const span = selection?.spans.get(evidence.id)
  const text = evidence.id + ' #' + evidence.seq.join(', #')
  if (!selection || !span) return <span>{text}</span>
  return <button className="reference" onClick={() => selection.inspect([span])}>{text}</button>
}
