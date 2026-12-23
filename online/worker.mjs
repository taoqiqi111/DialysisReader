import {providers,validRequest,bodyFor,parseVision} from './vision.mjs'
const failure=(message,status=400)=>Response.json({message},{status,headers:{'Cache-Control':'no-store'}})
export async function recognize(req,send=fetch){
  if(req.method!=='POST'||!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||'')||req.headers.get('x-reader-action')!=='confirmed')return failure('请在识别页重新确认。',403)
  if(Number(req.headers.get('content-length'))>8100000)return failure('图片过大，请缩小选区。',413)
  let x
  try{x=await req.json()}catch{return failure('请求格式不正确。')}
  if(!validRequest(x))return failure('请检查服务、模型 ID、密钥和图片大小。')
  let response
  try{
    response=await send(providers[x.provider].url,{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(90000),
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+x.key},
      body:JSON.stringify(bodyFor(x))
    })
  }catch{return failure('连接模型失败或已超时，请检查服务及网络。',502)}
  if(!response.ok){
    const errors={401:'密钥无效，请确认服务和密钥所属地域。',402:'模型账户余额不足。',403:'服务拒绝访问，请核对地域和模型权限。',404:'找不到该模型，请核对模型 ID。',429:'服务繁忙或额度不足，请稍后重试。'}
    return failure(errors[response.status]||'服务未能处理请求，请核对图像输入支持和模型 ID。',502)
  }
  try{
    const result=parseVision(x.kind,await response.json())
    return Response.json(result,{headers:{'Cache-Control':'no-store'}})
  }catch{return failure('返回内容缺失、截断或格式不正确。请检查裁片，或更换视觉模型。',502)}
}
export default {async fetch(req){
  const path=new URL(req.url).pathname
  if(path==='/api/recognize')return recognize(req)
  const name=path==='/'?'index.html':path.slice(1)
  if(!Object.hasOwn(files,name)||!['GET','HEAD'].includes(req.method))return new Response('Not found',{status:404})
  const type=name.endsWith('.html')?'text/html':name.endsWith('.css')?'text/css':'text/javascript'
  return new Response(req.method==='HEAD'?null:files[name],{headers:{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}})
}}
