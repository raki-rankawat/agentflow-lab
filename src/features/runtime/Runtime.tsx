import { useState } from 'react'
import { readTrace, type Trace } from '../../domain/trace/parse'
import { markAssistantControls } from './discovery'

// Mount contract from agentify-website templates/site.js and runtime/index.js.
type BootResult = {
  engine: { mockLLM:boolean, publisherFundedLLM:boolean, byokKey?:string }
  trace: EventTarget & { export():unknown }
}

export default function Runtime({ inspect }: { inspect:(trace:Trace) => void }) {
  const [status,setStatus] = useState('Assistant off')
  const [started,setStarted] = useState(false)
  const [trace,setTrace] = useState<BootResult['trace']>()
  const [message,setMessage] = useState('')

  async function start() {
    setStarted(true)
    setStatus('Loading browser runtime…')
    try {
      const base = new URL('./',document.baseURI)
      const url = new URL('runtime/index.js',base).href
      const { boot } = await import(/* @vite-ignore */ url)
      const runtime:BootResult = await boot('#agent-app',{
        originUrl:base.href, sandboxWorkerUrl:new URL('runtime/sandbox-worker.js',base).href,
      })
      const { engine,trace } = runtime
      const mount = document.getElementById('agent-app')
      if (mount) markAssistantControls(mount)
      setTrace(trace)
      setStatus(!engine.mockLLM && !engine.publisherFundedLLM && (!engine.byokKey || engine.byokKey === 'demo')
        ? 'Runtime loaded. Configure AI model settings before sending a question.'
        : 'Runtime loaded. No model response verified yet.')
      trace.addEventListener('event', event => {
        const { kind, phase, status } = (event as CustomEvent).detail
        if (kind !== 'run') return
        if (phase === 'start') setStatus('Assistant running…')
        if (phase === 'end') setStatus(status === 'ok' ? 'Run completed' : 'Run ended without success')
      })
    } catch {
      setStatus('Assistant unavailable. Reload to retry. Offline analysis remains available.')
    }
  }

  async function snapshot() {
    if (!trace) return
    try {
      const file = new File([JSON.stringify(trace.export())],'agent-trace.json')
      const result = await readTrace(file)
      if (!result.ok) return setMessage(result.issue)
      if (!result.trace.events.some(e => e.kind === 'run' && !e.parent))
        return setMessage('No assistant run yet. Send a question first.')
      inspect(result.trace)
      setMessage('Snapshot loaded into Overview.')
    } catch { setMessage('Snapshot unavailable. Try the runtime JSON export.') }
  }

  return <section id="assistant" className="assistant panel space-y-4" aria-labelledby="assistant-heading">
    <h2 id="assistant-heading" className="text-xl font-semibold">Lab assistant · Browser runtime</h2>
    <p>Ask “Which call succeeded and why did the synthetic run fail?” The only Lab tool reads the bundled museum summary. It cannot access imported traces or change a run.</p>
    <p>Starting enables provider connections using your runtime settings. Messages and demo results can go to your chosen provider and may incur charges. Keep private data out of chat. On localhost, saved keys may be readable by other local sites.</p>
    {!started && <button className="bg-indigo-600" onClick={start}>Allow connections and start assistant</button>}
    <p id="assistant-status" role="status">{status}</p>
    <div id="agent-app">
      <div data-ns-slot="header"/>
      <div className="assistant-panels">
        <div data-ns-slot="chat"/>
        <div data-ns-slot="agents"/>
      </div>
      <div data-ns-slot="settings"/>
    </div>
    {trace && <>
      <button onClick={snapshot}>Replace overview with runtime snapshot</button>
      <p>Replaces the current trace and comparison locally. Snapshot includes chat content. Reset clears the inspector only.</p>
      <p role="status">{message}</p>
    </>}
  </section>
}
