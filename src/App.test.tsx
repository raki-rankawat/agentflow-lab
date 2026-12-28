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

test('assistant starts offline with separate consent and runtime slots', () => {
  const html = renderToStaticMarkup(<App />)
  expect(html).toContain('Assistant off')
  expect(html).toContain('Allow connections and start assistant')
  for (const slot of ['header','chat','agents','settings'])
    expect(html).toContain('data-ns-slot="' + slot + '"')
  expect(html).not.toContain('Replace overview with runtime snapshot')
})
