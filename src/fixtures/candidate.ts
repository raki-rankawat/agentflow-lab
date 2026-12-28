import type { Trace } from '../domain/trace/parse'

export const candidate: Trace = {
  version: 1,
  events: [
    { seq:0, t:0, phase:'start', kind:'run', id:'visit', input:'When is the museum open?' },
    { seq:1, t:1, phase:'start', kind:'agent', id:'guide', parent:'visit', network:'city_guide', origin:'guide.example' },
    { seq:2, t:3, phase:'start', kind:'remote_call', id:'lookup', parent:'guide', network:'museum', peerOrigin:'museum.example' },
    { seq:3, t:25, phase:'end', kind:'remote_call', id:'lookup', parent:'guide', status:'error', error:'Museum schedule unavailable' },
    { seq:4, t:27, phase:'note', kind:'agent_result', parent:'guide', text:'I could not retrieve the schedule.' },
    { seq:5, t:28, phase:'end', kind:'agent', id:'guide', parent:'visit', status:'ok' },
    { seq:6, t:30, phase:'end', kind:'run', id:'visit', status:'ok' },
  ],
}
