import Sidebar from './components/Sidebar'
import { useNavigation } from './components/navigation'
import Runtime from './features/runtime/Runtime'
import { useRef, useState } from 'react'
import { readTrace, type Trace } from './domain/trace/parse'
import { normalize, type Session } from './domain/trace/normalize'
import { sample } from './fixtures/sample'
import Inspector from './features/traces/Inspector'
import { FileJson, GitFork, Upload, LockKeyhole, RotateCcw, Play } from 'lucide-react'

function TraceIllustration() {
  return (
    <div aria-hidden="true" className="relative mx-auto mb-6 h-28 w-60">
      <svg viewBox="0 0 240 112" fill="none" className="absolute inset-0">
        <g stroke="#707aff" strokeWidth="1.5" strokeDasharray="4 4">
          <path d="M12 56H90 M150 56H166Q180 56 180 42T194 28H228" />
          <path d="M166 56Q180 56 180 70T194 84H228" />
        </g>
        {[ [12,56], [228,28], [228,84] ].map(([x,y]) =>
          <circle key={y} cx={x} cy={y} r="6" fill="#222849" stroke="#969fff" strokeWidth="2" />
        )}
      </svg>
      <span className="absolute inset-0 m-auto grid size-17 place-items-center rounded-2xl border border-indigo-400/60 bg-indigo-950 text-indigo-300 shadow-[0_0_48px_#6366f144]">
        <FileJson size={34} strokeWidth={1.6} />
      </span>
    </div>
  )
}

export default function App() {
  const page = useNavigation()
  const [root,setRoot] = useState('')
  const request = useRef(0)
  const picker = useRef<HTMLInputElement>(null)
  const [loaded, setLoaded] = useState<{ session: Session, source: string, name: string, key: number }>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function load(trace?: Trace, file?: File, snapshot = false) {
    const session = trace && normalize(trace)
    setRoot(session?.roots[0]?.id ?? '')
    setLoaded(session ? { session, source: snapshot ? 'Runtime snapshot' : file ? 'Recorded import' : 'Synthetic demo',
      name: snapshot ? 'Assistant recording' : file?.name ?? 'Museum visit', key: ++request.current } : undefined)
    if (!trace) request.current++
    setBusy(false)
    setError('')
  }

  async function importFile(file: File) {
    const key = ++request.current
    setBusy(true)
    setError('')
    const result = await readTrace(file)
    if (key !== request.current) return
    if (result.ok) {
      load(result.trace, file)
      if (location.hash === '#assistant') location.hash = 'overview'
    }
    else {
      setBusy(false)
      setError((result.index === undefined ? '' : 'events[' + result.index + ']: ') + result.issue)
    }
  }
  return <div className="workspace">
    <Sidebar active={page.id}/>
    <div className="main-column">
      <header className="toolbar">
        <div className="source">
          <strong>{loaded?.source ?? 'No data'}</strong>
          {loaded && <span title={loaded.name}>{loaded.name}</span>}
        </div>
        {loaded && root && <label>Root
          <select id="baseline" value={root} onChange={e => setRoot(e.target.value)}>
            {loaded.session.roots.map(r => <option key={r.id} value={r.id}>{r.id}</option>)}
          </select>
        </label>}
        <div className="actions">
          <input hidden ref={picker} type="file" accept=".json,application/json" onChange={e => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) void importFile(file)
          }}/>
          <button className="primary" onClick={() => picker.current?.click()}><Upload size={16}/>
            {busy ? 'Reading…' : loaded ? 'Replace JSON' : 'Import JSON'}</button>
          {(loaded || page.id === 'assistant') && <button onClick={() => {
            load(sample)
            if (page.id === 'assistant') location.hash = 'overview'
          }}>{page.id === 'assistant' ? 'Load synthetic demo' : 'Try synthetic demo'}</button>}
          {(loaded || busy || error) && <button onClick={() => load()}><RotateCcw size={15}/>Reset</button>}
        </div>
      </header>
      <main>
        <h1 id="page-title" tabIndex={-1}>{page.label}</h1>
        {error && <p role="alert" className="my-4 text-red-300">{error}</p>}
        <div hidden={page.id === 'assistant'}>
          {loaded ? <Inspector section={page.id} root={root} demo={loaded.source === 'Synthetic demo'}
            key={loaded.key} session={loaded.session} name={loaded.name}/> :
        <section className="canvas mt-7 overflow-hidden rounded-2xl border border-white/10 text-center">
          <div className="px-5 py-14 sm:py-20">
            <TraceIllustration />
            <h2 className="text-2xl font-semibold tracking-tight">No trace loaded</h2>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-400">
              {page.hint} Choose a v1 JSON export up to 10 MiB.
            </p>
            <div className="mt-6"><button className="primary" onClick={() => load(sample)}><Play size={16}/>Try synthetic demo</button></div>
            <details className="mx-auto mt-6 max-w-md text-sm">
              <summary className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-slate-800 px-4 py-2.5 font-medium hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-4">
                <GitFork aria-hidden="true" size={17} /> Trace requirements
              </summary>
              <p className="mt-4 leading-6 text-slate-300">
                Keep the original JSON export intact. It should contain a numeric <code>version</code> of 1 and an <code>events</code> array.
              </p>
            </details>
          </div>
          <footer className="flex items-center justify-center gap-2 border-t border-white/10 bg-[#10141e] p-4 text-sm text-slate-400">
            <LockKeyhole aria-hidden="true" size={15} /> Offline inspector · No uploads
          </footer>
        </section>
          }
        </div>
        <div hidden={page.id !== 'assistant'}>
          <Runtime inspect={trace => { load(trace, undefined, true); location.hash = 'overview' }}/>
        </div>
      </main>
    </div>
  </div>
}
