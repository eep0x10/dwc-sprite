const base=require('./modelos.json')
const poses=['idle','idle2','stepA','stepB','roar','thrust','guard','hit','bite','play','happy','sleep','jump','glide','aim','cast']
// Source pose, placement, eye socket, wing joint, grip, sword tip, shield, plume tip.
const bind=[
[0,15,15,17,26,21,7,36,10,26,48,55,67,31],
[1,15,14,19,26,22,7,36,11,28,47,56,67,34],
[2,16,15,16,26,20,8,35,12,24,47,54,70,30],
[14,14,18,14,29,18,13,35,6,35,46,52,67,27],
[11,9,23,19,35,24,18,16,18,6,56,33,65,21],
[35,12,28,18,37,18,10,29,3,38,51,51,72,26],
[31,12,19,19,30,22,12,20,7,21,43,58,65,35],
[32,15,8,19,25,18,7,38,3,71,57,61,69,30],
[5,11,21,13,32,17,15,21,9,20,42,56,70,28],
[33,9,27,17,36,21,12,24,11,13,55,51,69,29],
[4,10,26,14,36,19,20,9,13,9,54,39,70,32],
[13,9,7,30,29,23,15,34,3,68,50,68,65,53],
[8,-7,33,18,44,22,35,32,12,30,46,54,65,26],
[9,-5,32,36,45,29,29,46,6,72,60,59,68,24],
[29,15,18,22,29,26,15,39,6,38,46,54,68,32],
[30,13,20,26,33,30,18,45,3,54,46,58,70,34]]
// 1 ink 2/3/4 crimson 5/6/7/8 steel 9 blue a/b/c/d/e fire f copper
const colors=['24182c','671222','b1211c','fc512b','454058','807b92','bfc1d3','fffafa','1cd4ff','de4b0a','ff870c','ffc114','ffef41','ffffc7','1353ae']
// Face in profile, brass-red crown, two lateral sockets, silver vent and chin.
const helmet=[
'..........2222222.........',
'......2...24444333322.....',
'.5....32...233333333322...',
'.57...242..22122223333322.',
'..58...321.342522222222222',
'..587..2233216751233332...',
'...587233432187512333332..',
'....587344332675122233332.',
'....1534433211512322222222',
'.....234431123322233322...',
'.....2331891231112222222..',
'.....2319f11576711111.....',
'.....13221176767551.......',
'......115887657651........',
'......18756515511.........',
'.......18511151...........',
'........71................']
const chest=[
'....111122222211....',
'..163332244433321...',
'.174432234333221671.',
'18733221111111687761',
'56111163444321763321',
'16333213333216332221',
'17652111111155321761',
'15321134432166177651',
'.112151222115661551.',
'..1512111112165511..',
'...151891151111....',
'....51f9f1561.......',
'.....15ff1571.......',
'......1777651.......',
'......156651........']
const round=Math.round, clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
module.exports={name:'ShineGreymonBM',side:78,colors,poses,
draw(mode,{part,dot,keep}){
const i=poses.indexOf(mode),[src,ox,hx,hy,wx,wy,gx,gy,tx,ty,sx,sy,ex,ey]=bind[i]
const rows=base[i],oy=77-rows.findLastIndex(r=>/[1-9a-f]/.test(r))
const x0=wx+ox,y0=wy+oy,ax=ox+gx,ay=oy+gy
let layer='',depth=0
const grid=Array.from({length:78},()=>Array(78).fill(null))
function on(id){layer=id}
function put(x,y,c){if(x<=0||x>=77||y<1||y>77)throw Error([mode,x,y,layer]);grid[y][x]=[layer,c]}
function stamp(x,y,rows){rows.forEach((r,v)=>[...r].forEach((c,u)=>{if(c!=='.')put(x+u,y+v,parseInt(c,16))}))}
function line(x,y,u,v,c){let n=Math.max(1,Math.abs(u-x),Math.abs(v-y));for(let k=0;k<=n;k++)put(x+round((u-x)*k/n),y+round((v-y)*k/n),c)}
// Tapered flame with a forked outer edge and a white core.
function flame(x,y,u,v,r,seed,hot=true){
 const dx=u-x,dy=v-y,len=Math.hypot(dx,dy),phase=seed*3.51+i*.91
 for(let b=0;b<=len*2;b++){
 let t=b/(len*2),s=Math.sin(t*Math.PI),width=r*(.14+.90*Math.pow(s,.65))*(1-.46*t)
 const curve=Math.sin(t*7+phase)*s*r*.27
 for(let h=-r*2;h<=2*r;h+=.5){
 let d=h-curve,edge=width*(1+.21*Math.sin(phase+19*t+Math.sign(d)*2)+.13*Math.cos(34*t+Math.sign(d)))
 let a=Math.abs(d)/edge
 if(a>1)continue
 let c=clamp(4-Math.floor(a*3.5+t*1.6+(hot?0:1.05)),0,4)
 put(round(x+t*dx-h*dy/len),round(y+t*dy+h*dx/len),10+c)
 }}
 put(u,v,10)
}
// Curled ribbons, tapered in the direction of the tip
function ribbon(pts,r,shade,wave){
 const [a,b,c,d,e,f,g,h]=pts
 let last
 for(let j=0;j<=90;j++){
  const t=j/90,u=1-t,x=a*u**3+3*c*u*u*t+3*e*u*t*t+g*t**3,y=b*u**3+3*d*u*u*t+3*f*u*t*t+h*t**3
  const rad=.36+r*Math.sin(Math.PI*(.19+.81*t))**.76*(1-.34*t)*(1+.13*Math.sin(t*14+wave)+.065*Math.sin(t*31+wave))
  for(let py=Math.floor(y-rad);py<=Math.ceil(y+rad);py++)for(let px=Math.floor(x-rad);px<=Math.ceil(x+rad);px++){
   const v=Math.hypot(px-x,py-y)/rad
   if(v>1)continue
   const color=10+clamp(Math.floor((1-v)*3.45+shade-t*.65),0,4)
   if(grid[py]?.[px]?.[0]!==layer||grid[py][px][1]<color)put(px,py,color)
  }
  if(last&&j===90)line(last[0],last[1],g,h,10)
  last=[round(x),round(y)]
 }
}
on('tail')
const [bx,by,tip,top,sag]=[
 [32,58,61,65,8],[31,59,61,67,8],[33,57,64,62,9],[33,57,63,64,7],
 [37,55,65,54,9],[39,57,67,59,10],[33,58,66,65,9],[34,64,69,66,7],
 [32,58,63,61,9],[37,56,66,61,11],[38,60,66,62,7],[32,68,68,70,5],
 [32,56,63,62,9],[36,63,69,67,7],[31,56,63,63,10],[39,59,67,65,9]
][i]
for(let x=bx;x<=tip;x++){
 const u=(x-bx)/(tip-bx),y=round(by+(top-by)*u+4*sag*u*(1-u))
 const k=(tip-x)%5, seam=k===4
 if(u<.89)put(x,y-2,seam?5:6)
 put(x,y-1,seam?5:k===0?7:8)
 put(x,y,k===0?5:7)
 if(u<.44)put(x,y-3,5)
 if(u<.70){
   put(x,y+1,k===0?3:k===1?6:4)
   put(x,y+2,k===1?3:2)
   put(x,y+3,1)
 }else{
   put(x,y+1,k===1?2:4)
   put(x,y+2,1)
 }
}
// Fire is confined to the tip. Keep it behind the thigh and the near shield.

stamp(tip-1,top-9,i%2===0?[
 '......a.','...a..ba','...ba.ab','..abc.ab','a.abcbba','b.bcdcb.','abcedda.','bcdecca.','bcddcba.','abcbba..','.aaa....'
]:[
 '.....a..','..a..ba.','..ba.ab.','..cb.ab.','.abcabc.','.abcdcb.','abcdeba.','bcdecb..','bcdccba.','abcbaa..','.aa.....'
])
// Join each tail to the original pose without borrowing a pixel from the
// shield or thigh when the single-pixel gap pass runs.
const junctions={
 idle2:[[50,68,6]],stepA:[[52,66,6]],bite:[[31,55,5]],
 glide:[[66,67,7],[59,69,6]]
}
for(const [x,y,c] of junctions[mode]||[])put(x,y,c)
on('wings')
const X=x0+1,Y=y0+1
const lift=i===11?4:i===1?6:5
const T=ey-lift
ribbon([X,Y,X+1,T+8,ex-17,T+11,ex-15,T+1],4,.2,i)
ribbon([X,Y,ex-16,T+6,ex-9,T+10,ex-3,T],6.4,.6,i+1)
ribbon([X,Y+2,ex-11,T+8,ex-7,T+15,ex,T+7],7,.65,i+2)
ribbon([X,Y+1,ex-14,T+12,ex-9,T+21,ex-1,T+14],5.2,.4,i+3)
ribbon([X,Y+1,X+12,Y+2,ex-14,T+22,ex-5,T+23],5,.15,i)
ribbon([X,Y+3,X+6,Y+8,ex-15,T+22,ex-12,T+26],4,.25,i)
ribbon([X,Y+2,X+7,Y-1,ex-13,T+11,ex-7,T+5],3.8,1.8,i)
ribbon([X,Y,X+5,Y-8,X+8,Y-8,X+8,T+5],2.8,1.35,i)

ribbon([X+2,Y,ex-15,T+3,ex-11,T+8,ex-9,T+1],2,.9,i+1)
ribbon([X+4,Y+2,ex-15,T+11,ex-11,T+19,ex-6,T+11],2,1.3,i)
ribbon([X+2,Y+2,ex-9,T+18,ex-13,T+21,ex-3,T+19],1.8,.8,i+1)
on('blade')
flame(ax,ay,tx,ty,i===11?2:5,1)
if(i!==11){
 for(let k=1;k<=4;k++){
 let j=k/6, x=round(ax+(tx-ax)*j),y=round(ay+(ty-ay)*j)
 let u=clamp(x+(k%2?4:-5),i===0?10:i===1?11:2,73)
 flame(x,y,u,Math.max(2,y-7),2,k)
 }}
on('body')
let map=[0,9,2,3,8,2,6,10,5,7,11,12,1,8,9]
for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++){
 const n=parseInt(rows[y][x],16);if(!n)continue
 let u=ox+x,v=oy+y,dx=x-wx,dy=y-wy
 // Remove the inert tail wheel, wing spars and head of the base form.
 const limit=[33,33,32,36,40,42,36,60,56,41,61,64,52,80,36,40][i]
 if(x>=limit&&dy>=12)continue
 if(i===8&&y>=37&&x<20)continue
 if(i!==11&&x>=hx-9&&x<=hx+12&&y<=hy+3&&y>=hy-14&&!(i===4&&x<hx-3))continue
 if(i===11&&y<23)continue
 if(i!==11&&x>=hx-10&&x<hx+5&&y>=hy-10&&y<hy+2&&x<=hx-2&&y<hy+1)continue
 if(i===13&&x<=31&&y>43)continue
 if(i===7&&y<15&&x>13)continue
 if(dx>1&&dy<14&&!(i===13&&dy>3)&&!(i===7&&dy>0)&&!(i===4&&dx<9))continue
 if(dx>5&&dy>=14&&dy<21&&dx>dy-8&&i!==13&&i!==7)continue
 if(i===13&&x<33&&y>=39&&y<=62&&[7,10,11,4,13].includes(n)&&x<30)continue
 if(i===5&&x<19&&y<22)continue
 if(i===5&&x<21&&y>=32&&y<=37)continue
 if(i===13&&x<46&&y<30)continue
 if(i===9&&x<20&&y<17)continue
 if(i===13&&x<26&&y>39)continue
 if(i<4&&x<gx+1&&y>=gy-1&&y<gy+4)continue
 let c=map[n]
 if([7,10,11].includes(n)&&x<=wx+5&&y<rows.length-4)c=n===7?2:n===10?3:4
 if(n===1&&dx>3)c=12
 if(i<4&&x>=hx-5&&x<=hx+5&&y>hy+5&&y<hy+12&&[5,12,2].includes(n))c=n===2?3:2
 put(u,v,c)
}
if(i<4||i===14||i===15){
 const px=ox+[10,10,12,10,0,0,0,0,0,0,0,0,0,0,10,17][i],py=77
 stamp(px,py-14,['..16665','..587751','..578752','...67232','...5321','...211'])
 stamp(px+10,py-11,['.167761','15888762','12776521','.123321','..187751','..1578761','...267651','....12321'])
}
if(i<4){
 line(ax,ay,ax+6,ay-2,1);line(ax,ay-1,ax+5,ay-3,3);line(ax,ay-2,ax+5,ay-4,4)
 line(ax+1,ay+1,ax+6,ay-1,5)
}
on('mask')
const h=ox+hx-9,j=oy+hy-10
if(i===11){
 stamp(12,56,helmet)
 line(20,66,21,66,1);put(21,67,2)
}else{
 if(i<4||i===14||i===15)stamp(h+2,j+14,chest)
 if(i===5||i===6)stamp(h+5,j+14,['..12333332211','.17344432221','16512222221','1512333322','..5122211','..1733221','..561121','..1f9911','..15ff51','..17661','..16551','..11111'])
 stamp(h,j,helmet)
 stamp(h+9,j-2,['.2','.32','..42','...42','...232','....21'])
 if(i===5)stamp(h,j+15,['...63221','..15333221','.177611121','..15633221','...152111','....1512','.....12'])
 if(i===4||i===8||i===15)stamp(h+7,j+14,['11111551','1722111','..1761'])
}
if(i<4||i===14||i===15){
 const px=ox+[10,10,12,10,0,0,0,0,0,0,0,0,0,0,10,17][i]
 stamp(px-3,70,['....16332','...157761','...267651','..233221','.3422321','17.371.51','...51...1'])
 stamp(px+11,72,['.236761','..232321','..1343322','.232123421','171..17.171','1....1...1'])
}
if(i===6)stamp(ox+21,73,['.15751','..13221','.3433322','167151671','1...1...1'])
on('grip')
stamp(ax-2,ay-2,['.551.','18761','15751','17661','.121.'])
on('shield')
const w=[11,12,11,11,9,10,14,10,10,11,9,8,11,9,12,14][i],height=i===11?8:w+2
for(let y=-height-3;y<=height+3;y++)for(let x=-w-3;x<=w+3;x++){
 let r=Math.hypot(x/w,y/height),a=Math.atan2(y/height,x/w)
 let ang=10*a-8*r+i*.96,fold=ang/(2*Math.PI)-Math.floor(ang/(2*Math.PI))
 let edge=.96+.20*(fold-.4)+.06*Math.sin(3*a+1.4*i)+.06*Math.cos(13*a-6*r)
 if(r>edge)continue
 let v=clamp(Math.floor((edge-r)*5.4+1.0*Math.sin(ang+1)+.48),0,4)
 put(sx+x,sy+y,10+v)
}
on('spark')
if(i===15||i===5)for(let j=0;j<3;j++)flame(sx-3,sy-4+j*4,sx-18+j,sy-8+7*j,2,2+j)
// Keep the four original edge pixels that v4 filled against the old tail.
const edge={hit:[66,62,'shield',11],sleep:[58,70,'shield',11],happy:[41,61,'body',5],glide:[36,64,'body',5]}[mode]
if(edge){const [x,y,id,c]=edge;grid[y][x]=[id,c]}
const around=(x,y)=>[-1,0,1].flatMap(u=>[-1,0,1].map(v=>[x+u,y+v]))
const seen=new Set(),q=[[sx,sy]]
while(q.length){const [x,y]=q.pop(),k=y*78+x;if(!grid[y]?.[x]||seen.has(k))continue;seen.add(k);q.push(...around(x,y))}
for(let y=1;y<78;y++)for(let x=1;x<77;x++){
 if(!seen.has(y*78+x))grid[y][x]=null
 if(!grid[y][x]&&around(x,y).filter(([j,k])=>seen.has(k*78+j)).length===8)grid[y][x]=grid[y][x-1]
}
for(const l of ['tail','wings','blade','body','mask','grip','shield','spark']){
 part(l,depth++)
 grid.forEach((r,y)=>r.forEach((p,x)=>{if(p&&p[0]===l)dot(p[1],x,y)}))
}
keep('body',80);keep('tail',6);keep('mask',60);if(i!==11)keep('mask',1,[9]);keep('shield',100)
}}
