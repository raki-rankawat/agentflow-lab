import type { Trace } from '../domain/trace/parse'

export const sample: Trace = {
  version: 1,
  events: [
    { seq: 0, t: 0, phase: 'start', kind: 'compile', id: 'setup', peers: ['bakery'] },
    { seq: 1, t: 5, phase: 'end', kind: 'compile', id: 'setup', status: 'ok' },
    { seq: 2, t: 10, phase: 'start', kind: 'run', id: 'trip', input: 'When is the museum open?' },
    { seq: 3, t: 11, phase: 'start', kind: 'agent', id: 'guide', parent: 'trip', network: 'city_guide', origin: 'guide.example' },
    { seq: 4, t: 12, phase: 'start', kind: 'remote_call', id: 'peer', parent: 'guide', network: 'museum', origin: 'guide.example', peerOrigin: 'museum.example', requestPayload: 'Opening days?' },
    { seq: 5, t: 30, phase: 'note', kind: 'agent_result', parent: 'peer', text: 'Open Tuesday' },
    { seq: 6, t: 40, phase: 'end', kind: 'remote_call', id: 'peer', parent: 'guide', status: 'ok' },
    { seq: 7, t: 41, phase: 'start', kind: 'model_call', id: 'answer', parent: 'guide' },
    { seq: 8, t: 55, phase: 'update', kind: 'model_call', id: 'answer', parent: 'guide', streamChunk: 'Open ' },
    { seq: 9, t: 62, phase: 'update', kind: 'model_call', id: 'answer', parent: 'guide', streamChunk: 'on' },
    { seq: 10, t: 90, phase: 'end', kind: 'model_call', id: 'answer', parent: 'guide', streamChunk: 'on', status: 'error' },
    { seq: 11, t: 90, phase: 'end', kind: 'agent', id: 'guide', parent: 'trip', status: 'error' },
    { seq: 12, t: 90, phase: 'end', kind: 'run', id: 'trip', status: 'error', durationMs: 80.1, error: 'Deadline exceeded' },
    { seq: 13, t: 100, phase: 'start', kind: 'run', id: 'retry' },
  ],
}
