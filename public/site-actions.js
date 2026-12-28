// Adapted from the agentify-website action template. Apache-2.0.
import { demoSummary } from './demo-summary.js'

export function registerActions(actions) {
  actions.register({
    name: 'get_demo_trace_summary',
    description: 'Read the synthetic museum trace summary, parent outcome, duration, error and peer call with evidence IDs. Use for every demo question.',
    effect: 'read',
    inputSchema: { type:'object', properties:{}, additionalProperties:false },
    execute: () => demoSummary(),
  })
}
