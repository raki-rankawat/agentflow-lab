import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import App from './App'

test('empty shell identifies the source and offers guidance and local import', () => {
  const html = renderToStaticMarkup(<App />)
  expect(html).toContain('No data')
  expect(html).toContain('No trace loaded')
  expect(html).toContain('Trace requirements')
  expect(html).toContain('type="file"')
})
