// Compare only plain numbers against the reference interval printed on this row.
const clean = s => String(s ?? '').normalize('NFKC').trim().replace(/−/g,'-')
const number = '[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)'
const plain = new RegExp('^'+number+'$')
const interval = new RegExp('^('+number+')\\s*[-~～至—–]\\s*('+number+')$')
const bound = new RegExp('^(<=|>=|<|>|≤|≥)\\s*('+number+')$')

function compare(value, range) {
  if (!plain.test(value) || !Number.isFinite(+value)) return null
  const pair = range.match(interval)
  if (pair) {
    const [,lo,hi] = pair
    if (!Number.isFinite(+lo) || !Number.isFinite(+hi) || +lo > +hi) return null
    return +value < +lo ? -1 : +value > +hi ? 1 : 0
  }
  const one = range.match(bound)
  if (!one || !Number.isFinite(+one[2])) return null
  const [,op,n] = one
  if (['<','<=','≤'].includes(op)) return +value > +n || (op==='<' && +value===+n) ? 1 : 0
  return +value < +n || (op==='>' && +value===+n) ? -1 : 0
}

export function evaluate(row) {
  const value = clean(row.value)
  const mark = clean(row.flag).toUpperCase()
  const flags=[mark,...(value.match(/^[↑↓HL]+|[↑↓HL]+$/gi)||[]).map(s=>s.toUpperCase())].filter(Boolean)
  const high = flags.some(s=>/^[↑H]+$/.test(s))
  const low = flags.some(s=>/^[↓L]+$/.test(s))
  const raw = value.replace(/^[↑↓HL]+|[↑↓HL]+$/gi,'').trim()
  const direction = compare(raw,clean(row.range).replace(/^(\d+(?:\.\d+)?)\s*--\s*(\d+(?:\.\d+)?)$/, '$1-$2'))
  const conflict = flags.some(s=>/[↑H]/.test(s)&&/[↓L]/.test(s)) || (high && low) || ((high || low) && direction!==null && direction!==(high?1:-1))
  const abnormal = conflict || high || low || !!direction
  const review = conflict || direction===null || !clean(row.name) || flags.some(s=>!(/^[↑H]+$|^[↓L]+$/.test(s)))
  const label = conflict ? '标记冲突' : high || direction===1 ? '↑ 偏高' : low || direction===-1 ? '↓ 偏低' : review ? '' : '区间内'
  return {abnormal,review,label:label+(review?' 待核对':'')}
}

export function sequence(rows,total) {
  const messages = [], seen = new Set(), duplicates = new Set()
  const valid = n => /^\d+$/.test(clean(n)) && +clean(n)>0 && +clean(n)<=10000
  const expected = valid(total) ? +clean(total) : 0
  if (!expected) messages.push('请对照原单填写总项数')
  for (const row of rows) {
    if (!valid(row.no)) { messages.push('有序号缺失或无效'); continue }
    const n = +clean(row.no)
    if (seen.has(n)) duplicates.add(n)
    seen.add(n)
  }
  if (duplicates.size) messages.push('重复序号 '+[...duplicates].join('、'))
  if (expected && expected!==rows.length) messages.push('实际行数与总项数不符')
  const last = Math.max(expected,0,...seen)
  const missing = []
  for (let n=1;n<=last;n++) if (!seen.has(n)) missing.push(n)
  if (missing.length) messages.push('缺少序号 '+missing.slice(0,20).join('、')+(missing.length>20?'…':''))
  return [...new Set(messages)]
}
export const order = (a,b) => (+clean(a.no)||Infinity)-(+clean(b.no)||Infinity)
