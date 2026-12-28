import { FileJson, GitFork, LayoutDashboard, LockKeyhole, Workflow } from 'lucide-react'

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
  return (
    <>
      <header className="border-b border-white/10 bg-[#10141e]">
        <div className="frame flex min-h-17 flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-lg font-semibold tracking-tight">
            <span className="grid size-9 place-items-center rounded-xl bg-indigo-500">
              <Workflow aria-hidden="true" size={23} />
            </span>
            AgentFlow Lab
          </div>
          <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-slate-300">
            <span className="size-2 rounded-full bg-slate-400" />No data
          </span>
        </div>
        <nav className="frame flex" aria-label="Workspace">
          <a href="#overview" aria-current="page" className="flex items-center gap-2 border-b-2 border-indigo-400 px-2 py-3 text-sm font-medium text-indigo-300">
            <LayoutDashboard aria-hidden="true" size={17} /> Overview
          </a>
        </nav>
      </header>
      <main id="overview" className="frame py-9 sm:py-14">
        <h1 className="text-3xl font-semibold tracking-tight">Run overview</h1>
        <p className="mt-2 text-slate-400">Inspect agent communication and trace run failures.</p>
        <section className="canvas mt-7 overflow-hidden rounded-2xl border border-white/10 text-center">
          <div className="px-5 py-14 sm:py-20">
            <TraceIllustration />
            <h2 className="text-2xl font-semibold tracking-tight">No trace loaded</h2>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-400">
              JSON import is coming in Phase 2. This workspace will accept v1 runtime traces up to 10 MiB.
            </p>
            <details className="mx-auto mt-6 max-w-md text-sm">
              <summary className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 font-medium hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-4">
                <GitFork aria-hidden="true" size={17} /> Trace requirements
              </summary>
              <p className="mt-4 leading-6 text-slate-300">
                Keep the original JSON export intact. It should contain a numeric <code>version</code> of 1 and an <code>events</code> array.
              </p>
            </details>
          </div>
          <footer className="flex items-center justify-center gap-2 border-t border-white/10 bg-[#10141e] p-4 text-sm text-slate-400">
            <LockKeyhole aria-hidden="true" size={15} /> Local workspace · No uploads
          </footer>
        </section>
      </main>
    </>
  )
}
