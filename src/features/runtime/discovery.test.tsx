import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import App from '../../App'
import { markAssistantControls } from './discovery'

vi.mock('../../components/navigation', async importOriginal => {
  const nav = await importOriginal<typeof import('../../components/navigation')>()
  return { ...nav, useNavigation: () => nav.route('#assistant').page }
})

test('assistant keeps consent explicit and avoids a competing demo start action', () => {
  const html = renderToStaticMarkup(<App/>)
  expect(html).toContain('Allow connections and start assistant')
  expect(html).toContain('Assistant off')
  // The hidden Overview keeps its own demo action mounted.
  const toolbar = html.split('</header>')[0]
  expect(toolbar).toContain('Load synthetic demo')
  expect(toolbar).not.toContain('Try synthetic demo')
  expect(html).not.toContain('data-agent-check=')
})

test('only the four mounted runtime controls receive the documented roles', () => {
  const attributes = new Map<string,string>()
  markAssistantControls({
    querySelector: selector => ({
      setAttribute(name, value) {
        expect(name).toBe('data-agent-check')
        attributes.set(selector,value)
      },
    }),
  })
  expect(Object.fromEntries(attributes)).toEqual({
    '#ns-key':'key', '#ns-apply':'key-save', '#ns-input':'input', '#ns-send':'send',
  })
})
