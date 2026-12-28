import { expect, test } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { sample } from '../../fixtures/sample'
import { normalize, selectRun } from '../../domain/trace/normalize'
import { preset } from '../../domain/assertions/suite'
import { evaluateSuite } from '../../domain/assertions/evaluate'
import Assertions, { Results } from './Assertions'

test('editor starts unevaluated and results show counts and source references',()=>{
  const run=selectRun(normalize(sample),'trip')!
  const editor=renderToStaticMarkup(<Assertions run={run} demo/>)
  expect(editor).toContain('Run test')
  expect(editor).toContain('museum')
  expect(editor).not.toContain('<table')
  const suite=preset(true)
  const html=renderToStaticMarkup(<Results results={evaluateSuite(run,suite)} names={suite.rules.map(r=>r.label)}/>)
  expect(html).toContain('3 pass · 1 fail · 0 inconclusive')
  expect(html).toContain('peer #4, #6')
})
