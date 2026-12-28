// Captura independente do desenho final e da camada visível. Node 24.
// Mesmo contrato de dot/L/P/at/outline do renderizador nativo.
const assert=require('node:assert/strict'),path=require('node:path')
function capture(design,mode){
const {side:W,colors,draw,outline}=design,pal=['000000',...colors]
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
      throw Error(mode+' '+layer+' pixel invÃ¡lido '+[c,x,y])
   art[y][x]=c;owner[y*W+x]=c?layer:''
 }
 const at=(x,y,fn)=>{ox+=x;oy+=y;try{fn()}finally{ox-=x;oy-=y}}
 const checks=[]
 function keep(id,min,colors){if(!(Number.isInteger(min)&&min>0))throw Error('mÃ­nimo invÃ¡lido');checks.push([id,min,colors])}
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
       throw Error(mode+' tinta de borda invÃ¡lida '+[ink,x,y])
     art[y][x]=ink
   }
 }
 if(!checks.length)throw Error('Defina visibilidade com keep()')
 for(const [id,min,cols] of checks){
   const n=owner.reduce((n,v,i)=>n+Number(v===id&&(!cols||cols.includes(art[Math.floor(i/W)][i%W]))),0)
   if(n<min)throw Error(mode+' '+id+' visÃ­vel '+n+' < '+min)
 }
 return {art,owner}
}
return sprite(mode)
}
function compare(base,next,allowed){
 assert(Array.isArray(allowed)&&allowed.length>0,'Informe as camadas permitidas')
 assert.equal(next.side,base.side,'lado alterado')
 assert.deepEqual(next.colors,base.colors,'paleta alterada')
 assert.deepEqual(next.poses,base.poses,'ordem/IDs das poses alterados')
 const errors=[],known=new Set();let changed=0
 for(const mode of base.poses){
  const a=capture(base,mode),b=capture(next,mode),w=base.side
  for(let k=0;k<w*w;k++){
   const old=a.owner[k],now=b.owner[k],x=k%w,y=Math.floor(k/w)
   if(old)known.add(old);if(now)known.add(now)
   if(a.art[y][x]===b.art[y][x]&&old===now)continue
   changed++
   // Both sides must be transparent or belong to permitted pieces.
   // This prevents a new tail from covering an approved body/foot pixel.
   if((old&&!allowed.includes(old))||(now&&!allowed.includes(now)))
    errors.push({pose:mode,x,y,antes:[old,a.art[y][x]],depois:[now,b.art[y][x]]})
  }
 }
 assert(allowed.every(id=>known.has(id)),'camada permitida desconhecida')
 assert.equal(errors.length,0,'alterações fora de escopo: '+JSON.stringify(errors.slice(0,20)))
 return {poses:base.poses.length,pixelsAlterados:changed,foraDoEscopo:errors.length,camadas:allowed}
}
module.exports={capture,compare}
if(require.main===module){
 try{
  const [base,next,...allowed]=process.argv.slice(2)
  assert(base&&next&&allowed.length,'Uso: node scripts/comparar-camadas.cjs base/design.cjs nova/design.cjs tail')
  console.log(JSON.stringify(compare(require(path.resolve(base)),require(path.resolve(next)),allowed),null,2))
 }catch(error){console.error('ERRO: '+error.message);process.exitCode=1}
}
