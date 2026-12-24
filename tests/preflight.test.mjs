import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {spawnSync} from 'node:child_process'

const probe = fileURLToPath(new URL('../easyeda-standard/scripts/preflight.mjs', import.meta.url))
test('bind only the observed page and isolate owners across reconnects', t => {
  const dir = mkdtempSync(join(tmpdir(),'easyeda-std-test-'))
  t.after(() => rmSync(dir, {recursive:true,force:true}))
  const old = join(dir,'lceda-std-3580-owner-v1.json')
  const previous = JSON.stringify({pid:8,connectedAt:12,owner:'previous'})
  writeFileSync(old,previous)
  const mock = join(dir,'mock.mjs')
  writeFileSync(mock,`globalThis.fetch = async (url,{body}) => {
    const {id,method,params} = JSON.parse(body)
    const time = Number(process.env.MOCK_CONNECTION)
    let result
    if (method==='tools/list') result={tools:[{name:'lceda_open_schematic'},{name:'lceda_document_state'}]}
    else {
      if(method!=='tools/call') throw Error('Unexpected method')
      let value
      if(params.name==='lceda_hot_status') value={pid:8,editor:time?'connected':'awaiting-editor',connectedAt:time||null}
      else if(params.name==='lceda_document_state') {
        value={target:{type:'3',tabId:'c'.repeat(32),uuid:null,id:'c'.repeat(32),session:'test'},revision:'1'.repeat(64)}
      } else if(params.name==='lceda_open_schematic') {
        const active='a'.repeat(32), opened=active===params.arguments.uuid
        value={active,opened,navigationRequired:!opened}
      } else throw Error('Unexpected tool')
      result={content:[{type:'text',text:JSON.stringify(value)}]}
    }
    return {ok:true,json:async()=>({id,result})}
  }`)
  function run(owner,time,args,status=0) {
    const env={...process.env,TEMP:dir,TMP:dir,TMPDIR:dir,CODEX_THREAD_ID:owner,MOCK_CONNECTION:String(time)}
    const r=spawnSync(process.execPath,['--import',pathToFileURL(mock).href,probe,...args],{env,cwd:dir,encoding:'utf8'})
    assert.equal(r.status,status,r.stdout+r.stderr)
    return r.stdout
  }
  const bind=['--bind-page','a'.repeat(32)]
  assert.equal(JSON.parse(run('A',0,[])).browserProjectCreation,'independent')
  run('A',0,bind,1)
  run('A',13,['--check'],1)
  run('A',13,['--bind-page','b'.repeat(32)],1)
  run('A',13,bind)
  run('B',13,bind,1)
  run('A',13,['--check'])
  run('B',13,['--check'],1)
  run('B',13,['--release'],1)
  run('A',14,['--check'],1)
  run('B',14,bind)
  run('B',14,['--release'])
  run('B',14,['--check'],1)
  run('A',15,['--bind-pcb','b'.repeat(32)],1)
  assert.match(run('A',15,['--bind-pcb','c'.repeat(32)]),/"documentType": "3"/)
  run('B',15,['--bind-pcb','c'.repeat(32)],1)
  run('A',15,['--release'])
  run('A',13,['--release'])
  assert.equal(readFileSync(old,'utf8'),previous)
})
