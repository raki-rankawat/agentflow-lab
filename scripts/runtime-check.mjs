// Adapted from the Apache-2.0 agentify-website scripted tool test.
import { URL } from 'node:url'
import { Engine } from '../public/runtime/engine.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ActionRegistry } from '../public/runtime/actions.js'
import { AgentNetwork } from '../public/runtime/kernel.js'
import { runAgent } from '../public/runtime/runner.js'
import { TraceBus } from '../public/runtime/trace.js'
import { registerActions } from '../public/site-actions.js'
import { ScriptedModel } from './scripted_model.mjs'
import { parseTrace } from '../src/domain/trace/parse.ts'

const manifest = JSON.parse(readFileSync('public/agent-manifest.json','utf8'))
const config = JSON.parse(readFileSync('public/agentflow_lab.network.json','utf8'))
const name = 'agentflow_lab'
const base = 'http://localhost:8080'
const action = 'get_demo_trace_summary'

test('only a parameterless local synthetic read is exposed',()=>{
  const definitions = []
  registerActions({register:d => definitions.push(d)})
  assert.deepEqual(manifest.actions.agentTools,[action])
  assert.deepEqual(manifest.allowed_peers,[])
  assert.equal(definitions.length,1)
  const [read] = definitions
  assert.equal(read.effect,'read')
  assert.equal(read.inputSchema.additionalProperties,false)
  assert.deepEqual(read.execute(),{source:'synthetic',run:'trip',outcome:'error',elapsedMs:80.1,
    reason:'Deadline exceeded',peer:'museum',call:'peer',callStatus:'ok',evidence:[6,12]})
})

test('official runner dispatches the read with scripted inference and exports valid v1 evidence',async()=>{
  const network = new AgentNetwork(config,name)
  const actions = new ActionRegistry()
  registerActions({register:actions.register.bind(actions,{base,network:name})})
  const llm = new ScriptedModel([{tool:'website_'+action,arguments:{}},{text:'Script finished.'}])
  const trace = new TraceBus()
  const ctx = {network,manifest,actions,baseOrigin:base,displayOrigin:new URL(base).host,trace,
    isTop:true,frontMan:network.findFrontMan(),history:[],llm}
  await runAgent(ctx,ctx.frontMan,'Which call succeeded?',null,[])
  assert.ok(llm.toolNames(0).includes('website_'+action))
  const receipt = llm.toolResults(1)[0]
  assert.equal(receipt.status,'succeeded')
  assert.match(JSON.stringify(receipt),/Deadline exceeded/)
  assert.equal(parseTrace(trace.export()).ok,true)
})

test('scripted engine turn records a root, a successful Lab tool and no partner calls',async()=>{
  const engine = new Engine({originUrl:base})
  registerActions({register:engine.actions.register.bind(engine.actions,{base,network:name})})
  const llm = new ScriptedModel([{tool:'website_'+action,arguments:{}},{text:'Script finished.'}])
  engine.top = {base, network:new AgentNetwork(config,name), manifest, llm}
  await engine.run('Explain the synthetic museum run.')
  const exported = engine.trace.export()
  assert.equal(parseTrace(exported).ok,true)
  const ends = exported.events.filter(e => e.phase === 'end')
  assert.ok(ends.some(e => e.kind === 'run' && e.status === 'ok'))
  assert.ok(ends.some(e => e.kind === 'tool' && e.status === 'ok' && e.tool === 'website_'+action))
  assert.ok(!exported.events.some(e => e.kind === 'remote_call'))
})
