import { expect, test } from 'vitest'
import { sample } from '../../fixtures/sample'
import { normalize, selectRun } from '../trace/normalize'
import type { Event } from '../trace/parse'
import { evaluateSuite } from './evaluate'
import { preset, type Rule, type Suite } from './suite'

const trip = selectRun(normalize(sample),'trip')!
const retry = selectRun(normalize(sample),'retry')!
const rule = {id:'check',label:'Check'}
const forbidden = {...rule,kind:'tool-forbidden',tool:'reserve_demo'} as const
const required = {...forbidden,kind:'tool-called'} as const
const peer = {...rule,kind:'peer-call',expected:'success',network:'museum'} as const
const limit = {...rule,kind:'max-model-calls',max:0} as const
const duration = {...rule,kind:'max-duration',max:80.1} as const

function check(r:Rule,run=trip) {
  return evaluateSuite(run,{version:1,rules:[r]})[0]
}
function capture(events: Event[], complete=true) {
  return selectRun(normalize({version:1,events:[
    {seq:0,t:0,kind:'run',id:'r',phase:'start'},...events,
    ...(complete ? [{seq:events.length+1,t:10,kind:'run',id:'r',phase:'end' as const,status:'error'}] : []),
  ]}),'r')!
}
const tool = {seq:1,t:1,kind:'tool',id:'action',parent:'r',phase:'start',tool:'reserve_demo'} as const

test('preset is deterministic, scoped and links terminal evidence',()=>{
  const results=evaluateSuite(trip,preset(true))
  expect(results).toEqual(evaluateSuite(trip,preset(true)))
  expect(results.map(r=>r.status)).toEqual(['pass','fail','pass','pass'])
  expect(results[0]).toMatchObject({scope:'trip',evidence:[{id:'peer',seq:[4,6]}]})
  expect(check({...rule,kind:'run-status',expected:'error'}).status).toBe('pass')
  expect(check(duration).status).toBe('pass')
  expect(check({...duration,max:80}).status).toBe('fail')
  expect(check({...limit,max:1}).status).toBe('pass')
  expect(check(limit).status).toBe('fail')
})

test('incomplete root gives inconclusive results unless decisive evidence exists',()=>{
  for (const r of [...preset(true).rules,required,forbidden]) expect(check(r,retry).status).toBe('inconclusive')
  expect(check(limit,capture([{...tool,kind:'model_call'}],false)).status).toBe('fail')
  expect(check(forbidden,capture([tool],false)).status).toBe('fail')
  expect(check(required,capture([tool],false)).status).toBe('pass')
})

test('catalog entries, proposed actions and skips do not count as executions',()=>{
  const run=capture([
    {...tool,kind:'model_call',toolNames:['reserve_demo'],toolCalls:['reserve_demo']},
    {...tool,kind:'model_call',seq:2,phase:'end',status:'ok'},
    {seq:3,t:3,kind:'toolbox_skip',phase:'note',parent:'r',tool:'reserve_demo'},
  ])
  expect(check(forbidden,run).status).toBe('pass')
  expect(check(required,run).status).toBe('fail')
})

test('exact scopes distinguish a mismatch from unknown identity',()=>{
  const run=capture([tool,{...tool,seq:2,phase:'end',status:'error'}])
  expect(check({...required,tool:'reserve'},run).status).toBe('fail')
  expect(check({...forbidden,origin:'demo.example'},run).status).toBe('inconclusive')
  expect(check({...peer,origin:'museum.example'}).status).toBe('pass')
  expect(check({...peer,origin:'other.example'}).status).toBe('fail')
  expect(check({...peer,network:'bakery'}).status).toBe('fail')
})

test('peer execution and success have different requirements',()=>{
  const call={...tool,kind:'remote_call',network:'museum'}
  const run=capture([call,{...call,seq:2,phase:'end',status:'error'}])
  expect(check(peer,run).status).toBe('fail')
  expect(check({...peer,expected:'observed'},run).status).toBe('pass')
  expect(check(peer,capture([call])).status).toBe('inconclusive')
})

test('unassigned spans prevent absence claims and count passes',()=>{
  const run=capture([{...tool,parent:'missing'}])
  expect(check(forbidden,run).status).toBe('inconclusive')
  expect(check(limit,run).status).toBe('inconclusive')
})

test('invalid suites reject before evaluation',()=>{
  for (const rules of [[],[limit,limit],[{...duration,max:NaN}],[{...limit,max:0.1}],
    [{...peer,network:' '}],[{...required,tool:''}],[{...limit,kind:'script'}]]) {
    expect(()=>evaluateSuite(trip,{version:1,rules} as Suite)).toThrow()
  }
})
