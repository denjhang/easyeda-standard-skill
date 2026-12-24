import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {search} from '../easyeda-standard/scripts/keys.mjs'
const read=ext=>readFileSync(new URL('../easyeda-standard/references/shortcuts.'+ext,import.meta.url),'utf8')
const rows=JSON.parse(read('json'))
test('120 settings, in order, with exact original text across JSON, Markdown and offline HTML',()=>{
  const md=read('md').split(/\r?\n/).filter(s=>/^\| \d+ /.test(s))
  const html=Array.from(read('html').matchAll(/<tr><td>.*?<\/tr>/g),m=>m[0])
  assert.deepEqual([rows.length,md.length,html.length],[120,120,120])
  rows.forEach(({ID,文档类型:d,快捷键:k,功能:f},i)=>{
    assert.equal(i,ID)
    assert.equal(d,i<46?'所有':i<73?'原理图':'PCB')
    const desc=f.replaceAll('\n','<br>')
    assert.equal(md[i],'| '+i+' | '+String.fromCharCode(96)+k+String.fromCharCode(96)+' | '+desc+' |')
    assert.equal(html[i],'<tr><td>'+i+'</td><td>'+d+'</td><td><kbd>'+k+'</kbd></td><td>'+desc+'</td></tr>')
  })
})
test('context includes shared actions, keeps duplicate keys, separates functions',()=>{
  const ids=(s,q)=>search(s,q).map(r=>r.ID)
  assert.deepEqual(['全部','所有','原理图','PCB'].map(s=>search(s).length),[120,46,73,93])
  assert.deepEqual(ids('PCB','+'),[83,108])
  assert.deepEqual(ids('PCB','-'),[82,107])
  assert.deepEqual(ids('PCB','Shift+1'),[26])
  assert.deepEqual(ids('原理图','alt+u'),[62])
  assert.deepEqual(ids('PCB','alt+u'),[])
  assert.deepEqual(ids('全部','T'),[64,94])
  assert.deepEqual(ids('PCB','铺铜'),[93,114,115])
  assert.deepEqual(ids('PCB','#119'),[119])
  assert.deepEqual(ids('PCB','1'),[96])
})
test('offline HTML matches CLI for every key and scope',()=>{
  const elements={
    input:{},select:{options:[]},span:{},
    tbody:{rows:rows.map(r=>({cells:Object.values(r).map(value=>({textContent:String(value)}))}))}
  }
  vm.runInNewContext(read('html').split('<script>')[1].split('</script>')[0],{
    document:{querySelector:key=>elements[key]}
  })
  for(const scope of ['','所有','原理图','PCB'])for(const term of ['',...rows.map(r=>r.快捷键),'#119','铺铜']){
    elements.select.value=scope
    elements.input.value=term
    elements.input.oninput()
    const visible=elements.tbody.rows.filter(r=>!r.hidden).map(r=>Number(r.cells[0].textContent))
    assert.deepEqual(visible,search(scope||'全部',term).map(r=>r.ID))
  }
})
