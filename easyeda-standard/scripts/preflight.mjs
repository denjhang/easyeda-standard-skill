// Metadata by default. --bind-page additionally verifies a locally observed
// schematic UUID. --bind-pcb verifies the currently visible PCB tab ID.
// Never use this shared bridge to create or search projects.
// Cooperative ownership only. The editor protocol does not attest a Codex thread.
import {createHash} from 'node:crypto'
import {readFileSync, writeFileSync, realpathSync, unlinkSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const legacy = join(tmpdir(), 'lceda-std-3580-owner-v1.json')
const thread = process.env.CODEX_THREAD_ID
const owner = thread && createHash('sha256').update(JSON.stringify([thread,realpathSync('.')])).digest('hex')
function current(file) {
  try { return JSON.parse(readFileSync(file,'utf8')) }
  catch(e) { if (e.code !== 'ENOENT') throw e }
}
// No browser, mouse, credentials, schema execution or automatic retries.
const endpoint = 'http://127.0.0.1:3580/mcp'
let seq = 0
async function rpc(method, params = {}) {
  const id = ++seq
  const response = await fetch(endpoint, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
    headers: {'Content-Type':'application/json', Accept:'application/json, text/event-stream'},
    body: JSON.stringify({jsonrpc:'2.0', id, method, params})
  })
  if (!response.ok) throw Error('HTTP ' + response.status)
  const body = await response.json()
  if (body.id !== id || body.error) throw Error(body.error?.message || 'Unexpected RPC response')
  return body.result
}
async function statusOnly() {
  const name = 'lceda_hot_status', args = {}
  const r = await rpc('tools/call', {name, arguments:args})
  const text = r.content.find(c => c.type === 'text')?.text
  if (r.isError || !text) throw Error(name + ': ' + (text || 'no result'))
  return JSON.parse(text)
}
const print = data => console.log(JSON.stringify(data, null, 2))
async function main() {
  const [option, tool] = process.argv.slice(2)
  const {tools} = await rpc('tools/list')
  const names = tools.map(t => t.name)
  if (option === '--schema') {
    if (!tool) return print(names)
    const entry = tools.find(t => t.name === tool)
    if (!entry) throw Error('Unknown tool: ' + tool)
    return print(entry.inputSchema)
  }
  if (option && !['--reserve','--bind','--check','--bind-page','--bind-pcb','--release'].includes(option)) throw Error('Unknown option')
  const status = await statusOnly()
  if (!Number.isSafeInteger(status.pid) || !(status.connectedAt == null || Number.isSafeInteger(status.connectedAt))) throw Error('Invalid service identity')
  const live = status.editor === 'connected' && !!status.connectedAt
  const lock = join(tmpdir(), 'lceda-std-3580-v2-'+status.pid+'-'+status.connectedAt+'.json')
  const old = current(legacy)
  const oldLive = live && old?.pid === status.pid && old.connectedAt === status.connectedAt
  const held = live ? (current(lock) || (oldLive ? old : undefined)) : undefined
  const mine = !!owner && held?.owner === owner
  const missing = ['lceda_workspace','lceda_inspect_sheet','lceda_sheet_action','lceda_save',
    'lceda_library','lceda_place_part','easyeda_connect_pins','get_design_source',
    'apply_design_source','lceda_native_export'].filter(name => !names.includes(name))
  const bound = mine && status.editor === 'connected' && !!status.connectedAt &&
    held.pid === status.pid && held.connectedAt === status.connectedAt
  print({tools:names.length, editor:status.editor, generation:status.generation,
    building:status.building, busy:status.busy, lastError:status.lastError, missing,
    reservation:!held?'free':mine?'this-session':'other-session', bound,
    browserProjectCreation:'independent', previousConnectionRecord:!!old && !oldLive})
  if (!option) return
  if (option === '--release') {
    let released=false
    for (const file of [lock,legacy]) if (owner && current(file)?.owner===owner) {
      unlinkSync(file)
      released=true
    }
    if (!released) throw Error('No reservation belonging to this session')
    return print({released:true})
  }
  if (!owner || (held && !mine)) throw Error('Missing CODEX_THREAD_ID or another session owns the reservation')
  if (status.busy || status.building) throw Error('Service busy. Browser project creation is independent.')
  if (option === '--reserve') {
    throw Error('Reservation retired. Open your own tab directly. Do not retry.')
  }
  if (option === '--bind' || option === '--bind-page' || option === '--bind-pcb') {
    const pcb=option==='--bind-pcb'
    const name=pcb?'lceda_document_state':'lceda_open_schematic'
    if (!live || !/^[0-9a-f]{32}$/i.test(tool||'') || !names.includes(name))
      throw Error('Need '+name+' and the persistent page ID observed in this tab')
    const result=await rpc('tools/call',{name,arguments:pcb?{}:{uuid:tool}})
    const data=!result.isError && JSON.parse(result.content.find(c=>c.type==='text').text)
    if (pcb?!(data?.target?.type==='3' && data.target.session &&
              (data.target.tabId??data.target.uuid)===tool && data.target.id && data.revision):
            (!data.opened || data.active!==tool || data.navigationRequired!==false))
      throw Error('Active page does not match. Continue only in your own tab.')
    const next=await statusOnly()
    if (next.pid!==status.pid || next.connectedAt!==status.connectedAt || next.editor!=='connected')
      throw Error('Connection changed during verification')
    if (!mine) writeFileSync(lock,JSON.stringify({owner,pid:status.pid,connectedAt:status.connectedAt}),{flag:'wx',mode:0o600})
    return print({bindingRecorded:true,activePageMatched:true,...(pcb?{documentType:'3',revision:data.revision}:{})})
  }
  if (!bound) throw Error('Unbound or changed connection. Do not operate the editor.')
  print({sameConnection:true})
}
main().catch(error => {
  console.error('MCP 只读检查失败', error.message, error.cause?.code || '')
  process.exitCode = 1
})
