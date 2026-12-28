import { expect, test } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { candidate } from '../../fixtures/candidate'
import { sample } from '../../fixtures/sample'
import { normalize, selectRun } from '../../domain/trace/normalize'
import { preset } from '../../domain/assertions/suite'
import { compareRuns } from '../../domain/comparison/compare'
import Compare, { Report } from './Compare'

const session = normalize(sample)
const baseline = selectRun(session,'trip')!
const suite = preset(true)

test('comparison starts with an explicit baseline and no candidate results',()=>{
  const html = renderToStaticMarkup(<Compare baseline={baseline} source={{session,demo:true,name:'Museum'}} suite={suite}/>)
  expect(html).toContain('Import candidate')
  expect(html).toContain('Another root')
  expect(html).not.toContain('Export summary')
})

test('labels transitions, signed changes and missing data',()=>{
  const visit = selectRun(normalize(candidate),'visit')!
  const report = compareRuns(visit,baseline,suite)
  const html = renderToStaticMarkup(<Report report={report}/>)
  expect(html).toContain('regression')
  expect(html).toContain('improvement')
  expect(html).toContain('+50.1')
  const partial = compareRuns(baseline,selectRun(session,'retry')!,suite)
  const warning = renderToStaticMarkup(<Report report={partial}/>)
  expect(warning).toContain('Task inputs are missing')
  expect(warning).toContain('N/A')
})
