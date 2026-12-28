// Node 24. Gera uma folha de estudo a partir de desenho nativo.
const fs=require('node:fs'), z=require('node:zlib'), path=require('node:path');

const {name,side:W,colors,poses:ids,draw,outline}=require('./design.cjs')
const dir=__dirname, pal=['000000',...colors]
const safe=s=>typeof s==='string' && /^[a-zA-Z][a-zA-Z0-9_-]*$/.test(s)
if(!safe(name)||['dupla','previa','destaques','repouso'].includes(name.toLowerCase())||!Number.isInteger(W)||W<8||W>512||
 ids.length!==16||!ids.every(safe)||new Set(ids.map(k=>k.toLowerCase())).size!==16||
 colors.length<1||colors.length>15||new Set(colors).size!==colors.length||!colors.every(c=>/^[0-9a-f]{6}$/.test(c))) throw Error('design.cjs inválido')
function png(name,rows,s=1) {
 let w=rows[0].length*s,h=rows.length*s
 function u32(n){let a=Buffer.alloc(4);a.writeUInt32BE(n);return a}
 function chunk(n,data){let v=Buffer.concat([Buffer.from(n),data]);return Buffer.concat([u32(data.length),v,u32(z.crc32(v))])}
 let raw=Buffer.alloc((w+1)*h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)raw[j*(w+1)+i+1]=rows[Math.floor(j/s)][Math.floor(i/s)]
 fs.writeFileSync(path.join(dir,name+'.png'),Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([u32(w),u32(h),Buffer.from([8,3,0,0,0])])),chunk('PLTE',Buffer.from(pal.join(''),'hex')),chunk('tRNS',Buffer.from([0])),chunk('IDAT',z.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]))
}

function sprite(mode){
 const owner=Array(W*W).fill(''), art=Array.from({length:W},()=>Array(W).fill(0))
 let ox=0,oy=0,layer='',depth=-Infinity
 const seen=new Set()
 function part(id,z){
   if(!id||seen.has(id)||!Number.isFinite(z)||z<depth)throw Error(mode+' camada repetida ou fora de ordem '+id)
   seen.add(id);layer=id;depth=z
 }
 function dot(c,x,y){
   x+=ox;y+=oy
   if(!layer||![c,x,y].every(Number.isInteger)||c<0||c>=pal.length||x<0||y<0||x>=W||y>=W)
      throw Error(mode+' '+layer+' pixel inválido '+[c,x,y])
   art[y][x]=c;owner[y*W+x]=c?layer:''
 }
 const at=(x,y,fn)=>{ox+=x;oy+=y;try{fn()}finally{ox-=x;oy-=y}}
 const checks=[]
 function keep(id,min,colors){if(!(Number.isInteger(min)&&min>0))throw Error('mínimo inválido');checks.push([id,min,colors])}
 function L(c,...p){
 for(let i=0;i<p.length-2;i+=2){
 let x=p[i],y=p[i+1],dx=p[i+2]-x,dy=p[i+3]-y,n=Math.max(Math.abs(dx),Math.abs(dy),1)
 for(let j=0;j<=n;j++)dot(c,x+Math.round(dx*j/n),y+Math.round(dy*j/n))
 } }
 function P(c,...p){
 let y=p.filter((_,i)=>i%2),n=y.length
 for(let k=Math.min(...y);k<=Math.max(...y);k++){
 let xs=[]
 for(let i=0;i<n;i++){let j=(i+1)%n;if((y[i]>k)!=(y[j]>k)) xs.push(p[2*i]+(k-y[i])*(p[2*j]-p[2*i])/(y[j]-y[i]))}
 xs.sort((a,b)=>a-b)
 for(let r=0;r<xs.length;r+=2)for(let t=Math.ceil(xs[r]);t<=xs[r+1];t++)dot(c,t,k)
 }
 L(c,...p,p[0],p[1])
 }

 draw(mode,{dot,L,P,at,part,keep})
 // Optional material ink. Only exposed opaque pixels can be recolored.
 // Use an immutable source for every neighbor to avoid scan-order artifacts.
 if(outline!==undefined){
   const src=art.map(row=>row.slice())
   for(let y=0;y<W;y++)for(let x=0;x<W;x++){
     const color=src[y][x]
     if(!color)continue
     const up=src[y-1]?.[x]??0,left=src[y][x-1]??0
     const down=src[y+1]?.[x]??0,right=src[y][x+1]??0
     if(up&&left&&down&&right)continue
     const ink=outline({color,part:owner[y*W+x],up,left,down,right,x,y,mode})
     if(!Number.isInteger(ink)||ink<1||ink>=pal.length)
       throw Error(mode+' tinta de borda inválida '+[ink,x,y])
     art[y][x]=ink
   }
 }
 if(!checks.length)throw Error('Defina visibilidade com keep()')
 for(const [id,min,cols] of checks){
   const n=owner.reduce((n,v,i)=>n+Number(v===id&&(!cols||cols.includes(art[Math.floor(i/W)][i%W]))),0)
   if(n<min)throw Error(mode+' '+id+' visível '+n+' < '+min)
 }
 return art
}
const tiles=ids.map(sprite)
function sheet(pics,cols){return Array.from({length:W*pics.length/cols},(_,y)=>pics.slice(Math.floor(y/W)*cols,Math.floor(y/W)*cols+cols).flatMap(t=>t[y%W]))}
png(name,sheet(tiles,4))
png('previa',sheet(tiles,4),5)
png('repouso',sheet(tiles.slice(0,2),2))
png('dupla',sheet(tiles.slice(0,2),2),6)
png('destaques',sheet([tiles[0],tiles[13],tiles[5]],3),5)
fs.writeFileSync(path.join(dir,'atlas.json'),JSON.stringify({file:name+'.png',size:W,facing:'left',palette:pal.slice(1),frames:ids.map((id,i)=>({id,rect:[i%4*W,Math.floor(i/4)*W,W,W],anchor:[Math.floor(W/2),W]}))},null,2))

fs.mkdirSync(path.join(dir,'poses'),{recursive:true})
ids.forEach((id,i)=>png('poses/'+id,tiles[i]))



// Prova de contraste à parte. A paleta dos sprites permanece intacta.
const samples=sheet([0,5,6,13,11,15].map(i=>tiles[i]),3)
const bg=pal.length
pal.push('e4ece8','202439')
png('contraste',samples.map(row=>[...row.map(c=>c||bg),...row.map(c=>c||bg+1)]),3)
pal.length=bg
// GIF de revisão, pixels inteiros e paleta do próprio atlas
const scale=4,size=W*scale,word=n=>[n&255,n>>8],buf=Buffer.from
function review(filename,sequence,delay){
const chunks=[buf('GIF89a'),buf([...word(size),...word(size),0xf3,0,0]),buf('101c37'+colors.join(''),'hex'),buf([33,255,11]),buf('NETSCAPE2.0'),buf([3,1,0,0,0])]
for(const n of sequence){
 chunks.push(buf([33,249,4,4,...word(delay||(n===11?65:n===5?18:27)),0,0,44,0,0,0,0,...word(size),...word(size),0,4]))
 const bytes=[];let acc=0,bits=0
 function code(v){acc|=v<<bits;bits+=5;while(bits>=8){bytes.push(acc&255);acc>>=8;bits-=8}}
 for(let j=0;j<size*size;j++){if(j%12===0)code(16);code(tiles[n][Math.floor(j/size/scale)][Math.floor(j%size/scale)])}
 code(17);if(bits)bytes.push(acc)
 for(let j=0;j<bytes.length;j+=255){const a=bytes.slice(j,j+255);chunks.push(buf([a.length,...a]))}
 chunks.push(buf([0]))
}
fs.writeFileSync(path.join(dir,filename),Buffer.concat([...chunks,buf([59])]))
}
review('burst.gif',[0,1,0,1,2,3,2,3,0,4,14,5,6,7,0,8,9,10,0,11,1,12,13,14,15,1,0])
review('repouso.gif',[0,1],27)
