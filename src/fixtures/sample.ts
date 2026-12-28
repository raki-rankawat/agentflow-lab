import type { Trace } from '../domain/trace/parse'

export const sample: Trace = {
  version: 1,
  events: [
    { seq: 0, t: 0, phase: 'start', kind: 'compile', id: 'setup', peers: ['bakery'] },
    { seq: 1, t: 5, phase: 'end', kind: 'compile', id: 'setup', status: 'ok' },
    { seq: 2, t: 10, phase: 'start', kind: 'run', id: 'trip' },
    { seq: 3, t: 12, phase: 'start', kind: 'remote_call', id: 'peer', parent: 'trip', network: 'museum' },
    { seq: 4, t: 30, phase: 'note', kind: 'agent_result', parent: 'peer', text: 'Open Tuesday' },
    { seq: 5, t: 40, phase: 'end', kind: 'remote_call', id: 'peer', parent: 'trip', status: 'ok' },
    { seq: 6, t: 41, phase: 'start', kind: 'model_call', id: 'answer', parent: 'trip' },
    { seq: 7, t: 55, phase: 'update', kind: 'model_call', id: 'answer', parent: 'trip', streamChunk: 'Open ' },
    { seq: 8, t: 62, phase: 'update', kind: 'model_call', id: 'answer', parent: 'trip', streamChunk: 'on' },
    { seq: 9, t: 90, phase: 'end', kind: 'model_call', id: 'answer', parent: 'trip', streamChunk: 'on', status: 'error' },
    { seq: 10, t: 90, phase: 'end', kind: 'run', id: 'trip', status: 'error', durationMs: 80.1, error: 'Deadline exceeded' },
    { seq: 11, t: 100, phase: 'start', kind: 'run', id: 'retry' },
  ],
}
