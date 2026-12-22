// Each band is recognized separately so wide spaces cannot merge neighbouring cells.
function groupBands(bands, numbered, offset) {
  const points=[]
  bands.forEach((band,k)=>band.forEach(([text,x,y,h])=>points.push({text,x,y,h,k})))
  points.sort((a,b)=>a.y-b.y)
  const lines=[]
  for(const p of points){
    let line=lines[lines.length-1]
    if(!line || p.y-line.y>Math.max(4,.62*Math.max(p.h,line.h))){
      line={y:p.y,h:p.h,parts:[]}
      lines.push(line)
    }
    line.parts.push(p)
    line.y+=(p.y-line.y)/line.parts.length
  }
  return lines.map((line,i)=>{
    const [title,result,unit,ref]=bands.map((_,k)=>line.parts.filter(p=>p.k===k)
      .sort((a,b)=>a.x-b.x).map(p=>p.text).join('').trim())
    const m=numbered && title.match(/^(\d+)[.、]?/)
    const flag=(result.match(/[↑↓HL]+$/i)||[''])[0]
    let range=ref.normalize('NFKC').trim(), suffix=''
    const pair=range.match(/^((?:[<>≤≥]=?\s*)?\d+(?:\.\d+)?(?:\s*[-~—–至]\s*\d+(?:\.\d+)?)?)\s*([%a-zA-Zμµ].*)$/)
    if(pair){range=pair[1];suffix=pair[2]}
    return {no:numbered?(m?m[1]:''):String(offset+i+1),name:m?title.slice(m[0].length):title,
      value:result.slice(0,result.length-flag.length).trim(),unit:unit||suffix,range,flag}
  })
}
const layouts={
  upper:{title:'长图上单 · 双栏生化',box:[5.8,15.6,93.5,47],cuts:[[45,62,77],[43,60,77]],split:51},
  lower:{title:'长图下单 · 单栏尿检',box:[5,73.7,96,87],cuts:[[46,62,71]],numbered:true},
  cbc:{title:'双栏血常规 · 有序号',box:[4.5,23.4,95,65],cuts:[[44,73,73],[44,73,73]],split:50,numbered:true},
  single:{title:'单栏化验 · 无序号',box:[5,23,95,80],cuts:[[45,62,75]]},
  follow:{title:'随访 · 基本信息及首列七行',box:[22.4,11.3,36.8,35.7],header:[8.8,8.1,53.8,11.6]}
}
const followNames=['姓名','性别','年龄','首次透析时间','日期','血管通路','临床表现/体征','实际透析频率','透析器型号','抗凝剂','干体重（kg）']
function followBoxes(box,head){
  const [x,y,r,b]=box,[a,t,z,u]=head
  const edges=[0,0.23,0.4,0.59,1]
  return followNames.map((_,i)=>i<4?[a+(z-a)*edges[i],t,a+(z-a)*edges[i+1],u]:
    [x,y+(b-y)*(i-4)/7,r,y+(b-y)*(i-3)/7])
}
