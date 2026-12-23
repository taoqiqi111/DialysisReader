import {mkdirSync,copyFileSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const worker=process.argv[2]==='--worker'
const out=resolve((worker?process.argv[3]:process.argv[2])||'online/dist')
const files={}
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
mkdirSync(out,{recursive:true})
for(const f of ['index.html','app.js','scan.js','vision.mjs','style.css','../lab.mjs','../android/src/main/assets/clinical.js','../android/src/main/assets/labdata/medlist.js','../android/src/main/assets/labdata/medicines.js']){
  const name=f.split('/').at(-1)
  if(worker)files[name]=read(f)
  else copyFileSync(new URL(f,import.meta.url),resolve(out,name))
}
if(worker)writeFileSync(resolve(out,'index.js'),'const files='+JSON.stringify(files)+'\n'+read('vision.mjs').replace(/^export /gm,'')+'\n'+read('worker.mjs').replace(/^import .*$/m,'').replace('export async function recognize','async function recognize'))
