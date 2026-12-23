import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const plan=runInNewContext(readFileSync(new URL('smart_layout.js',import.meta.url),'utf8')+';planReading')
const w=500,h=700,pixels=new Uint8Array(w*h*4)
function rect(x,y,width,height){
  for(let row=y;row<y+height;row++)
    pixels.fill(0,(w*row+x)*4,(w*row+x+width)*4)
}
function cols(y){
  for(let i=0;i<6;i++){
    rect(45,y+20*i,189,10)
    rect(265,y+20*i,190,10)
  }
}
const read=()=>Array.from(plan({w,h,pixels:pixels.buffer,letters:[]}),b=>b.type)
pixels.fill(255)
assert.deepEqual(read(),['image'])
rect(40,25,410,30)
cols(100)
rect(40,260,420,60)
cols(360)
assert.deepEqual(read(),['image','left','right','image','left','right'])
pixels.fill(255)
rect(32,88,440,2)
cols(100)
rect(32,222,440,2)
assert.deepEqual(read(),['image'])
pixels.fill(255)
for(let y=24;y<640;y+=22)rect(32,y,407,8)
assert(!read().includes('left'))
console.log('PASS untagged scans, spanning figure, ruled table and single column')
