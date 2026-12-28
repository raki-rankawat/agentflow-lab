import Evidence from './Evidence'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { normalize, type Session } from '../../domain/trace/normalize'
import { sample } from '../../fixtures/sample'
import Inspector from './Inspector'

const render = (session: Session) => renderToStaticMarkup(<Inspector session={session} name="demo" />)

test('shows selected run separately from the entire synthetic session', () => {
  const html = render(normalize(sample))
  expect(html).toContain('14 session events')
  expect(html).toContain('11 run events')
  expect(html).toContain('80.1 ms')
})

test('renders empty state, paginates notes and escapes untrusted labels', () => {
  expect(render(normalize({version:1,events:[]}))).toContain('no events')
  const html = render(normalize({version:1,events:Array.from({length:26},(_,seq) =>
    ({seq,t:seq,phase:'note',kind:'<script>',apiKey:'private-value'}))}))
  expect(html).toContain('&lt;script&gt;')
  expect(html).not.toContain('private-value')
  expect(html).not.toContain('#25')
  expect(html).toContain('Next')
})

test('shows call direction, propagated errors and labeled partial text', () => {
  const session = normalize(sample)
  const html = render(session)
  expect(html).toContain('city_guide')
  expect(html).toContain('museum.example')
  expect(html).toContain('Error evidence')
  expect(html).toContain('Inclusive durations')
  const evidence = renderToStaticMarkup(<Evidence spans={[session.spans.get('answer')!]}/>)
  expect(evidence).toContain('Partial stream')
  expect(evidence).toContain('Open on')
  expect(evidence).toContain('End #10')
})
