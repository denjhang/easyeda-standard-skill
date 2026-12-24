import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const rows = JSON.parse(readFileSync(new URL('../references/shortcuts.json',import.meta.url),'utf8'))

export function search(scope='全部', query='') {
  if (!['全部','所有','PCB','原理图'].includes(scope)) throw Error('使用 全部、所有、PCB 或 原理图')
  const q=query.trim().toLowerCase()
  const key=rows.some(r=>r.快捷键.toLowerCase()===q)
  return rows.filter(r => {
    if (scope!=='全部' && r.文档类型!=='所有' && scope!==r.文档类型) return false
    if (!q) return true
    if (q.startsWith('#')) return '#'+r.ID===q
    return key ? r.快捷键.toLowerCase()===q : r.功能.toLowerCase().includes(q)
  })
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const [, , scope, ...terms]=process.argv
  const found=search(scope,terms.join(' '))
  for(const r of found) console.log([r.ID,r.文档类型,r.快捷键,r.功能.replaceAll('\n',' ')].join('\t'))
  if (!found.length) { console.error('没有匹配的设置项，请核对当前文档和编辑器设置。'); process.exitCode=1 }
}
