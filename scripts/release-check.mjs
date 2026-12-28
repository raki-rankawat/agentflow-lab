import process from 'node:process'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, lstatSync } from 'node:fs'
import { demoSummary } from '../public/demo-summary.js'
import { sample } from '../src/fixtures/sample.ts'

for (const path of ['netlify.toml','public/_headers']) {
  assert.notEqual(readFileSync(path,'utf8').charCodeAt(0),0xfeff,path + ' must be UTF-8 without a BOM')
}

const tracked = execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean)
const privatePath = /(^|\/)(local-data|exports|\.env[^/]*|[^/]*agent-trace[^/]*\.json|[^/]*\.(pem|key|pfx|p12))($|\/)/i
assert.ok(!tracked.some(path => privatePath.test(path)), 'Private path tracked. Review Git before publishing.')
const files = readdirSync('dist',{recursive:true}).map(s => s.replaceAll('\\','/'))
const read = path => readFileSync('dist/'+path,'utf8')
const json = path => JSON.parse(read(path))
const index = read('index.html')
const assets = [...index.matchAll(/(?:src|href)="\/(assets\/[\w.-]+)"/g)].map(m => m[1])
assert.ok(assets.some(s => s.endsWith('.js')) && assets.some(s => s.endsWith('.css')))
const allowed = new Set(['index.html','third-party.md','LICENSE.txt','_headers',...assets])
for (const path of files) {
  const stat = lstatSync('dist/'+path)
  assert.ok(!stat.isSymbolicLink() && !privatePath.test(path),'Unexpected link or private path in dist')
  if (stat.isDirectory()) continue
  assert.ok(stat.size > 0)
  if (!allowed.has(path)) {
    assert.ok(tracked.includes('public/'+path),'Unexpected public file: '+path)
    assert.ok(readFileSync('dist/'+path).equals(readFileSync('public/'+path)), 'Static asset mismatch: '+path)
  }
}
for (const path of [...allowed,'runtime/index.js','runtime/sandbox-worker.js','runtime/LICENSE.txt',
  'agentic-web-LICENSE.txt','bridge/action-bridge.html','site-actions.js','demo-summary.js','assistant.css'])
  assert.ok(files.includes(path), 'Missing '+path)
for (const path of ['links.json','agent-mcp.json','.well-known/nsdeploy.json','.well-known/nsdeploy-agent.json'])
  assert.ok(json(path))
const manifest = json('agent-manifest.json')
assert.deepEqual(manifest.allowed_peers,[])
assert.deepEqual(manifest.actions.agentTools,['get_demo_trace_summary'])
assert.deepEqual(json('bridge/agent-manifest.json').actions,{version:1})
assert.equal(manifest.networks[0].hocon,'./agentflow_lab.network.json')
assert.equal(json('agentflow_lab.network.json').tools[0].name,manifest.networks[0].front_man)
const summary = demoSummary()
assert.equal(summary.source,'synthetic')
const root = sample.events.find(e => e.id === summary.run && e.phase === 'end')
assert.equal(root.durationMs,summary.elapsedMs)
assert.equal(root.error,summary.reason)
assert.equal(root.status,summary.outcome)
assert.equal(sample.events.find(e => e.id === summary.call && e.phase === 'end').status,summary.callStatus)
assert.match(read('third-party.md'),/lucide-react/)
assert.match(read('third-party.md'),/xyflow/)
process.stdout.write('Release files, demo references, dependency notices and tracked path checks passed.\n')

assert.equal(read('LICENSE.txt'),readFileSync('LICENSE','utf8'))
const headers = read('_headers').replaceAll('\r','')
const discovery = ['agent-manifest.json','agentflow_lab.network.json','links.json','agent-mcp.json',
  '.well-known/nsdeploy.json','.well-known/nsdeploy-agent.json']
for (const path of discovery) assert.ok(headers.includes('/'+path+'\n  Access-Control-Allow-Origin: *'))
assert.equal(headers.match(/Access-Control-Allow-Origin/gi)?.length,discovery.length)
assert.ok(headers.includes("/runtime/sandbox-worker.js\n  Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'"))
process.stdout.write('Lab license and Netlify header definitions passed.\n')
