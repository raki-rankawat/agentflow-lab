import { expect, test } from 'vitest'
import { sample } from '../../fixtures/sample'
import { normalize, selectRun } from './normalize'
import { analyze, breakdown } from './analysis'
import type { Event } from './parse'

function graph(...extra: Event[]) {
  return analyze(selectRun(normalize({version:1,events:[...sample.events,...extra]}),'trip')!)
}

test('timeline preserves nesting and only executed calls create edges', () => {
  const data = graph({seq:14,t:100,phase:'start',kind:'remote_fetch',id:'fetch',parent:'guide'})
  expect(data.rows.map(r => r.depth)).toEqual([0,1,2,2,2])
  expect(data.nodes.map(n => n.network)).toEqual(['city_guide','museum'])
  expect(data.edges).toHaveLength(1)
  expect(data.edges[0].from.origin).toBe('guide.example')
  expect(data.edges[0].to.origin).toBe('museum.example')
  expect(data.errors.map(s => s.id)).toEqual(['answer','guide','trip'])
})

test('groups repeated calls, keeps distinct origins and missing identities separate', () => {
  const again = {seq:14,t:100,phase:'start',kind:'remote_call',id:'again',parent:'guide',
    network:'museum',peerOrigin:'museum.example'} as const
  const data = graph(again,{...again,seq:15,id:'other',peerOrigin:'other.example'},
    {...again,seq:16,id:'unknown',peerOrigin:undefined})
  expect(data.edges).toHaveLength(3)
  expect(breakdown(data.edges[0].calls)).toEqual({success:1,error:0,incomplete:1,unknown:0})
  expect(data.edges[2].to.origin).toBe('')
})

test('incomplete root has no invented calls or timing', () => {
  const data = analyze(selectRun(normalize(sample),'retry')!)
  expect(data.edges).toEqual([])
  expect(data.timed).toEqual([])
})
