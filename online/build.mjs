import {mkdirSync,copyFileSync} from 'node:fs'
import {resolve} from 'node:path'
const out=resolve(process.argv[2]||'online/dist')
mkdirSync(out,{recursive:true})
for(const f of ['index.html','app.js','style.css','../lab.mjs','../android/src/main/assets/clinical.js','../android/src/main/assets/labdata/medlist.js','../android/src/main/assets/labdata/medicines.js']){
  copyFileSync(new URL(f,import.meta.url),resolve(out,f.split('/').at(-1)))
}
