import { expect, test } from 'vitest'
import { sample } from '../../fixtures/sample'
import { normalize, describe, selectRun, stream } from './normalize'
import { parseTrace, readTrace, type Event } from './parse'

const start = { phase: 'start', id: 'r', kind: 'run', seq: 0, t: 10 } as const
const end = { ...start, phase: 'end', seq: 1, status: 'ok', t: 20 } as const
const session = (...events: Event[]) => normalize({ version: 1, events })

test.each([null, {}, {version:2}, {version:1,events:{}},
  ...[null, {}, {...start,id:''}, {...start,seq:-1}, {...start,seq:1.2},
    {...start,phase:'other'}, {...start,kind:''}, {...start,parent:3}, start]
    .map(event => ({version:1, events:[start,event]}))
])('rejects invalid trace %#', value => {
  expect(parseTrace(value).ok).toBe(false)
})

test('file content and byte limit take precedence over extension', async () => {
  const valid = await readTrace(new File([JSON.stringify(sample)], 'export.txt'))
  expect(valid.ok).toBe(true)
  expect((await readTrace(new File(['{'], 'bad.json'))).ok).toBe(false)
  expect(await readTrace(new File([new Uint8Array(10485761)], 'big'))).toMatchObject({
    ok:false, issue:expect.stringContaining('10 MiB') })
})

test('sorts a copy, isolates roots and counts operations once', () => {
  const events = [...sample.events].reverse()
  const data = session(...events)
  expect(events[0].seq).toBe(13)
  const run = selectRun(data,'trip')!
  expect(run.events.map(e => e.seq)).toEqual([2,3,4,5,6,7,8,9,10,11,12])
  expect(run.outcome).toBe('error')
  expect(run.duration?.ms).toBe(80.1)
  expect(run.models).toHaveLength(1)
  expect(stream(run.models[0])).toEqual({ text:'Open on', partial:true })
  expect(run.calls).toHaveLength(1)
  expect(run.calls[0].notes[0].seq).toBe(5)
  expect(describe(run.calls[0]).outcome).toBe('success')
  expect(selectRun(data,'retry')).toMatchObject({outcome:'incomplete',duration:undefined})
  expect(selectRun(data,'setup')).toBeUndefined()
})

test('handles empty sessions and unknown kinds', () => {
  expect(parseTrace({version:1,events:[]}).ok).toBe(true)
  expect(session().roots).toEqual([])
  expect(session({...start,kind:'future'}).spans.get('r')?.kind).toBe('future')
})

test('diagnoses orphans and cycles without attaching them to a run', () => {
  const data = session(start, {...start,seq:1,id:'a',parent:'b'},
    {...start,seq:2,id:'b',parent:'a'}, {...start,seq:3,id:'c',parent:'missing'})
  expect(data.warnings.join()).toMatch(/cycle.*missing parent/)
  expect(selectRun(data,'r')?.events).toEqual([start])
})

test('ambiguous records cannot establish successful outcomes', () => {
  expect(selectRun(session(start,end,{...end,seq:2}),'r')?.outcome).toBe('unknown')
  expect(session(start,{...end,kind:'tool'}).roots).toHaveLength(0)
})

test('uses only valid relative timing and preserves unknown status', () => {
  const data = session(start,{...end,durationMs:'50',status:'other'})
  expect(selectRun(data,'r')).toMatchObject({duration:{ms:10},outcome:'unknown'})
  expect(data.warnings.join()).toContain('durationMs')
  expect(selectRun(session(start,{...end,t:2,wall:500}),'r')?.duration).toBeUndefined()
})
