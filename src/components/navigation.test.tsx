import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { sections, route } from './navigation'
import Sidebar from './Sidebar'
import Inspector from '../features/traces/Inspector'
import { Selection } from '../features/traces/Selection'
import { Report } from '../features/testing/Compare'
import { Results } from '../features/testing/Assertions'
import { normalize, selectRun } from '../domain/trace/normalize'
import { compareRuns } from '../domain/comparison/compare'
import { preset } from '../domain/assertions/suite'
import { sample } from '../fixtures/sample'
import { candidate } from '../fixtures/candidate'

test('five stable routes with one current link and a labeled drawer',()=>{
  expect(sections.map(s=>s.id)).toEqual(['overview','trace','assertions','compare','assistant'])
  for (const {id} of sections) {
    expect(route('#'+id).page.id).toBe(id)
    const html = renderToStaticMarkup(<Sidebar active={id}/>)
    expect(html.match(/aria-current="page"/g)).toHaveLength(1)
    expect(html).toContain('href="#'+id+'" aria-current="page"')
    expect(html).toContain('aria-controls="drawer"')
    expect(html).toContain('aria-expanded="false"')
  }
})

test('old links keep their target and unknown hashes fall back safely',()=>{
  for (const target of ['raw','communication','timeline']) {
    expect(route('#'+target)).toMatchObject({page:{id:'trace'},target})
  }
  expect(route('#baseline')).toMatchObject({page:{id:'overview'},target:'baseline'})
  expect(route('#invalid')).toMatchObject({page:{id:'overview'},valid:false})
})

const session = normalize(sample)
const trip = selectRun(session,'trip')!
const visit = selectRun(normalize(candidate),'visit')!
const suite = preset(true)
const report = compareRuns(trip,visit,suite)

test('section rendering keeps the editor, candidate picker and filters mounted for the same root',()=>{
  for (const {id} of sections) {
    const html = renderToStaticMarkup(<Inspector section={id} root="trip" session={session} name="Demo" demo/>)
    expect(html).toContain('11 run events')
    expect(html).toContain('Search spans')
    expect(html).toContain('Reset suite')
    expect(html).toContain('Import candidate')
    expect(html).toContain('80.1 ms')
    expect(html).toContain('museum (peer) succeeded')
  }
})

test('assertion and comparison controls resolve evidence in their own source',()=>{
  const html = renderToStaticMarkup(<Selection.Provider value={{spans:session.spans,inspect:()=>{}}}>
    <Results results={report.assertions.map(row=>row.before)} names={suite.rules.map(r=>r.label)}/>
    <Report report={report} candidateRun={visit}/>
  </Selection.Provider>)
  expect(html).toContain('3 pass · 1 fail · 0 inconclusive')
  expect(html.match(/class="reference">peer #4, #6/g)).toHaveLength(2)
  expect(html).toContain('class="reference">lookup #2, #3')
  expect(html).toContain('regression')
  expect(html).toContain('improvement')
  expect(html).toContain('30 ms')
})
