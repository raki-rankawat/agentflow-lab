import { expect, test } from 'vitest'
import { candidate } from '../../fixtures/candidate'
import { sample } from '../../fixtures/sample'
import { preset } from '../assertions/suite'
import { normalize, selectRun } from '../trace/normalize'
import { compareRuns, safeSummary, transition } from './compare'

const a = selectRun(normalize(sample),'trip')!
const b = selectRun(normalize(candidate),'visit')!
const retry = selectRun(normalize(sample),'retry')!
const suite = preset(true)

test('both runs use the same rules and expose separate evidence',()=>{
  const report = compareRuns(a,b,suite)
  expect(report.task).toBe('matching')
  expect(report.assertions.map(r => r.change)).toEqual(['regression','improvement','unchanged','unchanged'])
  expect(report.assertions[0].before.evidence[0].id).toBe('peer')
  expect(report.assertions[0].after.evidence).toEqual([
    {id:'visit',seq:[0,6]}, {id:'lookup',seq:[2,3]},
  ])
  expect(report.measurements.map(m => m.delta)).toEqual([30-80.1,-1,0,-2])
  expect(compareRuns(b,a,suite).measurements[1]).toMatchObject({before:0,after:1,delta:1})
})

test('incomplete evidence remains unavailable and changes interpretation',()=>{
  const missing = compareRuns(a,retry,suite)
  expect(missing.task).toBe('missing')
  expect(missing.measurements.every(m => m.after === null && m.delta === null)).toBe(true)
  expect(missing.assertions.map(r=>r.change)).toEqual(['lost evidence','unresolved','lost evidence','lost evidence'])
  expect(compareRuns(retry,a,suite).assertions.every(r=>r.change === 'new evidence')).toBe(true)
  expect(transition('inconclusive','inconclusive')).toBe('unchanged')
})

test('different tasks are flagged and private values never enter exported summaries',()=>{
  const secret = 'https://private.invalid/key'
  const trace = normalize({version:1,events:[
    {seq:0,t:0,id:secret,kind:'run',phase:'start',input:secret},
    {seq:1,t:10,id:secret,kind:'run',phase:'end',status:'error',error:secret},
  ]})
  const custom = preset(true)
  custom.rules[0] = {id:secret,label:secret,kind:'tool-forbidden',tool:secret}
  const report = compareRuns(selectRun(trace,secret)!,b,custom)
  expect(report.task).toBe('different')
  const exported = safeSummary(report,false,true)
  expect(exported.baseline.source).toBe('recorded')
  expect(exported.candidate.source).toBe('synthetic')
  expect(exported.assertions[0].baseline.refs).toEqual([{span:'baseline',seq:[0,1]}])
  expect(JSON.stringify(exported)).not.toMatch(/private|museum|visit|lookup|invalid|schedule|example/i)
})
