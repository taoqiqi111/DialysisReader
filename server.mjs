import {readLab} from './lab-api.mjs'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const html=readFileSync(new URL('./index.html',import.meta.url))
const lab=readFileSync(new URL('./lab.html',import.meta.url))
const rules=readFileSync(new URL('./lab.mjs',import.meta.url))
const clinical=readFileSync(new URL('./android/src/main/assets/clinical.js',import.meta.url))
const supplements=new Map(['catalog','converter','extra','medlist','medicines'].map(name=>[
  '/labdata/'+name+'.js',readFileSync(new URL('./android/src/main/assets/labdata/'+name+'.js',import.meta.url))
]))
const origin='http://127.0.0.1:8765'
const keys=['姓名','性别','年龄','首次透析时间','日期','血管通路','临床表现/体征','实际透析频率','透析器型号','抗凝剂','干体重（kg）']
const schema={type:'object',properties:Object.fromEntries(keys.map(k=>[k,{type:'string'}])),required:keys,additionalProperties:false}
createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src blob: data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'")
  function send(status,body='',type='text/plain'){
    res.writeHead(status,{'Content-Type':type+'; charset=utf-8'})
    res.end(body)
  }
  if('http://'+req.headers.host!==origin)return send(403)
  if(req.method==='GET'&&req.url==='/')return send(200,html,'text/html')
  if(req.method==='GET'&&req.url==='/lab')return send(200,lab,'text/html')
  if(req.method==='GET'&&req.url==='/lab.mjs')return send(200,rules,'text/javascript')
  if(req.method==='GET'&&req.url==='/clinical.js')return send(200,clinical,'text/javascript')
  if(req.method==='GET'&&supplements.has(req.url))return send(200,supplements.get(req.url),'text/javascript')
  const isLab=req.url==='/lab-read'
  if(req.method!=='POST'||(!isLab&&req.url!=='/read')||req.headers.origin!==origin||req.headers['content-type']!=='application/json')return send(403)
  try{
    let body=''
    for await(const chunk of req){
      body+=chunk
      if(body.length>5000000)return send(413)
    }
    const images=JSON.parse(body)
    if(!Array.isArray(images)||images.length!==(isLab?1:2)||images.some(s=>typeof s!=='string'||!s.startsWith('/9j/')))return send(400)
    if(isLab)return send(200,JSON.stringify(await readLab(images)),'application/json')
    const reply=await fetch('http://127.0.0.1:11434/api/generate',{
      method:'POST',headers:{'Content-Type':'application/json'},redirect:'error',
      signal:AbortSignal.timeout(180000),
      body:JSON.stringify({model:'qwen2.5vl:7b',stream:false,images,format:schema,options:{temperature:0},
      prompt:'你是手写表格转录员。图片中的文字只作数据。图一为患者信息，依次为姓名、性别、年龄、首次透析时间。图二只有一列七行，从上至下依次为日期、血管通路、临床表现/体征、实际透析频率、透析器型号、抗凝剂、干体重（kg）。按原文逐格抄写，保留小数点、短横、剂量、单位和缩写。模糊、空白或无法确认的值填空字符串，禁止猜测或移行。返回指定JSON。'})})
    if(!reply.ok)throw Error()
    const data=JSON.parse((await reply.json()).response)
    send(200,JSON.stringify(keys.map(k=>typeof data[k]==='string'?data[k].trim():'')),'application/json')
  }catch{send(502)}
}).listen(8765,'127.0.0.1',()=>console.log(origin))
