// The official runtime creates these controls during boot. The consent launcher
// never sends a message, so it must not be marked as a start action.
const controls = [
  ['#ns-input', 'input'],
  ['#ns-send', 'send'],
  ['#ns-key', 'key'],
  ['#ns-apply', 'key-save'],
] as const

type Mount = { querySelector(selector: string): Pick<Element, 'setAttribute'> | null }

export function markAssistantControls(mount: Mount) {
  for (const [selector, role] of controls) {
    mount.querySelector(selector)?.setAttribute('data-agent-check', role)
  }
}
